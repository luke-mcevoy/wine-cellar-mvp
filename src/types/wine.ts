/** Shared domain types for the wine cellar MVP. No persistence logic lives here. */

export type Vintage = number | "NV";

export type BottleStatus = "in_cellar" | "consumed";

export type CaptureMethod = "vision" | "manual";

export type WindowSource = "estimated" | "manual" | "unknown";

export type WindowStatus = "hold" | "ready" | "past_peak" | "unknown";

export type DrinkOrHold = "drink_now" | "hold";

export type ProfileFieldSource =
  | "vision"
  | "external"
  | "sommelier"
  | "manual"
  | "unknown";

export type PriceHistorySource = "vision" | "re_enrichment" | "manual";

export type Money = {
  amount: number;
  currency: string;
};

export type PriceHistoryRecord = {
  id: string;
  bottleId: string;
  amount: number;
  currency: string;
  recordedAt: string;
  source: PriceHistorySource;
};

export type WineProfileSources = {
  vintageQuality: ProfileFieldSource;
  criticRating: ProfileFieldSource;
  wineMix: ProfileFieldSource;
  estimatedPrice: ProfileFieldSource;
  drinkFromYear: ProfileFieldSource;
  drinkToYear: ProfileFieldSource;
  style: ProfileFieldSource;
  servingTemperature: ProfileFieldSource;
  decantingMinutes: ProfileFieldSource;
  foodPairings: ProfileFieldSource;
  drinkOrHold: ProfileFieldSource;
  drinkOrHoldRationale: ProfileFieldSource;
};

export type WineProfile = {
  vintageQuality: string | null;
  criticRating: string | null;
  wineMix: string | null;
  estimatedPrice: Money | null;
  drinkFromYear: number | null;
  drinkToYear: number | null;
  windowSource: WindowSource;
  style: string | null;
  servingTemperature: string | null;
  /** Minutes to decant. `0` means none / not needed. `null` means unknown. */
  decantingMinutes: number | null;
  foodPairings: string[];
  drinkOrHold: DrinkOrHold | null;
  drinkOrHoldRationale: string | null;
  profileSources: WineProfileSources;
  priceHistory: PriceHistoryRecord[];
};

export type StorageLocation = {
  id: string;
  name: string;
  schematicX: number;
  schematicY: number;
  schematicZ: number;
  createdAt: string;
  updatedAt: string;
};

export type Bottle = {
  id: string;
  producer: string;
  vintage: Vintage;
  region: string;
  country: string | null;
  quantity: number;
  status: BottleStatus;
  locationId: string | null;
  photoUri: string | null;
  captureMethod: CaptureMethod;
  labelConfidence: number | null;
  drinkFromYear: number | null;
  drinkToYear: number | null;
  windowSource: WindowSource;
  wineProfile: WineProfile;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BottleDraft = {
  producer: string;
  vintage: Vintage;
  region: string;
  country?: string | null;
  quantity?: number;
  locationId?: string | null;
  photoUri?: string | null;
  captureMethod: CaptureMethod;
  labelConfidence?: number | null;
  notes?: string | null;
  wineMix?: string | null;
  style?: string | null;
  estimatedPrice?: Money | null;
};

export function emptyWineProfile(): WineProfile {
  return {
    vintageQuality: null,
    criticRating: null,
    wineMix: null,
    estimatedPrice: null,
    drinkFromYear: null,
    drinkToYear: null,
    windowSource: "unknown",
    style: null,
    servingTemperature: null,
    decantingMinutes: null,
    foodPairings: [],
    drinkOrHold: null,
    drinkOrHoldRationale: null,
    profileSources: {
      vintageQuality: "unknown",
      criticRating: "unknown",
      wineMix: "unknown",
      estimatedPrice: "unknown",
      drinkFromYear: "unknown",
      drinkToYear: "unknown",
      style: "unknown",
      servingTemperature: "unknown",
      decantingMinutes: "unknown",
      foodPairings: "unknown",
      drinkOrHold: "unknown",
      drinkOrHoldRationale: "unknown",
    },
    priceHistory: [],
  };
}

export function deriveWindowStatus(
  drinkFromYear: number | null,
  drinkToYear: number | null,
  currentYear: number,
): WindowStatus {
  if (drinkFromYear == null || drinkToYear == null) return "unknown";
  if (currentYear < drinkFromYear) return "hold";
  if (currentYear > drinkToYear) return "past_peak";
  return "ready";
}

export function isInInventory(bottle: Bottle): boolean {
  return bottle.status === "in_cellar" && bottle.quantity > 0;
}
