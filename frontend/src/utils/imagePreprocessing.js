/**
 * Kentim Diyarbakır — Klasik Görüntü Ön İşleme & Kalite Analiz Motoru (Canvas CV)
 *
 * Gerçek piksel düzeyinde görüntü işleme algoritmaları:
 *  1. BT.601 Gri Tonlama (Grayscale) Dönüşümü
 *  2. 3x3 Ayrık Laplacian Filtresi ile Bulanıklık / Netlik Tespiti (Laplacian Variance)
 *  3. Ortalama Parlaklık (Luminance) ve RMS Kontrast Analizi
 *  4. 3x3 Sobel Gradyan Operatörü ile Kenar Yoğunluğu ve Kenar Haritası (Edge Map) Üretimi
 *  5. 8x8 Uzamsal Dikkat (Spatial Saliency) Izgarası ile İlgi Bölgesi (ROI Bounding Box) Tespiti
 *  6. HSV Renk Uzayı Öznitelik Çıkarımı ve Çevrimdışı Yedek (Fallback) Sınıflandırma
 */

import { getTaxonomyByCode } from './civicVisionTaxonomy';

const ANALYSIS_MAX_DIM = 240;

function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s, v };
}

function loadImageElement(imageSource) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = imageSource;
  });
}

/**
 * Yüklenen görseli piksel bazında işleyip kalite metriklerini, Sobel kenar haritasını,
 * ROI (ilgi bölgesi) kutusunu ve renk özniteliklerini çıkarır.
 */
export async function analyzeImagePreprocess(imageSource) {
  const startTime = performance.now();
  const img = await loadImageElement(imageSource);

  const origWidth = img.naturalWidth || img.width;
  const origHeight = img.naturalHeight || img.height;

  const scale = Math.min(1, ANALYSIS_MAX_DIM / Math.max(origWidth, origHeight, 1));
  const width = Math.max(32, Math.round(origWidth * scale));
  const height = Math.max(32, Math.round(origHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, width, height);

  const { data } = ctx.getImageData(0, 0, width, height);
  const totalPixels = width * height;
  const gray = new Float32Array(totalPixels);

  // Renk uzayı sayaçları (HSV tabanlı öznitelikler)
  let sumLum = 0;
  let asphaltGrayCount = 0;
  let fireOrangeRedCount = 0;
  let foliageGreenCount = 0;
  let waterBlueCyanCount = 0;
  let darkNightCount = 0;
  let colorfulHighSatCount = 0;
  const hueBins = new Uint32Array(12); // 30 derecelik 12 ton kutusu (entropi için)

  for (let i = 0; i < totalPixels; i++) {
    const idx = i * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[i] = lum;
    sumLum += lum;

    const { h, s, v } = rgbToHsv(r, g, b);
    if (s > 0.25 && v > 0.15) {
      hueBins[Math.min(11, Math.floor(h / 30))]++;
    }

    if (s < 0.16 && v >= 0.2 && v <= 0.72) asphaltGrayCount++;
    if ((h <= 38 || h >= 342) && s > 0.52 && v > 0.45) fireOrangeRedCount++;
    if (h >= 68 && h <= 165 && s > 0.22 && v > 0.18) foliageGreenCount++;
    if (h >= 175 && h <= 245 && s > 0.22 && v > 0.2) waterBlueCyanCount++;
    if (v < 0.2) darkNightCount++;
    if (s > 0.45 && v > 0.25) colorfulHighSatCount++;
  }

  const meanBrightness = sumLum / totalPixels;

  // RMS Kontrast (Standart sapma)
  let varianceLumSum = 0;
  for (let i = 0; i < totalPixels; i++) {
    const diff = gray[i] - meanBrightness;
    varianceLumSum += diff * diff;
  }
  const rmsContrast = Math.sqrt(varianceLumSum / totalPixels);

  // 1) 3x3 Laplacian Varyansı (Netlik / Bulanıklık Ölçümü)
  // 2) 3x3 Sobel Gradyan Büyüklüğü (Kenar Yoğunluğu + Kenar Haritası + ROI Izgarası)
  let lapSum = 0;
  let lapSqSum = 0;
  let lapCount = 0;

  const sobelMag = new Float32Array(totalPixels);
  let strongEdgeCount = 0;

  const gridSize = 8;
  const gridEnergy = new Float32Array(gridSize * gridSize);
  const gridPixelCounts = new Uint32Array(gridSize * gridSize);

  for (let y = 1; y < height - 1; y++) {
    const gyBin = Math.min(gridSize - 1, Math.floor((y / height) * gridSize));
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;

      // Laplacian: [0, 1, 0; 1, -4, 1; 0, 1, 0]
      const lap =
        gray[i - width] +
        gray[i + width] +
        gray[i - 1] +
        gray[i + 1] -
        4 * gray[i];
      lapSum += lap;
      lapSqSum += lap * lap;
      lapCount++;

      // Sobel Gx & Gy
      const tl = gray[i - width - 1];
      const tc = gray[i - width];
      const tr = gray[i - width + 1];
      const ml = gray[i - 1];
      const mr = gray[i + 1];
      const bl = gray[i + width - 1];
      const bc = gray[i + width];
      const br = gray[i + width + 1];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      const mag = Math.sqrt(gx * gx + gy * gy);
      sobelMag[i] = mag;

      if (mag > 85) strongEdgeCount++;

      const gxBin = Math.min(gridSize - 1, Math.floor((x / width) * gridSize));
      const gIdx = gyBin * gridSize + gxBin;
      // Kenar + merkez ağırlıklı enerji (objeler çoğunlukla kadrajın orta/alt bölgesinde)
      const cxDist = Math.abs(x / width - 0.5);
      const cyDist = Math.abs(y / height - 0.55);
      const centerWeight = 1.25 - 0.5 * Math.sqrt(cxDist * cxDist + cyDist * cyDist);
      gridEnergy[gIdx] += mag * centerWeight;
      gridPixelCounts[gIdx]++;
    }
  }

  const lapMean = lapCount > 0 ? lapSum / lapCount : 0;
  const laplacianVariance =
    lapCount > 0 ? Math.max(0, lapSqSum / lapCount - lapMean * lapMean) : 0;

  // Normalleştirilmiş Netlik Skoru (0 - 100)
  const sharpnessScore = Math.min(100, Math.round((Math.log1p(laplacianVariance) / Math.log1p(900)) * 100));
  const blurStatus =
    laplacianVariance < 55
      ? 'BLURRY'
      : laplacianVariance < 160
      ? 'ACCEPTABLE'
      : 'SHARP';

  const brightnessPercent = Math.round((meanBrightness / 255) * 100);
  const exposureStatus =
    meanBrightness < 42
      ? 'TOO_DARK'
      : meanBrightness > 218
      ? 'OVEREXPOSED'
      : 'OPTIMAL';

  const edgeDensity = Math.round((strongEdgeCount / Math.max(1, lapCount)) * 1000) / 10;

  // Renk Entropisi (Çok renkli çöp/atık yığınlarını tek renkli yüzeylerden ayırmak için)
  let activeHueSum = 0;
  for (let b = 0; b < 12; b++) activeHueSum += hueBins[b];
  let colorEntropy = 0;
  if (activeHueSum > 0) {
    for (let b = 0; b < 12; b++) {
      if (hueBins[b] > 0) {
        const p = hueBins[b] / activeHueSum;
        colorEntropy -= p * Math.log2(p);
      }
    }
  }
  const normalizedEntropy = Math.min(1, colorEntropy / Math.log2(12));

  // ROI Bounding Box hesapla (en yüksek enerjili hücre kümesi)
  const avgCellEnergy = new Float32Array(gridSize * gridSize);
  let maxEnergy = 0;
  let sumEnergy = 0;
  for (let k = 0; k < gridSize * gridSize; k++) {
    avgCellEnergy[k] = gridPixelCounts[k] > 0 ? gridEnergy[k] / gridPixelCounts[k] : 0;
    if (avgCellEnergy[k] > maxEnergy) maxEnergy = avgCellEnergy[k];
    sumEnergy += avgCellEnergy[k];
  }
  const meanEnergy = sumEnergy / (gridSize * gridSize);
  const energyThreshold = meanEnergy + (maxEnergy - meanEnergy) * 0.42;

  let minGX = gridSize - 1;
  let maxGX = 0;
  let minGY = gridSize - 1;
  let maxGY = 0;
  let foundHotCell = false;

  for (let gy = 0; gy < gridSize; gy++) {
    for (let gx = 0; gx < gridSize; gx++) {
      if (avgCellEnergy[gy * gridSize + gx] >= energyThreshold && maxEnergy > 15) {
        foundHotCell = true;
        if (gx < minGX) minGX = gx;
        if (gx > maxGX) maxGX = gx;
        if (gy < minGY) minGY = gy;
        if (gy > maxGY) maxGY = gy;
      }
    }
  }

  const roiBox = foundHotCell
    ? {
        x: Math.max(0.04, minGX / gridSize - 0.03),
        y: Math.max(0.04, minGY / gridSize - 0.03),
        width: Math.min(0.92, (maxGX - minGX + 1) / gridSize + 0.06),
        height: Math.min(0.92, (maxGY - minGY + 1) / gridSize + 0.06)
      }
    : { x: 0.15, y: 0.18, width: 0.7, height: 0.64 };

  // Sobel Kenar Haritası (Edge Map) önizleme görseli üret (akademik görselleştirme için)
  const edgeCanvas = document.createElement('canvas');
  edgeCanvas.width = width;
  edgeCanvas.height = height;
  const edgeCtx = edgeCanvas.getContext('2d');
  const edgeImgData = edgeCtx.createImageData(width, height);
  const ed = edgeImgData.data;

  for (let i = 0; i < totalPixels; i++) {
    const m = Math.min(255, Math.round(sobelMag[i] * 0.85));
    const idx = i * 4;
    // Koyu lacivert zemin üzerinde neon turkuaz/yeşil kenar haritası
    ed[idx] = Math.round(m * 0.18);
    ed[idx + 1] = Math.round(Math.min(255, m * 1.05));
    ed[idx + 2] = Math.round(Math.min(255, m * 1.15));
    ed[idx + 3] = 255;
  }
  edgeCtx.putImageData(edgeImgData, 0, 0);
  const edgeMapDataUrl = edgeCanvas.toDataURL('image/png');

  const colorFeatures = {
    asphaltGrayRatio: Math.round((asphaltGrayCount / totalPixels) * 1000) / 10,
    fireOrangeRatio: Math.round((fireOrangeRedCount / totalPixels) * 1000) / 10,
    foliageGreenRatio: Math.round((foliageGreenCount / totalPixels) * 1000) / 10,
    waterBlueRatio: Math.round((waterBlueCyanCount / totalPixels) * 1000) / 10,
    darkNightRatio: Math.round((darkNightCount / totalPixels) * 1000) / 10,
    colorfulRatio: Math.round((colorfulHighSatCount / totalPixels) * 1000) / 10,
    colorEntropy: Math.round(normalizedEntropy * 100)
  };

  const warnings = [];
  if (blurStatus === 'BLURRY') {
    warnings.push(`Fotoğraf bulanık görünüyor (Laplacian Netlik: %${sharpnessScore}). Daha net bir çekim önerilir.`);
  }
  if (exposureStatus === 'TOO_DARK') {
    warnings.push(`Görsel oldukça karanlık (Parlaklık: %${brightnessPercent}). Işıklı açıdan çekmeniz analizi güçlendirir.`);
  } else if (exposureStatus === 'OVEREXPOSED') {
    warnings.push(`Görsel aşırı parlak / patlak (Parlaklık: %${brightnessPercent}).`);
  }

  return {
    resolution: `${origWidth}×${origHeight}`,
    analyzedSize: `${width}×${height}`,
    laplacianVariance: Math.round(laplacianVariance * 10) / 10,
    sharpnessScore,
    blurStatus,
    brightnessPercent,
    rmsContrast: Math.round(rmsContrast * 10) / 10,
    exposureStatus,
    edgeDensity,
    roiBox,
    edgeMapDataUrl,
    colorFeatures,
    warnings,
    preprocessTimeMs: Math.round(performance.now() - startTime)
  };
}

/**
 * Neural CLIP modeli çevrimdışı veya ağ erişimsiz ortamda yüklenemezse devreye giren
 * saf CV öznitelik tabanlı yedek sınıflandırıcı (Renk + Kenar + Entropi skoru).
 */
export function classifyWithCvHeuristicFallback(cvMetrics) {
  const cf = cvMetrics.colorFeatures;
  const scores = {
    FIRE_STUBBLE: cf.fireOrangeRatio * 3.1 + (cvMetrics.edgeDensity > 18 ? 10 : 0),
    PARK_DAMAGE: cf.foliageGreenRatio * 2.2 + (cvMetrics.edgeDensity > 22 ? 8 : 0),
    WATER: cf.waterBlueRatio * 2.4 + (cvMetrics.rmsContrast < 55 ? 8 : 0),
    LIGHTING: cf.darkNightRatio * 1.45 + (cvMetrics.brightnessPercent < 30 ? 20 : 0),
    WASTE: cf.colorfulRatio * 1.3 + cf.colorEntropy * 0.45 + (cvMetrics.edgeDensity > 24 ? 12 : 0),
    ROAD_DAMAGE: cf.asphaltGrayRatio * 1.35 + cvMetrics.edgeDensity * 0.9
  };

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const [bestCode, bestRaw] = sorted[0];
  const totalRaw = sorted.reduce((acc, [, v]) => acc + Math.max(v, 1), 0);
  const confidenceScore = Math.min(82, Math.max(48, Math.round((bestRaw / totalRaw) * 100) + 28));

  const taxonomy = getTaxonomyByCode(bestCode) || getTaxonomyByCode('ROAD_DAMAGE');

  const topCandidates = sorted.slice(0, 3).map(([code, raw]) => {
    const t = getTaxonomyByCode(code);
    return {
      categoryCode: code,
      categoryName: t ? t.categoryName : code,
      shortLabel: t ? t.shortLabel : code,
      departmentName: t ? t.departmentName : 'Fen İşleri',
      score: Math.min(95, Math.max(8, Math.round((raw / totalRaw) * 100)))
    };
  });

  return {
    categoryCode: taxonomy.categoryCode,
    categoryName: taxonomy.categoryName,
    departmentName: taxonomy.departmentName,
    shortLabel: taxonomy.shortLabel,
    confidenceScore,
    priority: taxonomy.priority,
    isSocialService: false,
    isUnrelated: false,
    suggestedTitle: taxonomy.suggestedTitle,
    suggestedDescription: taxonomy.suggestedDescription,
    detectedTags: taxonomy.tags,
    topCandidates,
    engineMode: 'CV_HEURISTIC_FALLBACK',
    modelLabel: 'Canvas CV (Sobel + HSV + Laplacian — Çevrimdışı Yedek)',
    analysisSummary: `Klasik Görüntü İşleme (Sobel Kenar %${cvMetrics.edgeDensity}, Laplacian Netlik %${cvMetrics.sharpnessScore}) analiziyle "${taxonomy.shortLabel}" sınıfı tahmin edildi. (${taxonomy.departmentName})`,
    cvMetrics
  };
}
