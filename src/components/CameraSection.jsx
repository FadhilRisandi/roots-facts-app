<<<<<<< HEAD
import { useState, useRef, useEffect } from 'react';
import { Camera, Mic, ScanLine } from 'lucide-react';
import { TONE_CONFIG } from '../utils/config';
=======
import { useEffect, useRef, useState } from 'react';
import { Camera, Mic, ScanLine } from 'lucide-react';
import { APP_CONFIG, TONE_CONFIG } from '../utils/config';
>>>>>>> 487b9024 (Update All)

function CameraSection({
  isRunning,
  onToggleCamera,
  onToneChange,
<<<<<<< HEAD
  services,
  modelStatus,
  error,
  currentTone
}) {
  const [fps, setFps] = useState(30);
  const [cameraType, setCameraType] = useState('default');
=======
  onFpsChange,
  services,
  modelStatus,
  error,
  currentTone,
  fps,
}) {
  const [cameraType, setCameraType] = useState('environment');
>>>>>>> 487b9024 (Update All)
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (services.camera) {
      if (videoRef.current && !services.camera.video) {
        services.camera.setVideoElement(videoRef.current);
      }
<<<<<<< HEAD
=======

>>>>>>> 487b9024 (Update All)
      if (canvasRef.current && !services.camera.canvas) {
        services.camera.setCanvasElement(canvasRef.current);
      }
    }
  });

<<<<<<< HEAD
  useEffect(() => {
    if (services.camera) {
      services.camera.setFPS(fps);
    }
  }, [fps, services.camera]);

  const handleCameraChange = (newCameraType) => {
    setCameraType(newCameraType);
    if (services.camera) {
      services.camera.config.selectedCameraId = newCameraType;

      if (services.camera.isActive()) {
        services.camera.startCamera(newCameraType);
      }
    }
  };

  const handleFpsChange = (newFps) => {
    setFps(Number(newFps));
  };

  const handleToneChange = (e) => {
    const newTone = e.target.value;
    if (onToneChange) {
      onToneChange(newTone);
    }
  };

  const isModelReady = modelStatus === 'Model AI Siap';
  const buttonDisabled = !isModelReady;
=======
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
>>>>>>> 487b9024 (Update All)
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
<<<<<<< HEAD
            <div className="overlay-frame"></div>
=======
            <div className="overlay-frame" />
>>>>>>> 487b9024 (Update All)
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
<<<<<<< HEAD
            className={`capture-btn ${isRunning ? 'scanning' : ''}`}
            onClick={onToggleCamera}
=======
            type="button"
            className={`capture-btn ${isRunning ? 'scanning' : ''}`}
            onClick={() => onToggleCamera(cameraType)}
>>>>>>> 487b9024 (Update All)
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
<<<<<<< HEAD
              onChange={(e) => handleCameraChange(e.target.value)}
              disabled={isRunning}
            >
              <option value="default">Belakang</option>
              <option value="front">Depan</option>
=======
              onChange={(event) => handleCameraChange(event.target.value)}
              disabled={isRunning}
            >
              <option value="environment">Belakang</option>
              <option value="user">Depan</option>
>>>>>>> 487b9024 (Update All)
            </select>
          </div>

          <div className="setting-item fps-setting">
            <span id="fps-label">{fps} FPS</span>
            <input
              id="fps-slider"
              type="range"
<<<<<<< HEAD
              min="15"
              max="60"
              step="15"
              value={fps}
              onChange={(e) => handleFpsChange(e.target.value)}
              disabled={isRunning}
=======
              min={APP_CONFIG.minFps}
              max={APP_CONFIG.maxFps}
              step="1"
              value={fps}
              onChange={(event) => handleFpsChange(event.target.value)}
>>>>>>> 487b9024 (Update All)
            />
          </div>

          <div className="setting-item tone-setting">
            <Mic size={16} />
            <select
              id="tone-select"
<<<<<<< HEAD
              value={currentTone || 'normal'}
              onChange={handleToneChange}
              disabled={isRunning}
=======
              value={currentTone}
              onChange={handleToneChange}
>>>>>>> 487b9024 (Update All)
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
