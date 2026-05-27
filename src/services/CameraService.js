import { getCameraErrorMessage } from '../utils/common.js';

const DEFAULT_FPS = 30;

export class CameraService {
  constructor() {
    this.stream = null;
    this.video = null;
    this.canvas = null;
    this.config = {
      fps: DEFAULT_FPS,
      selectedCameraId: 'default',
      devices: [],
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
    if (!this.video) {
      throw new Error('Elemen video belum siap.');
    }

    try {
      this.stopCamera();
      this.config.selectedCameraId = selectedCameraId;

      this.stream = await navigator.mediaDevices.getUserMedia(
        this.getConstraints(selectedCameraId),
      );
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
