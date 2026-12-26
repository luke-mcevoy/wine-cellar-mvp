import type { Bottle, DrinkOrHold, WindowStatus } from "../../types";

export type InventoryFilter = {
  query?: string;
  country?: string;
  drinkOrHold?: DrinkOrHold;
  windowStatus?: WindowStatus;
  locationId?: string;
};

export type InventoryListItem = Bottle & {
  windowStatus: WindowStatus;
  locationName: string | null;
};
