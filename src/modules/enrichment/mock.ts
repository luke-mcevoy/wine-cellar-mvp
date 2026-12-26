import type { Bottle, PriceHistoryRecord, WineProfile } from "../../types";
import { createId, currentYear, nowIso } from "../../data/ids";
import { countryFromRegion } from "../../data/country";

type EnrichmentCatalogEntry = {
  match: RegExp;
  vintageQuality: string;
  criticRating: string;
  wineMix: string;
  style: string;
  price: number;
  drinkFromOffset: number;
  drinkToOffset: number;
};

const CATALOG: EnrichmentCatalogEntry[] = [
  {
    match: /barolo|nebbiolo/i,
    vintageQuality: "Excellent",
    criticRating: "95, Cellar Index",
    wineMix: "Nebbiolo",
    style: "Full-bodied red",
    price: 85,
    drinkFromOffset: 8,
    drinkToOffset: 20,
  },
  {
    match: /burgundy|pinot/i,
    vintageQuality: "Very good",
    criticRating: "93, Cellar Index",
    wineMix: "Pinot Noir",
    style: "Medium-bodied red",
    price: 72,
    drinkFromOffset: 5,
    drinkToOffset: 12,
  },
  {
    match: /rioja|tempranillo/i,
    vintageQuality: "Good",
    criticRating: "91, Cellar Index",
    wineMix: "Tempranillo",
    style: "Medium-bodied red",
    price: 28,
    drinkFromOffset: 6,
    drinkToOffset: 14,
  },
  {
    match: /champagne|sparkling/i,
    vintageQuality: "Excellent",
    criticRating: "94, Cellar Index",
    wineMix: "Chardonnay, Pinot Noir",
    style: "Brut sparkling",
    price: 64,
    drinkFromOffset: 3,
    drinkToOffset: 12,
  },
  {
    match: /bordeaux|cabernet/i,
    vintageQuality: "Very good",
    criticRating: "92, Cellar Index",
    wineMix: "Cabernet Sauvignon, Merlot",
    style: "Full-bodied red",
    price: 55,
    drinkFromOffset: 7,
    drinkToOffset: 18,
  },
];

function catalogFor(bottle: Bottle): EnrichmentCatalogEntry {
  const haystack = `${bottle.producer} ${bottle.region} ${bottle.wineProfile.wineMix ?? ""}`;
  return (
    CATALOG.find((entry) => entry.match.test(haystack)) ?? {
      match: /.*/,
      vintageQuality: "Good",
      criticRating: "90, Cellar Index",
      wineMix: bottle.wineProfile.wineMix ?? "Unknown blend",
      style: bottle.wineProfile.style ?? "Table wine",
      price: 35,
      drinkFromOffset: 3,
      drinkToOffset: 10,
    }
  );
}

function windowFor(bottle: Bottle, entry: EnrichmentCatalogEntry) {
  if (bottle.vintage === "NV") {
    const year = currentYear();
    return { drinkFromYear: year, drinkToYear: year + 3 };
  }
  return {
    drinkFromYear: bottle.vintage + entry.drinkFromOffset,
    drinkToYear: bottle.vintage + entry.drinkToOffset,
  };
}

function appendPrice(
  bottle: Bottle,
  amount: number,
  source: PriceHistoryRecord["source"],
): PriceHistoryRecord[] {
  const last = bottle.wineProfile.priceHistory.at(-1);
  if (last && last.amount === amount && last.currency === "USD") {
    return bottle.wineProfile.priceHistory;
  }
  return [
    ...bottle.wineProfile.priceHistory,
    {
      id: createId("ph"),
      bottleId: bottle.id,
      amount,
      currency: "USD",
      recordedAt: nowIso(),
      source,
    },
  ];
}

export async function mockEnrichBottle(bottle: Bottle): Promise<WineProfile> {
  const entry = catalogFor(bottle);
  const window = windowFor(bottle, entry);
  const priceAmount = bottle.wineProfile.estimatedPrice?.amount ?? entry.price;
  const history = appendPrice(
    bottle,
    priceAmount,
    bottle.wineProfile.estimatedPrice
      ? bottle.wineProfile.profileSources.estimatedPrice === "vision"
        ? "vision"
        : "manual"
      : "re_enrichment",
  );

  return {
    ...bottle.wineProfile,
    vintageQuality: bottle.wineProfile.vintageQuality ?? entry.vintageQuality,
    criticRating: bottle.wineProfile.criticRating ?? entry.criticRating,
    wineMix: bottle.wineProfile.wineMix ?? entry.wineMix,
    style: bottle.wineProfile.style ?? entry.style,
    estimatedPrice: { amount: priceAmount, currency: "USD" },
    drinkFromYear: bottle.drinkFromYear ?? window.drinkFromYear,
    drinkToYear: bottle.drinkToYear ?? window.drinkToYear,
    windowSource: bottle.windowSource === "manual" ? "manual" : "estimated",
    priceHistory: history,
    profileSources: {
      ...bottle.wineProfile.profileSources,
      vintageQuality: bottle.wineProfile.vintageQuality ? bottle.wineProfile.profileSources.vintageQuality : "external",
      criticRating: bottle.wineProfile.criticRating ? bottle.wineProfile.profileSources.criticRating : "external",
      wineMix: bottle.wineProfile.wineMix ? bottle.wineProfile.profileSources.wineMix : "external",
      style: bottle.wineProfile.style ? bottle.wineProfile.profileSources.style : "external",
      estimatedPrice: bottle.wineProfile.estimatedPrice
        ? bottle.wineProfile.profileSources.estimatedPrice
        : "external",
      drinkFromYear: "external",
      drinkToYear: "external",
    },
  };
}

export async function mockRefreshPrice(bottle: Bottle): Promise<Bottle> {
  const entry = catalogFor(bottle);
  const drift = ((bottle.producer.length + currentYear()) % 7) - 3;
  const nextAmount = Math.max(12, (bottle.wineProfile.estimatedPrice?.amount ?? entry.price) + drift);
  const history = appendPrice(bottle, nextAmount, "re_enrichment");
  return {
    ...bottle,
    country: bottle.country ?? countryFromRegion(bottle.region),
    wineProfile: {
      ...bottle.wineProfile,
      estimatedPrice: { amount: nextAmount, currency: "USD" },
      priceHistory: history,
      profileSources: {
        ...bottle.wineProfile.profileSources,
        estimatedPrice: "external",
      },
    },
    updatedAt: nowIso(),
  };
}
