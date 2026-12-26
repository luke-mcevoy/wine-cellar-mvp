import type { Bottle, BottleDraft } from "../../types";
import type { InventoryFilter, InventoryListItem } from "./types";

/**
 * Cellar inventory. Active list shows only in-cellar bottles.
 * Persistence is not wired yet.
 */
export interface InventoryRepository {
  listInCellar(filter?: InventoryFilter): Promise<InventoryListItem[]>;
  listConsumed(): Promise<Bottle[]>;
  getById(id: string): Promise<Bottle | null>;
  saveDraft(draft: BottleDraft): Promise<Bottle>;
  updateBottle(bottle: Bottle): Promise<Bottle>;
}
