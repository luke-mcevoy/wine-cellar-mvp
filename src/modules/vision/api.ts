import type { LabelReadInput, LabelReadResult } from "./types";

/**
 * Single end-to-end vision model. No crop / straighten / OCR pipeline in MVP.
 * Required outputs: producer, vintage, region, plus a readability signal.
 */
export interface VisionLabelReader {
  readLabel(input: LabelReadInput): Promise<LabelReadResult>;
}
