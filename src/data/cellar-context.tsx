import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Bottle, BottleDraft, StorageLocation } from "../types";
import { emptyWineProfile, isInInventory } from "../types";
import { bottleStatusService } from "../modules/bottle-status";
import { enrichmentService } from "../modules/enrichment";
import { locationTrackingService } from "../modules/location-tracking";
import { sommelierService } from "../modules/sommelier";
import { countryFromRegion } from "./country";
import { createId, nowIso } from "./ids";
import { loadCellar, saveCellar } from "./store";

type CellarContextValue = {
  ready: boolean;
  bottles: Bottle[];
  locations: StorageLocation[];
  inCellar: Bottle[];
  consumed: Bottle[];
  saveDraft: (draft: BottleDraft) => Promise<Bottle>;
  updateBottle: (bottle: Bottle) => Promise<void>;
  consumeBottle: (bottleId: string, quantity?: number) => Promise<Bottle | null>;
  refreshPrice: (bottleId: string) => Promise<void>;
  createLocation: (name: string, x: number, y: number, z: number) => Promise<StorageLocation>;
  updateLocation: (location: StorageLocation) => Promise<void>;
  removeLocation: (locationId: string) => Promise<void>;
  locationName: (locationId: string | null) => string | null;
};

const CellarContext = createContext<CellarContextValue | null>(null);

async function completeProfile(bottle: Bottle): Promise<Bottle> {
  const enriched = await enrichmentService.enrichBottle(bottle);
  const withProfile: Bottle = {
    ...bottle,
    country: bottle.country ?? countryFromRegion(bottle.region),
    drinkFromYear: enriched.drinkFromYear,
    drinkToYear: enriched.drinkToYear,
    windowSource: enriched.windowSource,
    wineProfile: enriched,
    updatedAt: nowIso(),
  };
  const advice = await sommelierService.adviseBottle(withProfile);
  return {
    ...withProfile,
    wineProfile: {
      ...withProfile.wineProfile,
      servingTemperature: advice.servingTemperature,
      decantingMinutes: advice.decantingMinutes,
      foodPairings: advice.foodPairings,
      drinkOrHold: advice.drinkOrHold,
      drinkOrHoldRationale: advice.rationale,
      profileSources: {
        ...withProfile.wineProfile.profileSources,
        servingTemperature: "sommelier",
        decantingMinutes: "sommelier",
        foodPairings: "sommelier",
        drinkOrHold: "sommelier",
        drinkOrHoldRationale: "sommelier",
      },
    },
  };
}

export function CellarProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [bottles, setBottles] = useState<Bottle[]>([]);
  const [locations, setLocations] = useState<StorageLocation[]>([]);

  useEffect(() => {
    let cancelled = false;
    loadCellar().then((snapshot) => {
      if (cancelled) return;
      setBottles(snapshot.bottles);
      setLocations(snapshot.locations);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback(async (nextBottles: Bottle[], nextLocations: StorageLocation[]) => {
    setBottles(nextBottles);
    setLocations(nextLocations);
    await saveCellar({ bottles: nextBottles, locations: nextLocations });
  }, []);

  const saveDraft = useCallback(
    async (draft: BottleDraft) => {
      const timestamp = nowIso();
      const draftBottle: Bottle = {
        id: createId("b"),
        producer: draft.producer.trim(),
        vintage: draft.vintage,
        region: draft.region.trim(),
        country: draft.country ?? countryFromRegion(draft.region),
        quantity: draft.quantity ?? 1,
        status: "in_cellar",
        locationId: draft.locationId ?? null,
        photoUri: draft.photoUri ?? null,
        captureMethod: draft.captureMethod,
        labelConfidence: draft.labelConfidence ?? null,
        drinkFromYear: null,
        drinkToYear: null,
        windowSource: "unknown",
        wineProfile: {
          ...emptyWineProfile(),
          wineMix: draft.wineMix ?? null,
          style: draft.style ?? null,
          estimatedPrice: draft.estimatedPrice ?? null,
          profileSources: {
            ...emptyWineProfile().profileSources,
            wineMix: draft.wineMix ? (draft.captureMethod === "vision" ? "vision" : "manual") : "unknown",
            style: draft.style ? (draft.captureMethod === "vision" ? "vision" : "manual") : "unknown",
            estimatedPrice: draft.estimatedPrice
              ? draft.captureMethod === "vision"
                ? "vision"
                : "manual"
              : "unknown",
          },
        },
        notes: draft.notes ?? null,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      const completed = await completeProfile(draftBottle);
      await persist([completed, ...bottles], locations);
      return completed;
    },
    [bottles, locations, persist],
  );

  const updateBottle = useCallback(
    async (bottle: Bottle) => {
      const completed = await completeProfile(bottle);
      await persist(
        bottles.map((item) => (item.id === bottle.id ? completed : item)),
        locations,
      );
    },
    [bottles, locations, persist],
  );

  const consumeBottle = useCallback(
    async (bottleId: string, quantity = 1) => {
      const current = bottles.find((item) => item.id === bottleId);
      if (!current) return null;
      const result = await bottleStatusService.consume({ bottleId, quantity }, current);
      await persist(
        bottles.map((item) => (item.id === bottleId ? result.bottle : item)),
        locations,
      );
      return result.bottle;
    },
    [bottles, locations, persist],
  );

  const refreshPrice = useCallback(
    async (bottleId: string) => {
      const current = bottles.find((item) => item.id === bottleId);
      if (!current) return;
      const refreshed = await enrichmentService.refreshPrice(current);
      await persist(
        bottles.map((item) => (item.id === bottleId ? refreshed : item)),
        locations,
      );
    },
    [bottles, locations, persist],
  );

  const createLocation = useCallback(
    async (name: string, x: number, y: number, z: number) => {
      const location = await locationTrackingService.createLocation({
        name,
        schematicX: x,
        schematicY: y,
        schematicZ: z,
      });
      await persist(bottles, [...locations, location]);
      return location;
    },
    [bottles, locations, persist],
  );

  const updateLocation = useCallback(
    async (location: StorageLocation) => {
      const next = await locationTrackingService.updateLocation(location);
      await persist(
        bottles,
        locations.map((item) => (item.id === location.id ? next : item)),
      );
    },
    [bottles, locations, persist],
  );

  const removeLocation = useCallback(
    async (locationId: string) => {
      await locationTrackingService.removeLocation(locationId);
      await persist(
        bottles.map((bottle) =>
          bottle.locationId === locationId ? { ...bottle, locationId: null } : bottle,
        ),
        locations.filter((item) => item.id !== locationId),
      );
    },
    [bottles, locations, persist],
  );

  const locationName = useCallback(
    (locationId: string | null) =>
      locations.find((item) => item.id === locationId)?.name ?? null,
    [locations],
  );

  const value = useMemo<CellarContextValue>(
    () => ({
      ready,
      bottles,
      locations,
      inCellar: bottles.filter(isInInventory),
      consumed: bottles.filter((bottle) => bottle.status === "consumed"),
      saveDraft,
      updateBottle,
      consumeBottle,
      refreshPrice,
      createLocation,
      updateLocation,
      removeLocation,
      locationName,
    }),
    [
      ready,
      bottles,
      locations,
      saveDraft,
      updateBottle,
      consumeBottle,
      refreshPrice,
      createLocation,
      updateLocation,
      removeLocation,
      locationName,
    ],
  );

  return <CellarContext.Provider value={value}>{children}</CellarContext.Provider>;
}

export function useCellar(): CellarContextValue {
  const value = useContext(CellarContext);
  if (!value) {
    throw new Error("useCellar must be used inside CellarProvider");
  }
  return value;
}
