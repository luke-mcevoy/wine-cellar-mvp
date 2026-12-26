import type { VisionLabelReader } from "./api";
import { mockReadLabel } from "./mock";

const READABLE_THRESHOLD = 0.7;

/**
 * Replace `mockReadLabel` with a hosted vision client when an API key exists.
 */
export const visionService: VisionLabelReader = {
  async readLabel(input) {
    const result = await mockReadLabel(input);
    const hasIdentity = Boolean(result.producer && result.vintage && result.region);
    return {
      ...result,
      readableEnough: result.readableEnough && result.confidence >= READABLE_THRESHOLD && hasIdentity,
    };
  },
};
