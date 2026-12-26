export type OrientationState =
  | "no_bottle"
  | "tilted"
  | "vertical"
  | "unknown";

export type CaptureFrame = {
  uri: string;
  width: number;
  height: number;
};

export type OrientationCheckResult = {
  state: OrientationState;
  /** Degrees off vertical. Null until OpenCV is wired. */
  tiltDegrees: number | null;
  canCapture: boolean;
  guidance: string;
};

export type CaptureSessionResult =
  | { ok: true; frame: CaptureFrame }
  | { ok: false; reason: "permission_denied" | "not_vertical" | "cancelled" };
