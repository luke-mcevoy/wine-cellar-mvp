import type { Money, Vintage } from "../../types";

export type LabelReadInput = {
  imageUri: string;
};

export type LabelReadResult = {
  producer: string | null;
  vintage: Vintage | null;
  region: string | null;
  wineMix: string | null;
  style: string | null;
  estimatedPrice: Money | null;
  confidence: number;
  readableEnough: boolean;
  rawText?: string;
};
