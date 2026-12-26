import type {
  CaptureFrame,
  CaptureSessionResult,
  OrientationCheckResult,
} from "./types";

/**
 * Capture boundary. OpenCV orientation gating is not implemented yet.
 * MVP rule: capture stays blocked until the bottle is vertical.
 */
export interface CaptureService {
  requestCameraPermission(): Promise<boolean>;
  checkOrientation(frame: CaptureFrame): Promise<OrientationCheckResult>;
  captureStill(): Promise<CaptureSessionResult>;
}
