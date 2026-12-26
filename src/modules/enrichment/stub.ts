import type { EnrichmentService } from "./api";

export const enrichmentStub: EnrichmentService = {
  async enrichBottle(bottle) {
    return bottle.wineProfile;
  },
};
