import { pipeline } from '@huggingface/transformers';
import { TONE_CONFIG } from '../utils/config.js';
import { isWebGPUSupported } from '../utils/common.js';

const TEXT_MODEL_ID = 'Xenova/flan-t5-small';

const TONE_PROMPTS = {
  normal: 'informatif, ramah, dan mudah dipahami',
  funny: 'lucu, ringan, dan tetap faktual',
  professional: 'profesional, ringkas, dan berbasis pengetahuan',
  casual: 'santai seperti ngobrol dengan teman',
};

const FALLBACK_FACTS = {
  Beetroot: 'Beetroot memiliki pigmen betalain yang membuat warnanya pekat, dan pigmen ini juga sering dipakai sebagai pewarna makanan alami.',
  Paprika: 'Paprika merah biasanya lebih manis daripada paprika hijau karena dipanen saat lebih matang.',
  Cabbage: 'Cabbage sudah dibudidayakan ribuan tahun dan menjadi bahan penting dalam makanan fermentasi seperti sauerkraut dan kimchi.',
  Carrot: 'Carrot kaya beta-karoten, senyawa yang diubah tubuh menjadi vitamin A untuk mendukung kesehatan mata.',
  Cauliflower: 'Cauliflower punya kepala bunga rapat yang sebenarnya adalah kumpulan calon bunga sebelum mekar.',
  Chilli: 'Chilli terasa pedas karena capsaicin, senyawa yang merangsang reseptor panas di lidah.',
  Corn: 'Corn memiliki rambut jagung, dan setiap helainya terhubung ke satu calon biji di tongkol.',
  Cucumber: 'Cucumber mengandung banyak air sehingga sering terasa sangat menyegarkan saat dimakan mentah.',
  eggplant: 'Eggplant termasuk keluarga nightshade, satu keluarga dengan tomat dan kentang.',
  Garlic: 'Garlic menghasilkan aroma kuat saat dipotong karena senyawa sulfur di dalamnya mulai bereaksi.',
  Ginger: 'Ginger adalah rimpang, bukan akar sejati, dan sudah lama digunakan sebagai bumbu sekaligus minuman hangat.',
  Lettuce: 'Lettuce tumbuh cepat dan menjadi salah satu sayuran daun paling populer untuk salad segar.',
  Onion: 'Onion bisa membuat mata berair karena senyawa volatil yang dilepas saat lapisannya rusak.',
  Peas: 'Peas adalah biji muda dari polong, dan rasanya manis karena dipanen sebelum gulanya berubah menjadi pati.',
  Potato: 'Potato adalah umbi batang, bukan akar, sehingga mata tunasnya bisa tumbuh menjadi tanaman baru.',
  Turnip: 'Turnip dikenal sebagai sayuran akar yang dapat dimakan bagian umbi maupun daunnya.',
  Soybean: 'Soybean adalah sumber protein nabati penting dan menjadi bahan dasar tempe, tahu, serta susu kedelai.',
  Spinach: 'Spinach kaya folat dan zat besi, serta daunnya cepat layu karena kandungan airnya tinggi.',
};

export class RootFactsService {
  constructor() {
    this.generator = null;
    this.isModelLoaded = false;
    this.isGenerating = false;
    this.config = null;
    this.currentBackend = null;
    this.currentTone = TONE_CONFIG.defaultTone;
    this.fallbackReady = false;
  }

  async loadModel(onProgress = () => {}) {
    this.currentBackend = isWebGPUSupported() ? 'webgpu' : 'wasm';
    this.config = {
      model: TEXT_MODEL_ID,
      device: this.currentBackend,
    };

    try {
      this.generator = await pipeline('text2text-generation', TEXT_MODEL_ID, {
        device: this.currentBackend,
        progress_callback: (progress) => {
          if (progress?.progress) {
            onProgress(Math.round(progress.progress));
          }
        },
      });
      this.isModelLoaded = true;
      return this;
    } catch (error) {
      if (this.currentBackend === 'webgpu') {
        try {
          this.currentBackend = 'wasm';
          this.generator = await pipeline('text2text-generation', TEXT_MODEL_ID, {
            device: 'wasm',
            progress_callback: (progress) => {
              if (progress?.progress) {
                onProgress(Math.round(progress.progress));
              }
            },
          });
          this.isModelLoaded = true;
          return this;
        } catch (fallbackError) {
          console.warn('Transformers.js fallback ke WASM gagal.', fallbackError);
        }
      }

      console.warn('Model generatif belum tersedia, memakai fakta lokal dinamis.', error);
      this.fallbackReady = true;
      return this;
    }
  }

  setTone(tone) {
    const isAvailable = TONE_CONFIG.availableTones.some((option) => option.value === tone);
    this.currentTone = isAvailable ? tone : TONE_CONFIG.defaultTone;
  }

  buildPrompt(vegetableName) {
    const tone = TONE_PROMPTS[this.currentTone] || TONE_PROMPTS.normal;
    return [
      `Tulis satu fun fact unik dalam Bahasa Indonesia tentang sayuran ${vegetableName}.`,
      `Gunakan gaya ${tone}.`,
      'Maksimal dua kalimat, konkret, dan jangan mengulang nama sayuran terlalu sering.',
    ].join(' ');
  }

  buildFallbackFact(vegetableName) {
    const baseFact = FALLBACK_FACTS[vegetableName] || `${vegetableName} punya karakter tumbuh dan rasa yang khas, sehingga sering dipakai untuk memberi warna, tekstur, atau aroma pada masakan.`;

    const toneSuffix = {
      normal: 'Fakta kecil ini membuat proses mengenali bahan dapur terasa lebih menarik.',
      funny: 'Jadi, sayuran ini bukan cuma numpang lewat di piring.',
      professional: 'Informasi ini berguna saat mengenali bahan pangan berdasarkan ciri biologisnya.',
      casual: 'Lumayan seru kan, satu sayuran bisa punya cerita sendiri.',
    };

    return `${baseFact} ${toneSuffix[this.currentTone] || toneSuffix.normal}`;
  }

  async generateFacts(vegetableName) {
    if (!vegetableName || this.isGenerating) {
      return '';
    }

    this.isGenerating = true;

    try {
      if (!this.generator) {
        return this.buildFallbackFact(vegetableName);
      }

      const result = await this.generator(this.buildPrompt(vegetableName), {
        max_new_tokens: 80,
        temperature: 0.8,
        top_p: 0.9,
        do_sample: true,
        repetition_penalty: 1.12,
      });

      const generatedText = Array.isArray(result)
        ? result[0]?.generated_text
        : result?.generated_text;

      return generatedText?.trim() || this.buildFallbackFact(vegetableName);
    } finally {
      this.isGenerating = false;
    }
  }

  isReady() {
    return this.isModelLoaded || this.fallbackReady;
  }
}
