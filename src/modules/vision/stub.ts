import type { VisionLabelReader } from "./api";

export const visionStub: VisionLabelReader = {
  async readLabel() {
    return {
      producer: null,
      vintage: null,
      region: null,
      wineMix: null,
      style: null,
      estimatedPrice: null,
      confidence: 0,
      readableEnough: false,
    };
  },
};
