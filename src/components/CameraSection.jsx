import { useEffect, useRef, useState } from 'react';
import { Camera, Mic, ScanLine } from 'lucide-react';
import { APP_CONFIG, TONE_CONFIG } from '../utils/config';

function CameraSection({
  isRunning,
  onToggleCamera,
  onToneChange,
  onFpsChange,
  services,
  modelStatus,
  error,
  currentTone,
  fps,
}) {
  const [cameraType, setCameraType] = useState('environment');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (services.camera) {
      if (videoRef.current && !services.camera.video) {
        services.camera.setVideoElement(videoRef.current);
      }

      if (canvasRef.current && !services.camera.canvas) {
        services.camera.setCanvasElement(canvasRef.current);
      }
    }
  });

  const handleCameraChange = (newCameraType) => {
    setCameraType(newCameraType);
  };

  const handleFpsChange = (newFps) => {
    onFpsChange(Number(newFps));
  };

  const handleToneChange = (event) => {
    onToneChange(event.target.value);
  };

  const isModelReady = modelStatus === 'Model AI Siap';
  const buttonDisabled = !isModelReady && !isRunning;
  const buttonText = isRunning ? 'Stop Scan' : 'Mulai Scan';

  return (
    <section className="camera-section" aria-label="Camera Feed and Controls">
      <div className="camera-container">
        <div className="camera-wrapper">
          <video
            ref={videoRef}
            id="media-video"
            autoPlay
            muted
            playsInline
            className={isRunning ? '' : 'hidden'}
          />

          <canvas
            ref={canvasRef}
            id="media-canvas"
            className="hidden"
          />

          <div className={`camera-overlay ${isRunning ? 'active' : ''}`}>
            <div className="overlay-frame" />
          </div>

          {!isRunning && (
            <div className="camera-placeholder">
              <Camera size={48} />
              <p>Kamera tidak aktif</p>
              {error && (
                <p style={{ color: '#ef4444', fontSize: '0.8125rem', marginTop: '0.5rem' }}>
                  {error}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="camera-controls">
          <button
            id="btn-toggle"
            type="button"
            className={`capture-btn ${isRunning ? 'scanning' : ''}`}
            onClick={() => onToggleCamera(cameraType)}
            disabled={buttonDisabled}
            aria-label={buttonText}
            style={{ opacity: buttonDisabled ? 0.6 : 1 }}
          >
            <ScanLine size={24} />
          </button>
        </div>

        <div className="settings-bar">
          <div className="setting-item">
            <Camera size={16} />
            <select
              id="camera-select"
              value={cameraType}
              onChange={(event) => handleCameraChange(event.target.value)}
              disabled={isRunning}
            >
              <option value="environment">Belakang</option>
              <option value="user">Depan</option>
            </select>
          </div>

          <div className="setting-item fps-setting">
            <span id="fps-label">{fps} FPS</span>
            <input
              id="fps-slider"
              type="range"
              min={APP_CONFIG.minFps}
              max={APP_CONFIG.maxFps}
              step="1"
              value={fps}
              onChange={(event) => handleFpsChange(event.target.value)}
            />
          </div>

          <div className="setting-item tone-setting">
            <Mic size={16} />
            <select
              id="tone-select"
              value={currentTone}
              onChange={handleToneChange}
            >
              {TONE_CONFIG.availableTones.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CameraSection;
