<<<<<<< HEAD
import { getCameraErrorMessage } from '../utils/common.js';

const DEFAULT_FPS = 30;

=======
import { APP_CONFIG } from '../utils/config.js';
import { getCameraErrorMessage } from '../utils/common.js';

>>>>>>> 487b9024 (Update All)
export class CameraService {
  constructor() {
    this.stream = null;
    this.video = null;
    this.canvas = null;
    this.config = {
<<<<<<< HEAD
      fps: DEFAULT_FPS,
      selectedCameraId: 'default',
      devices: [],
=======
      fps: APP_CONFIG.defaultFps,
      cameras: [],
>>>>>>> 487b9024 (Update All)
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
<<<<<<< HEAD
      throw new Error('Browser tidak mendukung MediaStream API.');
    }

    const devices = await navigator.mediaDevices.enumerateDevices();
    this.config.devices = devices.filter((device) => device.kind === 'videoinput');
    return this.config.devices;
  }

  getConstraints(selectedCameraId = this.config.selectedCameraId) {
    const frameRate = { ideal: this.config.fps, max: this.config.fps };
    const baseVideoConstraints = {
      width: { ideal: 640 },
      height: { ideal: 480 },
      frameRate,
    };

    if (selectedCameraId && selectedCameraId !== 'default' && selectedCameraId !== 'front') {
      return {
        audio: false,
        video: {
          ...baseVideoConstraints,
          deviceId: { exact: selectedCameraId },
        },
      };
    }

    return {
      audio: false,
      video: {
        ...baseVideoConstraints,
        facingMode: selectedCameraId === 'front' ? 'user' : 'environment',
      },
    };
  }

  async startCamera(selectedCameraId = this.config.selectedCameraId) {
=======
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
>>>>>>> 487b9024 (Update All)
    if (!this.video) {
      throw new Error('Elemen video belum siap.');
    }

<<<<<<< HEAD
    try {
      this.stopCamera();
      this.config.selectedCameraId = selectedCameraId;

      this.stream = await navigator.mediaDevices.getUserMedia(
        this.getConstraints(selectedCameraId),
      );
      this.video.srcObject = this.stream;
      await this.video.play();

      await this.loadCameras();
=======
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Browser tidak mendukung akses kamera.');
    }

    this.stopCamera();

    try {
      this.stream = await navigator.mediaDevices.getUserMedia(this.getConstraints(selectedCamera));
      this.video.srcObject = this.stream;
      await this.video.play();
      await this.loadCameras();

>>>>>>> 487b9024 (Update All)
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
<<<<<<< HEAD
    const normalizedFPS = Number(fps) || DEFAULT_FPS;
    this.config.fps = Math.min(Math.max(normalizedFPS, 5), 60);

    if (this.stream) {
      this.stream.getVideoTracks().forEach((track) => {
        if (track.applyConstraints) {
          track.applyConstraints({
            frameRate: {
              ideal: this.config.fps,
              max: this.config.fps,
            },
          }).catch(() => {});
        }
      });
    }
  }

  isActive() {
    return Boolean(
      this.stream
        && this.stream.getVideoTracks().some((track) => track.readyState === 'live'),
    );
=======
    const nextFps = Math.min(
      APP_CONFIG.maxFps,
      Math.max(APP_CONFIG.minFps, Number(fps) || APP_CONFIG.defaultFps),
    );

    this.config.fps = nextFps;
  }

  isActive() {
    return Boolean(this.stream?.active);
>>>>>>> 487b9024 (Update All)
  }

  isReady() {
    return Boolean(
      this.video
<<<<<<< HEAD
        && this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
        && this.video.videoWidth > 0
        && this.video.videoHeight > 0,
=======
      && this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
      && this.video.videoWidth > 0
      && this.video.videoHeight > 0,
>>>>>>> 487b9024 (Update All)
    );
  }
}
