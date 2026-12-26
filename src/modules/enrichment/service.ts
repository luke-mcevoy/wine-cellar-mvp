import type { Bottle, WineProfile } from "../../types";
import type { EnrichmentService } from "./api";
import { mockEnrichBottle, mockRefreshPrice } from "./mock";

/**
 * Swap `mockEnrichBottle` / `mockRefreshPrice` for a real vendor client later.
 * The rest of the app only talks to this service.
 */
export const enrichmentService: EnrichmentService & {
  refreshPrice(bottle: Bottle): Promise<Bottle>;
} = {
  async enrichBottle(bottle: Bottle): Promise<WineProfile> {
    return mockEnrichBottle(bottle);
  },
  async refreshPrice(bottle: Bottle): Promise<Bottle> {
    return mockRefreshPrice(bottle);
  },
};
