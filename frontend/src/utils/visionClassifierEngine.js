/**
 * Kentim Diyarbakır — Hibrit Tarayıcı İçi Görüntü İşleme Motoru
 *
 * 2 Aşamalı Gerçek Görüntü İşleme Hattı (Pipeline):
 *  Aşama 1: Canvas CV Ön İşleme (Laplacian netlik/bulanıklık, parlaklık, Sobel kenar haritası, ROI)
 *  Aşama 2: Web Worker üzerinde CLIP ViT-B/32 (ONNX) Zero-Shot Derin Öğrenme Sınıflandırması
 *  Yedek  : İnternet/CDN erişimi yoksa Canvas CV HSV+Sobel sezgisel sınıflandırıcıya düşer.
 */

import { buildClipPromptList, getTaxonomyByCode } from './civicVisionTaxonomy';
import { analyzeImagePreprocess, classifyWithCvHeuristicFallback } from './imagePreprocessing';

let workerInstance = null;
let isModelReady = false;
let requestCounter = 0;
const pendingRequests = new Map();
const progressListeners = new Set();

function ensureWorker() {
  if (workerInstance) return workerInstance;
  if (typeof Worker === 'undefined') return null;

  const worker = new Worker(
    new URL('../workers/visionClassifierWorker.js', import.meta.url),
    { type: 'module' }
  );

  worker.onmessage = (event) => {
    const msg = event.data || {};

    if (msg.type === 'model-progress') {
      progressListeners.forEach((cb) => {
        try {
          cb({
            stage: 'MODEL_DOWNLOAD',
            status: msg.status,
            file: msg.file,
            progress: msg.progress
          });
        } catch (_) {
          // Listener hatası ana akışı bozmasın
        }
      });
      return;
    }

    if (msg.type === 'model-ready') {
      isModelReady = true;
      progressListeners.forEach((cb) => {
        try {
          cb({
            stage: 'MODEL_READY',
            status: 'ready',
            progress: 100,
            modelId: msg.modelId
          });
        } catch (_) {}
      });
      return;
    }

    if (msg.type === 'classify-result') {
      const pending = pendingRequests.get(msg.requestId);
      if (pending) {
        clearTimeout(pending.timeoutId);
        pendingRequests.delete(msg.requestId);
        pending.resolve(msg);
      }
      return;
    }

    if (msg.type === 'classify-error') {
      const pending = pendingRequests.get(msg.requestId);
      if (pending) {
        clearTimeout(pending.timeoutId);
        pendingRequests.delete(msg.requestId);
        pending.reject(new Error(msg.error || 'Worker classification failed'));
      }
    }
  };

  worker.onerror = (err) => {
    pendingRequests.forEach((pending) => {
      clearTimeout(pending.timeoutId);
      pending.reject(new Error(err?.message || 'Vision worker crashed'));
    });
    pendingRequests.clear();
    workerInstance = null;
  };

  workerInstance = worker;
  return worker;
}

/**
 * Kullanıcı "Bildir" sekmesine girdiğinde CLIP modelini arka planda önceden ısıtabilir.
 */
export function preloadVisionModel(onProgress) {
  if (onProgress) progressListeners.add(onProgress);
  const worker = ensureWorker();
  if (worker && !isModelReady) {
    worker.postMessage({ type: 'preload' });
  }
  return () => {
    if (onProgress) progressListeners.delete(onProgress);
  };
}

export function isVisionModelCachedInSession() {
  return isModelReady;
}

/**
 * CLIP'in döndürdüğü prompt skorlarını belediye kategorilerine göre toplar (probability mass aggregation).
 */
function aggregateClipScoresToTaxonomy(rawScores, promptToCategory) {
  const categoryTotals = {};
  const categoryBestPrompt = {};

  for (const item of rawScores) {
    const code = promptToCategory[item.label];
    if (!code) continue;
    const score = Number(item.score) || 0;
    categoryTotals[code] = (categoryTotals[code] || 0) + score;
    if (!categoryBestPrompt[code] || score > categoryBestPrompt[code].score) {
      categoryBestPrompt[code] = { prompt: item.label, score };
    }
  }

  const ranked = Object.entries(categoryTotals)
    .map(([code, totalScore]) => ({
      code,
      totalScore,
      bestPrompt: categoryBestPrompt[code]?.prompt || ''
    }))
    .sort((a, b) => b.totalScore - a.totalScore);

  return ranked;
}

/**
 * Verilen görseli (Base64 data URL veya public URL) tam görüntü işleme hattından geçirir.
 */
export async function analyzeCivicComplaintImage(imageSource, options = {}) {
  const { onProgress, onStageChange, timeoutMs = 90000 } = options;

  // Aşama 1: Piksel bazlı Canvas CV ön işleme (her zaman anlık ve %100 yerel)
  if (onStageChange) onStageChange('PREPROCESSING', 'Piksel ön işleme (Laplacian netlik & Sobel kenar analizi) yapılıyor...');
  const cvMetrics = await analyzeImagePreprocess(imageSource);

  // Aşama 2: CLIP ViT-B/32 Derin Öğrenme (Zero-Shot Vision Classification)
  const worker = ensureWorker();
  if (!worker) {
    return classifyWithCvHeuristicFallback(cvMetrics);
  }

  if (onProgress) progressListeners.add(onProgress);

  try {
    if (onStageChange) {
      onStageChange(
        'NEURAL_INFERENCE',
        isModelReady
          ? 'CLIP ViT-B/32 derin öğrenme modeli görüntüyü sınıflandırıyor...'
          : 'CLIP ViT-B/32 görüntü işleme modeli tarayıcıya yükleniyor (ilk seferde ~10-20 sn)...'
      );
    }

    const { prompts, promptToCategory } = buildClipPromptList();
    const requestId = ++requestCounter;

    // Göreli "/uploads/..." yollarını Worker'ın erişebileceği tam URL'ye çevir
    let workerImageInput = imageSource;
    if (typeof imageSource === 'string' && imageSource.startsWith('/') && typeof window !== 'undefined') {
      workerImageInput = `${window.location.origin}${imageSource}`;
    }

    const workerResponse = await new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        pendingRequests.delete(requestId);
        reject(new Error('Model zaman aşımına uğradı, yerel CV analizine geçiliyor.'));
      }, timeoutMs);

      pendingRequests.set(requestId, { resolve, reject, timeoutId });

      worker.postMessage({
        type: 'classify',
        requestId,
        image: workerImageInput,
        candidateLabels: prompts,
        hypothesisTemplate: 'A real-world street photograph showing {}'
      });
    });

    const ranked = aggregateClipScoresToTaxonomy(workerResponse.scores, promptToCategory);
    if (ranked.length === 0) {
      return classifyWithCvHeuristicFallback(cvMetrics);
    }

    const topEntry = ranked[0];
    const isUnrelatedTop = topEntry.code === 'UNRELATED' && topEntry.totalScore >= 0.42;

    // Eğer alakasız fotoğraf değilse, UNRELATED dışındaki en iyi belediye kategorisini seç
    const civicRanked = ranked.filter((r) => r.code !== 'UNRELATED');
    const selectedEntry = isUnrelatedTop ? topEntry : civicRanked[0] || topEntry;
    const taxonomy = getTaxonomyByCode(selectedEntry.code) || getTaxonomyByCode('ROAD_DAMAGE');

    const confidenceScore = Math.min(99, Math.max(25, Math.round(selectedEntry.totalScore * 100)));

    const topCandidates = civicRanked.slice(0, 3).map((entry) => {
      const t = getTaxonomyByCode(entry.code);
      return {
        categoryCode: entry.code,
        categoryName: t ? t.categoryName : entry.code,
        shortLabel: t ? t.shortLabel : entry.code,
        departmentName: t ? t.departmentName : 'Fen İşleri',
        score: Math.min(99, Math.max(1, Math.round(entry.totalScore * 100)))
      };
    });

    const summaryText = isUnrelatedTop
      ? `CLIP Görsel Analizi bu fotoğrafta belediye altyapı/hizmet sorunu tespit edemedi (%${confidenceScore} ilgisiz içerik olasılığı). TCK Madde 134 uyarınca yalnızca sorunlu alanın fotoğrafını yükleyiniz.`
      : `CLIP ViT-B/32 derin öğrenme modeli görselde "${taxonomy.shortLabel}" bulgusu tespit etti (%${confidenceScore} güven). İlgili birim (${taxonomy.departmentName}) otomatik belirlendi.`;

    return {
      categoryCode: isUnrelatedTop ? (civicRanked[0]?.code || 'OTHER') : taxonomy.categoryCode,
      categoryName: taxonomy.categoryName,
      departmentName: taxonomy.departmentName,
      shortLabel: taxonomy.shortLabel,
      confidenceScore,
      priority: taxonomy.priority,
      isSocialService: false,
      isUnrelated: isUnrelatedTop,
      suggestedTitle: taxonomy.suggestedTitle,
      suggestedDescription: taxonomy.suggestedDescription,
      detectedTags: taxonomy.tags,
      topCandidates,
      matchedPrompt: selectedEntry.bestPrompt,
      engineMode: 'CLIP_NEURAL_VISION',
      modelLabel: workerResponse.modelId || 'Xenova/clip-vit-base-patch32',
      inferenceTimeMs: workerResponse.inferenceTimeMs,
      analysisSummary: summaryText,
      cvMetrics
    };
  } catch (err) {
    console.warn('[VisionEngine] CLIP worker fallback triggered:', err?.message);
    const fallback = classifyWithCvHeuristicFallback(cvMetrics);
    fallback.fallbackReason = err?.message || 'Çevrimdışı ortam';
    return fallback;
  } finally {
    if (onProgress) progressListeners.delete(onProgress);
  }
}
