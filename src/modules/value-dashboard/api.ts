import type { Bottle } from "../../types";
import type { ValueDashboardModel } from "./types";

/**
 * Portfolio value. Only in-cellar bottles count toward current worth.
 * Historical charts use timestamped price records.
 */
export interface ValueDashboardService {
  buildDashboard(bottles: Bottle[]): Promise<ValueDashboardModel>;
}
