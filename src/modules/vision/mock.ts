import type { LabelReadInput, LabelReadResult } from "./types";

const SAMPLES: Record<string, LabelReadResult> = {
  "sample://barolo": {
    producer: "Domaine Example",
    vintage: 2016,
    region: "Barolo",
    wineMix: "Nebbiolo",
    style: "Full-bodied red",
    estimatedPrice: { amount: 85, currency: "USD" },
    confidence: 0.93,
    readableEnough: true,
  },
  "sample://burgundy": {
    producer: "Maison Example",
    vintage: 2018,
    region: "Burgundy",
    wineMix: "Pinot Noir",
    style: "Medium-bodied red",
    estimatedPrice: { amount: 72, currency: "USD" },
    confidence: 0.9,
    readableEnough: true,
  },
  "sample://unreadable": {
    producer: null,
    vintage: null,
    region: null,
    wineMix: null,
    style: null,
    estimatedPrice: null,
    confidence: 0.21,
    readableEnough: false,
  },
};

function hash(value: string): number {
  return [...value].reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

export async function mockReadLabel(input: LabelReadInput): Promise<LabelReadResult> {
  const sample = SAMPLES[input.imageUri];
  if (sample) return sample;

  if (/unreadable|blur|fail/i.test(input.imageUri)) {
    return SAMPLES["sample://unreadable"];
  }

  const pick = hash(input.imageUri) % 3;
  if (pick === 0) return SAMPLES["sample://barolo"];
  if (pick === 1) return SAMPLES["sample://burgundy"];
  return {
    producer: "Bodega Example",
    vintage: 2019,
    region: "Rioja",
    wineMix: "Tempranillo",
    style: "Medium-bodied red",
    estimatedPrice: { amount: 28, currency: "USD" },
    confidence: 0.86,
    readableEnough: true,
  };
}
