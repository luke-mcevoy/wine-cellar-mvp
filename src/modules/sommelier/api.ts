import type { Bottle } from "../../types";
import type {
  MealBottleSuggestion,
  PairingSuggestion,
  SommelierBottleOutput,
} from "./types";

/**
 * Sommelier layer. Temperature, decanting, pairings, and drink-or-hold
 * are generated here, not read from the label.
 */
export interface SommelierService {
  adviseBottle(bottle: Bottle): Promise<SommelierBottleOutput>;
  pairingsForBottle(bottle: Bottle): Promise<PairingSuggestion>;
  bottlesForMeal(meal: string, cellar: Bottle[]): Promise<MealBottleSuggestion[]>;
}
