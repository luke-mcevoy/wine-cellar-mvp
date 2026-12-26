import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Bottle, StorageLocation } from "../types";
import { createSeedCellar } from "./seed";

const BOTTLES_KEY = "wine-cellar.bottles.v1";
const LOCATIONS_KEY = "wine-cellar.locations.v1";
const SEEDED_KEY = "wine-cellar.seeded.v1";

export type CellarSnapshot = {
  bottles: Bottle[];
  locations: StorageLocation[];
};

async function readJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function loadCellar(): Promise<CellarSnapshot> {
  const seeded = await AsyncStorage.getItem(SEEDED_KEY);
  if (!seeded) {
    const seed = createSeedCellar();
    await saveCellar(seed);
    await AsyncStorage.setItem(SEEDED_KEY, "1");
    return seed;
  }

  const [bottles, locations] = await Promise.all([
    readJson<Bottle[]>(BOTTLES_KEY, []),
    readJson<StorageLocation[]>(LOCATIONS_KEY, []),
  ]);
  return { bottles, locations };
}

export async function saveCellar(snapshot: CellarSnapshot): Promise<void> {
  await Promise.all([
    AsyncStorage.setItem(BOTTLES_KEY, JSON.stringify(snapshot.bottles)),
    AsyncStorage.setItem(LOCATIONS_KEY, JSON.stringify(snapshot.locations)),
  ]);
}
