import type { Bottle, DrinkOrHold } from "../../types";

export type ServingGuidance = {
  servingTemperature: string | null;
  decantingMinutes: number | null;
};

export type PairingSuggestion = {
  foodPairings: string[];
  mealIdeas: string[];
};

export type DrinkOrHoldRecommendation = {
  drinkOrHold: DrinkOrHold | null;
  rationale: string | null;
};

export type MealBottleSuggestion = {
  bottle: Bottle;
  reason: string;
};

export type SommelierBottleOutput = ServingGuidance &
  PairingSuggestion &
  DrinkOrHoldRecommendation;
