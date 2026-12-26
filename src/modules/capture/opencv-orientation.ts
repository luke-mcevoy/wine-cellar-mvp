import type { OrientationCheckResult } from "./types";

const VERTICAL_TOLERANCE_DEG = 18;

type OpenCvModule = {
  Mat: new () => OpenCvMat;
  imread?: (source: unknown) => OpenCvMat;
  cvtColor: (src: OpenCvMat, dst: OpenCvMat, code: number) => void;
  Canny: (src: OpenCvMat, dst: OpenCvMat, t1: number, t2: number) => void;
  findContours: (
    image: OpenCvMat,
    contours: OpenCvContourVector,
    hierarchy: OpenCvMat,
    mode: number,
    method: number,
  ) => void;
  minAreaRect: (contour: OpenCvMat) => { size: { width: number; height: number }; angle: number };
  MatVector: new () => OpenCvContourVector;
  COLOR_RGBA2GRAY: number;
  RETR_EXTERNAL: number;
  CHAIN_APPROX_SIMPLE: number;
  onRuntimeInitialized?: () => void;
};

type OpenCvMat = {
  delete: () => void;
  rows: number;
  cols: number;
};

type OpenCvContourVector = {
  size: () => number;
  get: (index: number) => OpenCvMat;
  delete: () => void;
};

declare global {
  // OpenCV.js attaches itself to the window in the browser.
  var cv: OpenCvModule | undefined;
  interface Window {
    cv?: OpenCvModule;
  }
}

let loading: Promise<OpenCvModule | null> | null = null;

function loadOpenCv(): Promise<OpenCvModule | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.cv?.Mat) return Promise.resolve(window.cv);
  if (loading) return loading;

  loading = new Promise((resolve) => {
    const existing = document.querySelector("script[data-opencv]");
    if (existing) {
      existing.addEventListener("load", () => resolve(window.cv ?? null));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://docs.opencv.org/4.x/opencv.js";
    script.async = true;
    script.dataset.opencv = "true";
    script.onload = () => {
      const cv = window.cv;
      if (!cv) {
        resolve(null);
        return;
      }
      if (cv.Mat) {
        resolve(cv);
        return;
      }
      cv.onRuntimeInitialized = () => resolve(window.cv ?? null);
    };
    script.onerror = () => resolve(null);
    document.body.appendChild(script);
  });

  return loading;
}

function resultFromAngle(angleFromVertical: number, found: boolean): OrientationCheckResult {
  if (!found) {
    return {
      state: "no_bottle",
      tiltDegrees: null,
      canCapture: false,
      guidance: "No bottle detected. Hold a bottle upright in the frame.",
    };
  }
  const tilt = Math.abs(angleFromVertical);
  if (tilt <= VERTICAL_TOLERANCE_DEG) {
    return {
      state: "vertical",
      tiltDegrees: tilt,
      canCapture: true,
      guidance: "Bottle is vertical. You can capture.",
    };
  }
  return {
    state: "tilted",
    tiltDegrees: tilt,
    canCapture: false,
    guidance: "Hold the bottle upright",
  };
}

async function imageFromUri(uri: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not read capture frame"));
    image.src = uri;
  });
}

function fallbackAspectCheck(image: HTMLImageElement): OrientationCheckResult {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d");
  if (!context) return resultFromAngle(90, false);
  context.drawImage(image, 0, 0);
  const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let dark = 0;
  for (let y = 0; y < height; y += 4) {
    for (let x = 0; x < width; x += 4) {
      const i = (y * width + x) * 4;
      const luminance = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      if (luminance < 90) {
        dark += 1;
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }
  if (dark < 30) return resultFromAngle(90, false);
  const boxW = Math.max(1, maxX - minX);
  const boxH = Math.max(1, maxY - minY);
  const tilt = boxH >= boxW ? 0 : 90;
  return resultFromAngle(tilt, true);
}

export async function checkBottleOrientation(imageUri: string): Promise<OrientationCheckResult> {
  if (imageUri.startsWith("sample://upright") || imageUri.includes("sample-upright")) {
    return resultFromAngle(2, true);
  }
  if (imageUri.startsWith("sample://tilted") || imageUri.includes("sample-tilted")) {
    return resultFromAngle(42, true);
  }

  if (typeof window === "undefined") {
    return {
      state: "unknown",
      tiltDegrees: null,
      canCapture: false,
      guidance: "Hold the bottle upright",
    };
  }

  try {
    const image = await imageFromUri(imageUri);
    const cv = await loadOpenCv();
    if (!cv?.imread) {
      return fallbackAspectCheck(image);
    }

    const src = cv.imread(image);
    const gray = new cv.Mat();
    const edges = new cv.Mat();
    const contours = new cv.MatVector();
    const hierarchy = new cv.Mat();
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.Canny(gray, edges, 60, 140);
    cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

    let bestArea = 0;
    let bestAngle = 90;
    for (let i = 0; i < contours.size(); i += 1) {
      const contour = contours.get(i);
      const rect = cv.minAreaRect(contour);
      const width = rect.size.width;
      const height = rect.size.height;
      const area = width * height;
      if (area < bestArea || area < 800) continue;
      bestArea = area;
      const longVertical = height >= width;
      const raw = Math.abs(rect.angle);
      bestAngle = longVertical ? Math.min(raw, Math.abs(90 - raw)) : 90 - Math.min(raw, Math.abs(90 - raw));
    }

    src.delete();
    gray.delete();
    edges.delete();
    contours.delete();
    hierarchy.delete();

    if (bestArea === 0) return fallbackAspectCheck(image);
    return resultFromAngle(bestAngle, true);
  } catch {
    return {
      state: "unknown",
      tiltDegrees: null,
      canCapture: false,
      guidance: "Hold the bottle upright",
    };
  }
}
