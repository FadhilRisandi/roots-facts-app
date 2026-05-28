import { useReducer, useMemo } from 'react';

const initialState = {
  appState: 'idle',
  isRunning: false,
<<<<<<< HEAD
  modelStatus: 'Memuat Model AI...',
=======
  modelStatus: 'Loading Model... 0%',
  modelProgress: 0,
  backend: 'checking',
  aiStatus: 'AI fact model ready on demand',
>>>>>>> 487b9024 (Update All)
  detectionResult: null,
  funFactData: null,
  error: null,
  services: {
    detector: null,
    camera: null,
    generator: null,
  },
};

const ActionTypes = {
  SET_MODEL_STATUS: 'SET_MODEL_STATUS',
<<<<<<< HEAD
=======
  SET_MODEL_PROGRESS: 'SET_MODEL_PROGRESS',
  SET_BACKEND: 'SET_BACKEND',
  SET_AI_STATUS: 'SET_AI_STATUS',
>>>>>>> 487b9024 (Update All)
  SET_SERVICES: 'SET_SERVICES',
  SET_RUNNING: 'SET_RUNNING',
  SET_APP_STATE: 'SET_APP_STATE',
  SET_DETECTION_RESULT: 'SET_DETECTION_RESULT',
  SET_FUN_FACT_DATA: 'SET_FUN_FACT_DATA',
  SET_ERROR: 'SET_ERROR',
  RESET_RESULTS: 'RESET_RESULTS',
};

function appReducer(state, action) {
  switch (action.type) {
  case ActionTypes.SET_MODEL_STATUS:
    return { ...state, modelStatus: action.payload };

<<<<<<< HEAD
=======
  case ActionTypes.SET_MODEL_PROGRESS:
    return { ...state, modelProgress: action.payload };

  case ActionTypes.SET_BACKEND:
    return { ...state, backend: action.payload };

  case ActionTypes.SET_AI_STATUS:
    return { ...state, aiStatus: action.payload };

>>>>>>> 487b9024 (Update All)
  case ActionTypes.SET_SERVICES:
    return { ...state, services: action.payload };

  case ActionTypes.SET_RUNNING:
    return { ...state, isRunning: action.payload };

  case ActionTypes.SET_APP_STATE:
    return { ...state, appState: action.payload };

  case ActionTypes.SET_DETECTION_RESULT:
    return { ...state, detectionResult: action.payload };

  case ActionTypes.SET_FUN_FACT_DATA:
    return { ...state, funFactData: action.payload };

  case ActionTypes.SET_ERROR:
    return { ...state, error: action.payload };

  case ActionTypes.RESET_RESULTS:
    return {
      ...state,
      appState: 'idle',
      detectionResult: null,
      funFactData: null,
      error: null,
    };

  default:
    return state;
  }
}

export function useAppState() {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const actions = useMemo(
    () => ({
      setModelStatus: (status) =>
        dispatch({ type: ActionTypes.SET_MODEL_STATUS, payload: status }),

<<<<<<< HEAD
=======
      setModelProgress: (progress) =>
        dispatch({ type: ActionTypes.SET_MODEL_PROGRESS, payload: progress }),

      setBackend: (backend) =>
        dispatch({ type: ActionTypes.SET_BACKEND, payload: backend }),

      setAiStatus: (status) =>
        dispatch({ type: ActionTypes.SET_AI_STATUS, payload: status }),

>>>>>>> 487b9024 (Update All)
      setServices: (services) =>
        dispatch({ type: ActionTypes.SET_SERVICES, payload: services }),

      setRunning: (isRunning) =>
        dispatch({ type: ActionTypes.SET_RUNNING, payload: isRunning }),

      setAppState: (appState) =>
        dispatch({ type: ActionTypes.SET_APP_STATE, payload: appState }),

      setDetectionResult: (result) =>
        dispatch({ type: ActionTypes.SET_DETECTION_RESULT, payload: result }),

      setFunFactData: (data) =>
        dispatch({ type: ActionTypes.SET_FUN_FACT_DATA, payload: data }),

      setError: (error) =>
        dispatch({ type: ActionTypes.SET_ERROR, payload: error }),

      resetResults: () =>
        dispatch({ type: ActionTypes.RESET_RESULTS }),
    }),
    [],
  );

  return { state, actions };
}
