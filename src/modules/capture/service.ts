import type { CaptureService } from "./api";
import { checkBottleOrientation } from "./opencv-orientation";

export const captureService: CaptureService & {
  checkImage(uri: string): ReturnType<typeof checkBottleOrientation>;
} = {
  async requestCameraPermission() {
    return true;
  },
  async checkOrientation(frame) {
    return checkBottleOrientation(frame.uri);
  },
  async captureStill() {
    return { ok: false, reason: "not_vertical" };
  },
  checkImage: checkBottleOrientation,
};
