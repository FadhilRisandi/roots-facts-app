import { APP_CONFIG, TONE_CONFIG } from '../utils/config.js';
import { isWebGPUSupported } from '../utils/common.js';

export class RootFactsService {
  constructor() {
    this.generator = null;
    this.isModelLoaded = false;
    this.isGenerating = false;
    this.config = null;
    this.currentBackend = null;
    this.currentTone = TONE_CONFIG.defaultTone;
  }

  async loadModel(onProgress) {
    if (this.isModelLoaded && this.generator) {
      return this.generator;
    }

    const { env, pipeline } = await import('@huggingface/transformers');

    env.allowLocalModels = false;
    env.allowRemoteModels = true;
    env.useBrowserCache = true;
    env.backends.onnx.wasm.numThreads = 1;

    const preferredDevice = 'wasm';
    const progressCallback = (progress) => {
      if (onProgress && progress?.progress) {
        onProgress(Math.round(progress.progress));
      }
    };

    try {
      this.generator = await pipeline('text-generation', APP_CONFIG.transformerModel, {
        dtype: 'q4',
        device: preferredDevice,
        progress_callback: progressCallback,
      });
      this.currentBackend = `${preferredDevice}${isWebGPUSupported() ? ' (single-thread)' : ''}`;
    } catch (error) {
      if (preferredDevice !== 'wasm') {
        this.generator = await pipeline('text-generation', APP_CONFIG.transformerModel, {
          dtype: 'q4',
          device: 'wasm',
          progress_callback: progressCallback,
        });
        this.currentBackend = 'wasm';
      } else {
        throw error;
      }
    }

    this.isModelLoaded = true;
    return this.generator;
  }

  setTone(tone) {
    const isAvailable = TONE_CONFIG.availableTones.some((option) => option.value === tone);
    this.currentTone = isAvailable ? tone : TONE_CONFIG.defaultTone;
  }

  createPrompt(vegetableName) {
    const selectedTone = TONE_CONFIG.availableTones.find((option) => option.value === this.currentTone);
    const style = selectedTone?.promptStyle ?? 'funny';

    return `Tell me one short ${style} interesting fun fact about ${vegetableName} in a fun and engaging style. Keep it under 45 words.`;
  }

  normalizeOutput(output, prompt) {
    const firstOutput = Array.isArray(output) ? output[0] : output;
    const rawText = firstOutput?.generated_text ?? firstOutput?.text ?? '';

    if (Array.isArray(rawText)) {
      return rawText.at(-1)?.content?.trim() ?? '';
    }

    return rawText.replace(prompt, '').trim();
  }

  async generateFacts(vegetableName, onProgress) {
    if (!vegetableName) {
      throw new Error('Nama sayuran kosong.');
    }

    if (this.isGenerating) {
      return null;
    }

    this.isGenerating = true;

    try {
      const prompt = this.createPrompt(vegetableName);
      const generator = await this.loadModel(onProgress);
      const output = await generator(prompt, {
        ...APP_CONFIG.generation,
        return_full_text: false,
      });

      const generatedText = this.normalizeOutput(output, prompt);

      return generatedText || `A ${vegetableName} has a surprisingly complex story hiding inside every crunchy bite.`;
    } finally {
      this.isGenerating = false;
    }
  }

  isReady() {
    return Boolean(this.generator && this.isModelLoaded);
  }

  async dispose() {
    if (this.generator?.dispose) {
      await this.generator.dispose();
    }

    this.generator = null;
    this.isModelLoaded = false;
  }
}
