import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import '@tensorflow/tfjs-backend-webgpu';
import { isWebGPUSupported, validateModelMetadata } from '../utils/common.js';

const MODEL_URL = '/model/model.json';
const METADATA_URL = '/model/metadata.json';
const DEFAULT_IMAGE_SIZE = 224;

export class DetectionService {
  constructor() {
    this.model = null;
    this.labels = [];
    this.config = null;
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
    }

    this.model = model;
    this.labels = metadata.labels;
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
    });

    return this;
  }

  async predict(imageElement) {
    if (!this.isLoaded() || !imageElement) {
      return null;
    }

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
  }

  dispose() {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
  }
}
