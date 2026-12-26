import { deriveWindowStatus, isInInventory } from "../../types";
import { currentYear } from "../../data/ids";
import type { SommelierService } from "./api";
import { adviseFromProfile, pairingsFor } from "./rules";

export const sommelierService: SommelierService = {
  async adviseBottle(bottle) {
    return adviseFromProfile(bottle);
  },
  async pairingsForBottle(bottle) {
    return pairingsFor(bottle);
  },
  async bottlesForMeal(meal, cellar) {
    const needle = meal.trim().toLowerCase();
    const available = cellar.filter(isInInventory);
    if (!needle) return [];

    const scored = available
      .map((bottle) => {
        const advice = adviseFromProfile(bottle);
        const haystack = [...advice.foodPairings, ...advice.mealIdeas, bottle.region, bottle.wineProfile.wineMix ?? ""]
          .join(" ")
          .toLowerCase();
        const match = haystack.includes(needle) || needle.split(" ").some((word) => word.length > 3 && haystack.includes(word));
        const windowStatus = deriveWindowStatus(bottle.drinkFromYear, bottle.drinkToYear, currentYear());
        const readyBoost = windowStatus === "ready" ? 4 : windowStatus === "hold" ? 1 : 0;
        return {
          bottle,
          reason: match
            ? `${bottle.producer} ${bottle.vintage} pairs with ${meal}. ${advice.rationale ?? ""}`.trim()
            : `${bottle.producer} ${bottle.vintage} is the closest cellar option for ${meal}.`,
          score: (match ? 3 : 0) + readyBoost,
        };
      })
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 3).map(({ bottle, reason }) => ({ bottle, reason }));
  },
};
