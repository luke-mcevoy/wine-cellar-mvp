import { emptyWineProfile, type Bottle } from "../../types";
import type { InventoryRepository } from "./api";

const now = () => new Date().toISOString();

export const inventoryStub: InventoryRepository = {
  async listInCellar() {
    return [];
  },
  async listConsumed() {
    return [];
  },
  async getById() {
    return null;
  },
  async saveDraft(draft) {
    const timestamp = now();
    const bottle: Bottle = {
      id: `stub_${Date.now()}`,
      producer: draft.producer,
      vintage: draft.vintage,
      region: draft.region,
      country: draft.country ?? null,
      quantity: draft.quantity ?? 1,
      status: "in_cellar",
      locationId: draft.locationId ?? null,
      photoUri: draft.photoUri ?? null,
      captureMethod: draft.captureMethod,
      labelConfidence: draft.labelConfidence ?? null,
      drinkFromYear: null,
      drinkToYear: null,
      windowSource: "unknown",
      wineProfile: emptyWineProfile(),
      notes: draft.notes ?? null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    return bottle;
  },
  async updateBottle(bottle) {
    return { ...bottle, updatedAt: now() };
  },
};
