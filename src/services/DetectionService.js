import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgpu';
import { APP_CONFIG } from '../utils/config.js';
import { isWebGPUSupported, validateModelMetadata } from '../utils/common.js';

export class DetectionService {
  constructor() {
    this.model = null;
    this.labels = [];
    this.config = null;
    this.backend = 'webgl';
    this.imageSize = 224;
  }

  async loadModel(onProgress) {
    if (this.model) {
      return this;
    }

    const preferredBackend = isWebGPUSupported() ? 'webgpu' : 'webgl';

    try {
      await tf.setBackend(preferredBackend);
      await tf.ready();
      this.backend = tf.getBackend();
    } catch {
      await tf.setBackend('webgl');
      await tf.ready();
      this.backend = tf.getBackend();
    }

    const modelUrl = `${APP_CONFIG.modelBasePath}/model.json`;
    const metadataUrl = `${APP_CONFIG.modelBasePath}/metadata.json`;

    const [model, metadata] = await Promise.all([
      tf.loadLayersModel(modelUrl, {
        onProgress: (fraction) => {
          if (onProgress) {
            onProgress(Math.round(fraction * 100));
          }
        },
      }),
      fetch(metadataUrl).then((response) => response.json()),
    ]);

    if (!validateModelMetadata(metadata)) {
      throw new Error('Metadata model tidak valid.');
    }

    this.model = model;
    this.labels = metadata.labels;
    this.config = metadata;
    this.imageSize = metadata.imageSize || this.imageSize;

    tf.tidy(() => {
      const warmup = tf.zeros([1, this.imageSize, this.imageSize, 3]);
      const output = this.model.predict(warmup);
      if (Array.isArray(output)) {
        output.forEach((tensor) => tensor.dataSync());
      } else {
        output.dataSync();
      }
    });

    return this;
  }

  async predict(imageElement) {
    if (!this.isLoaded() || !imageElement) {
      return null;
    }

    const logits = tf.tidy(() => {
      const pixels = tf.browser.fromPixels(imageElement);
      const resized = tf.image.resizeBilinear(pixels, [this.imageSize, this.imageSize]);
      const normalized = resized.toFloat().div(255);
      const batched = normalized.expandDims(0);
      const prediction = this.model.predict(batched);

      return Array.isArray(prediction) ? prediction[0].clone() : prediction.clone();
    });

    try {
      const scores = await logits.data();
      let bestIndex = 0;
      let bestScore = scores[0] ?? 0;

      scores.forEach((score, index) => {
        if (score > bestScore) {
          bestScore = score;
          bestIndex = index;
        }
      });

      const topPredictions = Array.from(scores)
        .map((score, index) => ({
          className: this.labels[index] ?? `Label ${index + 1}`,
          score,
          confidence: Math.round(score * 100),
        }))
        .sort((first, second) => second.score - first.score)
        .slice(0, 3);

      return {
        className: this.labels[bestIndex] ?? 'Unknown',
        score: bestScore,
        confidence: Math.round(bestScore * 100),
        isValid: bestScore * 100 >= APP_CONFIG.detectionConfidenceThreshold,
        backend: this.backend,
        topPredictions,
        memory: tf.memory(),
      };
    } finally {
      logits.dispose();
    }
  }

  isLoaded() {
    return Boolean(this.model && this.labels.length);
  }

  dispose() {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
  }
}
