import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import CameraSection from './components/CameraSection';
import InfoPanel from './components/InfoPanel';
import { useAppState } from './hooks/useAppState';
import { CameraService } from './services/CameraService';
import { DetectionService } from './services/DetectionService';
import { RootFactsService } from './services/RootFactsService';
import { APP_CONFIG, isValidDetection } from './utils/config';
import { createDelay } from './utils/common';

function App() {
  const { state, actions } = useAppState();
  const detectionCleanupRef = useRef(null);
  const isRunningRef = useRef(false);
  const servicesRef = useRef(state.services);
  const [currentTone, setCurrentTone] = useState('normal');

  useEffect(() => {
    servicesRef.current = state.services;
  }, [state.services]);

  useEffect(() => {
    let isCancelled = false;

    const initializeServices = async () => {
      const detector = new DetectionService();
      const camera = new CameraService();
      const generator = new RootFactsService();

      actions.setServices({ detector, camera, generator });

      try {
        actions.setModelStatus('Menunggu Model... 0%');
        await detector.loadModel((progress) => {
          if (!isCancelled) {
            actions.setModelStatus(`Menunggu Model... ${progress}%`);
          }
        });

        if (isCancelled) return;

        actions.setModelStatus('Memuat Si Otak... 0%');
        await generator.loadModel((progress) => {
          if (!isCancelled) {
            actions.setModelStatus(`Memuat Si Otak... ${progress}%`);
          }
        });

        if (isCancelled) return;

        await camera.loadCameras();
        actions.setModelStatus('Model AI Siap');
      } catch (error) {
        if (!isCancelled) {
          actions.setError(error.message);
          actions.setModelStatus('Model Gagal Dimuat');
        }
      }
    };

    initializeServices();

    return () => {
      isCancelled = true;
      isRunningRef.current = false;
      if (detectionCleanupRef.current) {
        clearTimeout(detectionCleanupRef.current);
      }
      servicesRef.current.camera?.stopCamera();
      servicesRef.current.detector?.dispose();
    };
  }, [actions]);

  const stopScan = useCallback((resetResults = true) => {
    isRunningRef.current = false;
    if (detectionCleanupRef.current) {
      clearTimeout(detectionCleanupRef.current);
      detectionCleanupRef.current = null;
    }

    servicesRef.current.camera?.stopCamera();
    actions.setRunning(false);

    if (resetResults) {
      actions.resetResults();
    }
  }, [actions]);

  const generateFact = useCallback(async (result) => {
    const { generator } = servicesRef.current;

    actions.setFunFactData(null);

    try {
      const fact = await generator.generateFacts(result.className);
      actions.setFunFactData(fact);
    } catch (error) {
      actions.setFunFactData('error');
      actions.setError(error.message);
    }
  }, [actions]);

  const runDetectionLoop = useCallback(async () => {
    const { camera, detector } = servicesRef.current;

    if (!isRunningRef.current) return;

    try {
      if (!camera.isReady()) {
        detectionCleanupRef.current = setTimeout(
          runDetectionLoop,
          APP_CONFIG.detectionRetryInterval,
        );
        return;
      }

      const result = await detector.predict(camera.video);

      if (isValidDetection(result)) {
        isRunningRef.current = false;
        actions.setRunning(false);
        actions.setDetectionResult(result);
        actions.setAppState('result');
        camera.stopCamera();
        await generateFact(result);
        return;
      }

      const interval = Math.max(
        1000 / camera.config.fps,
        APP_CONFIG.detectionRetryInterval,
      );
      detectionCleanupRef.current = setTimeout(runDetectionLoop, interval);
    } catch (error) {
      stopScan(false);
      actions.setAppState('idle');
      actions.setError(error.message);
    }
  }, [actions, generateFact, stopScan]);

  const handleToggleCamera = useCallback(async () => {
    const { camera, detector } = servicesRef.current;

    if (isRunningRef.current) {
      stopScan();
      return;
    }

    if (!camera || !detector?.isLoaded()) {
      actions.setError('Model atau kamera belum siap.');
      return;
    }

    try {
      actions.resetResults();
      actions.setAppState('analyzing');
      await camera.startCamera();
      await createDelay(250);
      isRunningRef.current = true;
      actions.setRunning(true);
      runDetectionLoop();
    } catch (error) {
      stopScan(false);
      actions.setAppState('idle');
      actions.setError(error.message);
    }
  }, [actions, runDetectionLoop, stopScan]);

  const handleToneChange = useCallback((tone) => {
    setCurrentTone(tone);
    servicesRef.current.generator?.setTone(tone);
  }, []);

  const handleCopyFact = useCallback(async () => {
    if (!state.funFactData || state.funFactData === 'error') return;

    try {
      await navigator.clipboard.writeText(state.funFactData);
      actions.setError(null);
    } catch (error) {
      actions.setError(`Gagal menyalin fakta: ${error.message}`);
    }
  }, [actions, state.funFactData]);

  return (
    <div className="app-container">
      <Header modelStatus={state.modelStatus} />

      <main className="main-content">
        <CameraSection
          isRunning={state.isRunning}
          onToggleCamera={handleToggleCamera}
          onToneChange={handleToneChange}
          services={state.services}
          modelStatus={state.modelStatus}
          error={state.error}
          currentTone={currentTone}
        />

        <InfoPanel
          appState={state.appState}
          detectionResult={state.detectionResult}
          funFactData={state.funFactData}
          error={state.error}
          onCopyFact={handleCopyFact}
        />
      </main>

      <footer className="footer">
        <p>Powered by TensorFlow.js & Transformers.js</p>
      </footer>

      {state.error && (
        <div style={{
          position: 'fixed',
          bottom: '1rem',
          left: '50%',
          transform: 'translateX(-50%)',
          maxWidth: '380px',
          padding: '0.875rem 1rem',
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: 'var(--radius-md)',
          color: '#991b1b',
          fontSize: '0.8125rem',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          zIndex: 1000,
        }}>
          <strong>Error:</strong> {state.error}
          <button
            onClick={() => actions.setError(null)}
            style={{
              marginLeft: 'auto',
              background: 'transparent',
              border: 'none',
              fontSize: '1.25rem',
              cursor: 'pointer',
              color: '#991b1b',
              padding: 0,
              lineHeight: 1,
            }}
          >
            x
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
