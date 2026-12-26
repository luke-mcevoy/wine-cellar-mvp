import type { StorageLocation } from "../../types";
import type { LocationAssignment, LocationDraft, SchematicModel } from "./types";

/**
 * Human-labeled storage locations only. No sensors or auto-detection in MVP.
 */
export interface LocationTrackingService {
  listLocations(): Promise<StorageLocation[]>;
  getSchematic(): Promise<SchematicModel>;
  createLocation(draft: LocationDraft): Promise<StorageLocation>;
  updateLocation(location: StorageLocation): Promise<StorageLocation>;
  removeLocation(locationId: string): Promise<void>;
  assignBottle(assignment: LocationAssignment): Promise<LocationAssignment>;
}
