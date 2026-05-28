import { APP_CONFIG } from '../utils/config.js';
import { getCameraErrorMessage } from '../utils/common.js';

export class CameraService {
  constructor() {
    this.stream = null;
    this.video = null;
    this.canvas = null;
    this.config = {
      fps: APP_CONFIG.defaultFps,
      cameras: [],
    };
  }

  setVideoElement(videoElement) {
    this.video = videoElement;
  }

  setCanvasElement(canvasElement) {
    this.canvas = canvasElement;
  }

  async loadCameras() {
    if (!navigator.mediaDevices?.enumerateDevices) {
      throw new Error('Browser tidak mendukung daftar kamera.');
    }

    const devices = await navigator.mediaDevices.enumerateDevices();
    this.config.cameras = devices.filter((device) => device.kind === 'videoinput');

    return this.config.cameras;
  }

  getConstraints(selectedCamera = 'environment') {
    const camera = this.config.cameras.find((item) => item.deviceId === selectedCamera);
    const video = {
      width: { ideal: 960 },
      height: { ideal: 720 },
      frameRate: { ideal: this.config.fps, max: Math.max(this.config.fps, 15) },
    };

    if (camera?.deviceId) {
      video.deviceId = { exact: camera.deviceId };
    } else {
      video.facingMode = selectedCamera === 'user' ? 'user' : 'environment';
    }

    return { audio: false, video };
  }

  async startCamera(selectedCamera = 'environment') {
    if (!this.video) {
      throw new Error('Elemen video belum siap.');
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Browser tidak mendukung akses kamera.');
    }

    this.stopCamera();

    try {
      this.stream = await navigator.mediaDevices.getUserMedia(this.getConstraints(selectedCamera));
      this.video.srcObject = this.stream;
      await this.video.play();
      await this.loadCameras();

      return this.stream;
    } catch (error) {
      throw new Error(getCameraErrorMessage(error));
    }
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }

    if (this.video) {
      this.video.pause();
      this.video.srcObject = null;
    }
  }

  setFPS(fps) {
    const nextFps = Math.min(
      APP_CONFIG.maxFps,
      Math.max(APP_CONFIG.minFps, Number(fps) || APP_CONFIG.defaultFps),
    );

    this.config.fps = nextFps;
  }

  isActive() {
    return Boolean(this.stream?.active);
  }

  isReady() {
    return Boolean(
      this.video
      && this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
      && this.video.videoWidth > 0
      && this.video.videoHeight > 0,
    );
  }
}
