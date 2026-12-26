import {
  deriveWindowStatus,
  isInInventory,
  type Bottle,
} from "../../types";
import { currentYear } from "../../data/ids";
import type { InventoryFilter, InventoryListItem } from "./types";

export function toListItem(
  bottle: Bottle,
  locationName: string | null,
): InventoryListItem {
  return {
    ...bottle,
    windowStatus: deriveWindowStatus(bottle.drinkFromYear, bottle.drinkToYear, currentYear()),
    locationName,
  };
}

export function filterInventory(
  bottles: Bottle[],
  locations: { id: string; name: string }[],
  filter: InventoryFilter = {},
): InventoryListItem[] {
  const query = filter.query?.trim().toLowerCase() ?? "";
  return bottles
    .filter(isInInventory)
    .map((bottle) =>
      toListItem(
        bottle,
        locations.find((location) => location.id === bottle.locationId)?.name ?? null,
      ),
    )
    .filter((bottle) => {
      if (query) {
        const haystack = `${bottle.producer} ${bottle.region} ${bottle.vintage}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (filter.country && (bottle.country ?? "Others") !== filter.country) return false;
      if (filter.drinkOrHold && bottle.wineProfile.drinkOrHold !== filter.drinkOrHold) return false;
      if (filter.windowStatus && bottle.windowStatus !== filter.windowStatus) return false;
      if (filter.locationId && bottle.locationId !== filter.locationId) return false;
      return true;
    });
}
