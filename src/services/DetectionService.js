import * as tf from '@tensorflow/tfjs';
<<<<<<< HEAD
import '@tensorflow/tfjs-backend-webgl';
import '@tensorflow/tfjs-backend-webgpu';
import { isWebGPUSupported, validateModelMetadata } from '../utils/common.js';

const MODEL_URL = '/model/model.json';
const METADATA_URL = '/model/metadata.json';
const DEFAULT_IMAGE_SIZE = 224;

=======
import '@tensorflow/tfjs-backend-webgpu';
import { APP_CONFIG } from '../utils/config.js';
import { isWebGPUSupported, validateModelMetadata } from '../utils/common.js';

>>>>>>> 487b9024 (Update All)
export class DetectionService {
  constructor() {
    this.model = null;
    this.labels = [];
    this.config = null;
<<<<<<< HEAD
    this.currentBackend = null;
  }

  async configureBackend() {
    const preferredBackends = isWebGPUSupported()
      ? ['webgpu', 'webgl', 'cpu']
      : ['webgl', 'cpu'];

    for (const backend of preferredBackends) {
      try {
        await tf.setBackend(backend);
        await tf.ready();
        this.currentBackend = backend;
        return backend;
      } catch (error) {
        console.warn(`Backend ${backend} tidak tersedia, mencoba fallback...`, error);
      }
    }

    throw new Error('Tidak ada backend TensorFlow.js yang dapat digunakan.');
  }

  async loadModel(onProgress = () => {}) {
    await this.configureBackend();

    const [model, metadata] = await Promise.all([
      tf.loadLayersModel(MODEL_URL, {
        onProgress: (fraction) => onProgress(Math.round(fraction * 100)),
      }),
      fetch(METADATA_URL).then((response) => {
        if (!response.ok) {
          throw new Error('Metadata model tidak dapat dimuat.');
        }
        return response.json();
      }),
    ]);

    if (!validateModelMetadata(metadata)) {
      throw new Error('Format metadata model tidak valid.');
=======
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
>>>>>>> 487b9024 (Update All)
    }

    this.model = model;
    this.labels = metadata.labels;
<<<<<<< HEAD
    this.config = {
      imageSize: metadata.imageSize || DEFAULT_IMAGE_SIZE,
      backend: this.currentBackend,
    };

    tf.tidy(() => {
      const warmup = tf.zeros([
        1,
        this.config.imageSize,
        this.config.imageSize,
        3,
      ]);
      this.model.predict(warmup);
=======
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
>>>>>>> 487b9024 (Update All)
    });

    return this;
  }

  async predict(imageElement) {
    if (!this.isLoaded() || !imageElement) {
      return null;
    }

<<<<<<< HEAD
    const predictionTensor = tf.tidy(() => {
      const pixels = tf.browser.fromPixels(imageElement);
      const resized = tf.image.resizeBilinear(pixels, [
        this.config.imageSize,
        this.config.imageSize,
      ]);
      const normalized = resized.toFloat().div(127.5).sub(1);
      const batched = normalized.expandDims(0);

      return this.model.predict(batched);
    });

    const scores = Array.from(await predictionTensor.data());
    predictionTensor.dispose();

    const bestPrediction = scores.reduce(
      (best, score, index) => (score > best.score ? { score, index } : best),
      { score: 0, index: 0 },
    );

    const className = this.labels[bestPrediction.index] || 'Tidak diketahui';
    const confidence = bestPrediction.score * 100;

    return {
      className,
      score: bestPrediction.score,
      confidence,
      predictions: scores.map((score, index) => ({
        className: this.labels[index] || `Label ${index + 1}`,
        score,
        confidence: score * 100,
      })),
      isValid: confidence >= 70,
      backend: this.currentBackend,
    };
  }

  isLoaded() {
    return Boolean(this.model && this.labels.length > 0);
=======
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
>>>>>>> 487b9024 (Update All)
  }

  dispose() {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
  }
}
