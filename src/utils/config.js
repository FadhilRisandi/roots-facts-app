export const APP_CONFIG = {
  detectionConfidenceThreshold: 70,
  confirmedConfidenceThreshold: 85,
  scanConfirmationFrames: 5,
  minimumPredictionMargin: 12,
  defaultFps: 5,
  minFps: 1,
  maxFps: 15,
  detectionRetryInterval: 100,
  modelBasePath: '/model',
  transformerModel: 'HuggingFaceTB/SmolLM2-135M-Instruct',
  generation: {
    temperature: 0.85,
    top_p: 0.9,
    do_sample: true,
    max_new_tokens: 80,
  },
};

export const TONE_CONFIG = {
  availableTones: [
    {
      value: 'funny',
      label: 'Funny',
      promptStyle: 'funny',
    },
    {
      value: 'historical',
      label: 'Historical',
      promptStyle: 'historical',
    },
    {
      value: 'scientific',
      label: 'Scientific',
      promptStyle: 'scientific',
    },
    {
      value: 'motivational',
      label: 'Motivational',
      promptStyle: 'motivational',
    },
  ],
  defaultTone: 'funny',
};

export const isValidDetection = (result) => {
  const { detectionConfidenceThreshold } = APP_CONFIG;
  return result && result.isValid && result.confidence >= detectionConfidenceThreshold;
};

export const isConfirmedDetection = (result) => {
  if (!isValidDetection(result)) {
    return false;
  }

  const [firstPrediction, secondPrediction] = result.topPredictions ?? [];
  const margin = secondPrediction
    ? firstPrediction.confidence - secondPrediction.confidence
    : result.confidence;

  return (
    result.confidence >= APP_CONFIG.confirmedConfidenceThreshold
    && margin >= APP_CONFIG.minimumPredictionMargin
  );
};
