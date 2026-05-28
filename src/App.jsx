import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import CameraSection from './components/CameraSection';
import InfoPanel from './components/InfoPanel';
import { useAppState } from './hooks/useAppState';
import { CameraService } from './services/CameraService.js';
import { DetectionService } from './services/DetectionService.js';
import { RootFactsService } from './services/RootFactsService.js';
import {
  APP_CONFIG,
  TONE_CONFIG,
  isConfirmedDetection,
  isValidDetection,
} from './utils/config.js';

function App() {
  const { state, actions } = useAppState();
  const [currentTone, setCurrentTone] = useState(TONE_CONFIG.defaultTone);
  const [fps, setFps] = useState(APP_CONFIG.defaultFps);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState(null);
  const detectionFrameRef = useRef(null);
  const isRunningRef = useRef(false);
  const predictionBusyRef = useRef(false);
  const generatingFactRef = useRef(false);
  const scanCompletedRef = useRef(false);
  const stableCandidateRef = useRef(null);
  const stableCandidateCountRef = useRef(0);
  const lastFactKeyRef = useRef('');
  const servicesRef = useRef(state.services);
  const fpsRef = useRef(APP_CONFIG.defaultFps);
  const toneRef = useRef(TONE_CONFIG.defaultTone);

  useEffect(() => {
    servicesRef.current = state.services;
  }, [state.services]);

  useEffect(() => {
    fpsRef.current = fps;
    servicesRef.current.camera?.setFPS(fps);
  }, [fps]);

  useEffect(() => {
    toneRef.current = currentTone;
    servicesRef.current.generator?.setTone(currentTone);
  }, [currentTone]);

  useEffect(() => {
    const detector = new DetectionService();
    const camera = new CameraService();
    const generator = new RootFactsService();
    let isMounted = true;

    actions.setServices({ detector, camera, generator });
    servicesRef.current = { detector, camera, generator };

    detector
      .loadModel((progress) => {
        if (!isMounted) return;
        actions.setModelProgress(progress);
        actions.setModelStatus(`Loading Model... ${progress}%`);
      })
      .then(() => {
        if (!isMounted) return;
        actions.setBackend(detector.backend);
        actions.setModelProgress(100);
        actions.setModelStatus('Model AI Siap');
      })
      .catch((error) => {
        if (!isMounted) return;
        actions.setError(error.message);
        actions.setModelStatus('Model gagal dimuat');
      });

    return () => {
      isMounted = false;
      isRunningRef.current = false;
      if (detectionFrameRef.current) {
        cancelAnimationFrame(detectionFrameRef.current);
      }
      camera.stopCamera();
      detector.dispose();
      generator.dispose();
    };
  }, [actions]);

  useEffect(() => {
    const updateOnlineStatus = () => setIsOnline(navigator.onLine);
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const generateFact = useCallback(async (result, tone = toneRef.current) => {
    if (!isValidDetection(result) || generatingFactRef.current) {
      return;
    }

    const factKey = `${result.className}-${tone}`;
    if (lastFactKeyRef.current === factKey) {
      return;
    }

    const generator = servicesRef.current.generator;
    if (!generator) {
      return;
    }

    generatingFactRef.current = true;
    lastFactKeyRef.current = factKey;
    generator.setTone(tone);
    actions.setFunFactData(null);
    actions.setAiStatus('Generating AI Response...');

    try {
      const fact = await generator.generateFacts(result.className, (progress) => {
        actions.setAiStatus(`Generating AI Response... ${progress}%`);
      });

      if (fact) {
        actions.setFunFactData(fact);
        actions.setAiStatus(`AI ready via ${generator.currentBackend ?? 'browser cache'}`);
      }
    } catch (error) {
      lastFactKeyRef.current = '';
      actions.setFunFactData('error');
      actions.setAiStatus('AI response unavailable offline until the model is cached');
      actions.setError(error.message);
    } finally {
      generatingFactRef.current = false;
    }
  }, [actions]);

  const stopDetectionLoop = useCallback(() => {
    isRunningRef.current = false;

    if (detectionFrameRef.current) {
      cancelAnimationFrame(detectionFrameRef.current);
      detectionFrameRef.current = null;
    }
  }, []);

  const startDetectionLoop = useCallback(() => {
    stopDetectionLoop();
    isRunningRef.current = true;
    scanCompletedRef.current = false;
    stableCandidateRef.current = null;
    stableCandidateCountRef.current = 0;
    let lastInferenceTime = 0;

    const detectFrame = async (timestamp) => {
      if (!isRunningRef.current) {
        return;
      }

      const interval = 1000 / fpsRef.current;
      const { camera, detector } = servicesRef.current;

      if (
        timestamp - lastInferenceTime >= interval
        && camera?.isReady()
        && detector?.isLoaded()
        && !predictionBusyRef.current
      ) {
        predictionBusyRef.current = true;
        lastInferenceTime = timestamp;

        try {
          const result = await detector.predict(camera.video);
          if (result) {
            const isConfirmedCandidate = isConfirmedDetection(result);
            if (isConfirmedCandidate && stableCandidateRef.current === result.className) {
              stableCandidateCountRef.current += 1;
            } else if (isConfirmedCandidate) {
              stableCandidateRef.current = result.className;
              stableCandidateCountRef.current = 1;
            } else {
              stableCandidateRef.current = null;
              stableCandidateCountRef.current = 0;
            }

            const hasConfirmedVegetable =
              stableCandidateCountRef.current >= APP_CONFIG.scanConfirmationFrames;

            actions.setDetectionResult(result);
            actions.setAppState(hasConfirmedVegetable ? 'result' : 'analyzing');

            if (hasConfirmedVegetable) {
              scanCompletedRef.current = true;
              stopDetectionLoop();
              camera.stopCamera();
              actions.setRunning(false);
              generateFact(result);
            }
          }
        } catch (error) {
          actions.setError(error.message);
        } finally {
          predictionBusyRef.current = false;
        }
      }

      if (isRunningRef.current && !scanCompletedRef.current) {
        detectionFrameRef.current = requestAnimationFrame(detectFrame);
      }
    };

    detectionFrameRef.current = requestAnimationFrame(detectFrame);
  }, [actions, generateFact, stopDetectionLoop]);

  const handleToggleCamera = useCallback(async (cameraMode) => {
    const { camera, detector } = servicesRef.current;

    if (state.isRunning) {
      stopDetectionLoop();
      camera?.stopCamera();
      actions.setRunning(false);
      actions.resetResults();
      scanCompletedRef.current = false;
      stableCandidateRef.current = null;
      stableCandidateCountRef.current = 0;
      lastFactKeyRef.current = '';
      return;
    }

    if (!detector?.isLoaded()) {
      actions.setError('Model masih dimuat. Tunggu sampai status siap.');
      return;
    }

    try {
      actions.setError(null);
      actions.setFunFactData(null);
      actions.setAppState('analyzing');
      scanCompletedRef.current = false;
      stableCandidateRef.current = null;
      stableCandidateCountRef.current = 0;
      lastFactKeyRef.current = '';
      actions.setModelStatus('Initializing Camera...');
      await camera.startCamera(cameraMode);
      actions.setModelStatus('Model AI Siap');
      actions.setRunning(true);
      startDetectionLoop();
    } catch (error) {
      actions.setRunning(false);
      actions.setAppState('idle');
      actions.setError(error.message);
      actions.setModelStatus('Model AI Siap');
    }
  }, [actions, startDetectionLoop, state.isRunning, stopDetectionLoop]);

  const handleToneChange = useCallback((tone) => {
    setCurrentTone(tone);
    lastFactKeyRef.current = '';

    if (isValidDetection(state.detectionResult)) {
      generateFact(state.detectionResult, tone);
    }
  }, [generateFact, state.detectionResult]);

  const handleCopyFact = useCallback(async () => {
    if (!state.funFactData || state.funFactData === 'error') {
      return;
    }

    await navigator.clipboard.writeText(state.funFactData);
    actions.setAiStatus('Fun fact copied to clipboard');
  }, [actions, state.funFactData]);

  const handleInstall = useCallback(async () => {
    if (!installPrompt) {
      return;
    }

    await installPrompt.prompt();
    setInstallPrompt(null);
  }, [installPrompt]);

  return (
    <div className="app-container">
      <Header
        modelStatus={state.modelStatus}
        modelProgress={state.modelProgress}
        backend={state.backend}
        aiStatus={state.aiStatus}
        isOnline={isOnline}
        canInstall={Boolean(installPrompt)}
        onInstall={handleInstall}
      />

      <main className="main-content">
        <CameraSection
          isRunning={state.isRunning}
          onToggleCamera={handleToggleCamera}
          onToneChange={handleToneChange}
          onFpsChange={setFps}
          services={state.services}
          modelStatus={state.modelStatus}
          error={state.error}
          currentTone={currentTone}
          fps={fps}
          backend={state.backend}
        />

        <InfoPanel
          appState={state.appState}
          detectionResult={state.detectionResult}
          funFactData={state.funFactData}
          error={state.error}
          aiStatus={state.aiStatus}
          onCopyFact={handleCopyFact}
        />
      </main>

      <footer className="footer">
        <p>Offline-first local AI powered by TensorFlow.js & Transformers.js</p>
      </footer>

      {state.error && (
        <div className="error-toast">
          <strong>Error:</strong> {state.error}
          <button
            type="button"
            onClick={() => actions.setError(null)}
            aria-label="Tutup error"
          >
            x
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
