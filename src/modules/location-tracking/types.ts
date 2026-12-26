import type { StorageLocation } from "../../types";

export type LocationDraft = {
  name: string;
  schematicX: number;
  schematicY: number;
  schematicZ: number;
};

export type LocationAssignment = {
  bottleId: string;
  locationId: string | null;
};

export type SchematicModel = {
  locations: StorageLocation[];
};
