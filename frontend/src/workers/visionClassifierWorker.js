import { pipeline, env } from '@huggingface/transformers';

// Tarayıcı ortamında HuggingFace Hub'dan ONNX ağırlıklarını çekip Cache API'de sakla
env.allowLocalModels = false;
env.useBrowserCache = true;

const MODEL_ID = 'Xenova/clip-vit-base-patch32';

let classifierPromise = null;
let loadedModelLabel = MODEL_ID;

async function getClassifier() {
  if (!classifierPromise) {
    classifierPromise = (async () => {
      const progressCallback = (info) => {
        self.postMessage({
          type: 'model-progress',
          status: info?.status || 'loading',
          file: info?.file || '',
          progress: typeof info?.progress === 'number' ? Math.round(info.progress) : null
        });
      };

      try {
        const pipe = await pipeline('zero-shot-image-classification', MODEL_ID, {
          dtype: 'q8',
          progress_callback: progressCallback
        });
        loadedModelLabel = `${MODEL_ID} (INT8 Quantized ONNX)`;
        self.postMessage({ type: 'model-ready', modelId: loadedModelLabel });
        return pipe;
      } catch (q8Err) {
        // q8 quantize sürüm desteklenmezse standart ağırlıklarla tekrar dene
        const pipe = await pipeline('zero-shot-image-classification', MODEL_ID, {
          progress_callback: progressCallback
        });
        loadedModelLabel = `${MODEL_ID} (ONNX)`;
        self.postMessage({ type: 'model-ready', modelId: loadedModelLabel });
        return pipe;
      }
    })().catch((err) => {
      classifierPromise = null;
      throw err;
    });
  }

  return classifierPromise;
}

self.addEventListener('message', async (event) => {
  const { type, requestId, image, candidateLabels, hypothesisTemplate } = event.data || {};

  if (type === 'preload') {
    try {
      await getClassifier();
    } catch (err) {
      self.postMessage({
        type: 'model-error',
        error: err?.message || 'CLIP modeli ön yüklenemedi.'
      });
    }
    return;
  }

  if (type === 'classify') {
    const startTime = performance.now();
    try {
      const classifier = await getClassifier();
      const rawOutput = await classifier(image, candidateLabels, {
        hypothesis_template: hypothesisTemplate || 'A street photograph showing {}'
      });

      const inferenceTimeMs = Math.round(performance.now() - startTime);
      self.postMessage({
        type: 'classify-result',
        requestId,
        scores: Array.isArray(rawOutput) ? rawOutput : [],
        inferenceTimeMs,
        modelId: loadedModelLabel
      });
    } catch (err) {
      self.postMessage({
        type: 'classify-error',
        requestId,
        error: err?.message || 'Görsel derin öğrenme sınıflandırması başarısız oldu.'
      });
    }
  }
});
