import type { StorageLocation } from "../../types";
import type { LocationTrackingService } from "./api";

const locations: StorageLocation[] = [];

export const locationTrackingStub: LocationTrackingService = {
  async listLocations() {
    return [...locations];
  },
  async getSchematic() {
    return { locations: [...locations] };
  },
  async createLocation(draft) {
    const timestamp = new Date().toISOString();
    const location: StorageLocation = {
      id: `loc_${Date.now()}`,
      name: draft.name,
      schematicX: draft.schematicX,
      schematicY: draft.schematicY,
      schematicZ: draft.schematicZ,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    locations.push(location);
    return location;
  },
  async updateLocation(location) {
    return { ...location, updatedAt: new Date().toISOString() };
  },
  async removeLocation() {
    return;
  },
  async assignBottle(assignment) {
    return assignment;
  },
};
