import { isInInventory, type Bottle, type Money } from "../../types";
import type { ValueDashboardService } from "./api";
import type { CountryValue, CountryValuePoint, ValueSnapshot } from "./types";

const CURRENCY = "USD";

function money(amount: number): Money {
  return { amount: Math.round(amount * 100) / 100, currency: CURRENCY };
}

function priceAt(bottle: Bottle, at: string): number | null {
  const records = bottle.wineProfile.priceHistory
    .filter((record) => record.recordedAt <= at)
    .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));
  if (records.length > 0) return records.at(-1)?.amount ?? null;
  return bottle.wineProfile.estimatedPrice?.amount ?? null;
}

function countryName(bottle: Bottle): string {
  return bottle.country?.trim() || "Others";
}

export function buildCurrentSnapshot(bottles: Bottle[]): ValueSnapshot {
  const active = bottles.filter(isInInventory);
  const byCountryMap = new Map<string, { total: number; bottleCount: number }>();
  let total = 0;
  let pricedBottleCount = 0;
  let unpricedBottleCount = 0;

  for (const bottle of active) {
    const price = bottle.wineProfile.estimatedPrice?.amount;
    if (price == null) {
      unpricedBottleCount += bottle.quantity;
      continue;
    }
    const line = price * bottle.quantity;
    total += line;
    pricedBottleCount += bottle.quantity;
    const country = countryName(bottle);
    const current = byCountryMap.get(country) ?? { total: 0, bottleCount: 0 };
    current.total += line;
    current.bottleCount += bottle.quantity;
    byCountryMap.set(country, current);
  }

  const byCountry: CountryValue[] = [...byCountryMap.entries()]
    .map(([country, value]) => ({
      country,
      total: money(value.total),
      bottleCount: value.bottleCount,
    }))
    .sort((a, b) => b.total.amount - a.total.amount);

  return {
    recordedAt: new Date().toISOString(),
    totalEstimatedWorth: money(total),
    byCountry,
    pricedBottleCount,
    unpricedBottleCount,
  };
}

export function buildFluctuation(bottles: Bottle[]): CountryValuePoint[] {
  const active = bottles.filter(isInInventory);
  const buckets = new Set<string>();
  for (const bottle of active) {
    for (const record of bottle.wineProfile.priceHistory) {
      buckets.add(record.recordedAt.slice(0, 7));
    }
  }

  const points: CountryValuePoint[] = [];
  for (const bucket of [...buckets].sort()) {
    const endOfMonth = `${bucket}-31T23:59:59Z`;
    const totals = new Map<string, number>();
    for (const bottle of active) {
      const price = priceAt(bottle, endOfMonth);
      if (price == null) continue;
      const country = countryName(bottle);
      totals.set(country, (totals.get(country) ?? 0) + price * bottle.quantity);
    }
    for (const [country, total] of totals.entries()) {
      points.push({ bucket, country, total: money(total) });
    }
  }
  return points;
}

export const valueDashboardService: ValueDashboardService = {
  async buildDashboard(bottles) {
    return {
      current: buildCurrentSnapshot(bottles),
      fluctuation: buildFluctuation(bottles),
    };
  },
};
