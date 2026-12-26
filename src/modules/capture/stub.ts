import type { CaptureService } from "./api";

export const captureStub: CaptureService = {
  async requestCameraPermission() {
    return false;
  },
  async checkOrientation() {
    return {
      state: "unknown",
      tiltDegrees: null,
      canCapture: false,
      guidance: "Hold the bottle upright",
    };
  },
  async captureStill() {
    return { ok: false, reason: "not_vertical" };
  },
};
