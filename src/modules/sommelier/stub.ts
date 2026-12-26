import type { SommelierService } from "./api";

export const sommelierStub: SommelierService = {
  async adviseBottle() {
    return {
      servingTemperature: null,
      decantingMinutes: null,
      foodPairings: [],
      mealIdeas: [],
      drinkOrHold: null,
      rationale: null,
    };
  },
  async pairingsForBottle() {
    return { foodPairings: [], mealIdeas: [] };
  },
  async bottlesForMeal() {
    return [];
  },
};
