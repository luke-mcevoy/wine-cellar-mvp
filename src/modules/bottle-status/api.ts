import type { Bottle } from "../../types";
import type { ConsumeRequest, ConsumeResult } from "./types";

/**
 * Bottle status. in_cellar vs consumed.
 * Consumed records keep full profile history and leave active inventory.
 */
export interface BottleStatusService {
  consume(request: ConsumeRequest, bottle: Bottle): Promise<ConsumeResult>;
  restoreToCellar(bottle: Bottle): Promise<Bottle>;
}
