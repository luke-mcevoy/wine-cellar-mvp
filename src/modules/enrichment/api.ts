import type { Bottle, WineProfile } from "../../types";

/**
 * External enrichment after capture: vintage quality, critic rating,
 * drinking window, and fallback mix / style / price.
 */
export interface EnrichmentService {
  enrichBottle(bottle: Bottle): Promise<WineProfile>;
}
