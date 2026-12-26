import type { StorageLocation } from "../../types";
import { createId, nowIso } from "../../data/ids";
import type { LocationTrackingService } from "./api";

/**
 * Locations are created and arranged by the user. Persistence lives in CellarProvider;
 * this service only shapes records.
 */
export const locationTrackingService: LocationTrackingService = {
  async listLocations() {
    return [];
  },
  async getSchematic() {
    return { locations: [] };
  },
  async createLocation(draft) {
    const timestamp = nowIso();
    const location: StorageLocation = {
      id: createId("loc"),
      name: draft.name.trim(),
      schematicX: draft.schematicX,
      schematicY: draft.schematicY,
      schematicZ: draft.schematicZ,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    return location;
  },
  async updateLocation(location) {
    return { ...location, name: location.name.trim(), updatedAt: nowIso() };
  },
  async removeLocation() {
    return;
  },
  async assignBottle(assignment) {
    return assignment;
  },
};
