import {
  deriveWindowStatus,
  type Bottle,
  type DrinkOrHold,
} from "../../types";
import { currentYear } from "../../data/ids";
import type { PairingSuggestion, SommelierBottleOutput } from "./types";

function styleKey(bottle: Bottle): string {
  return `${bottle.wineProfile.style ?? ""} ${bottle.region} ${bottle.wineProfile.wineMix ?? ""}`.toLowerCase();
}

export function servingFor(bottle: Bottle): { servingTemperature: string; decantingMinutes: number } {
  const key = styleKey(bottle);
  if (key.includes("sparkling") || key.includes("champagne")) {
    return { servingTemperature: "8–10°C", decantingMinutes: 0 };
  }
  if (key.includes("white") || key.includes("riesling")) {
    return { servingTemperature: "8–12°C", decantingMinutes: 0 };
  }
  if (key.includes("pinot") || key.includes("burgundy")) {
    return { servingTemperature: "14–16°C", decantingMinutes: 30 };
  }
  if (key.includes("nebbiolo") || key.includes("barolo") || key.includes("cabernet")) {
    return { servingTemperature: "16–18°C", decantingMinutes: 60 };
  }
  return { servingTemperature: "15–17°C", decantingMinutes: 20 };
}

export function pairingsFor(bottle: Bottle): PairingSuggestion {
  const key = styleKey(bottle);
  if (key.includes("sparkling") || key.includes("champagne")) {
    return {
      foodPairings: ["Oysters", "Fried chicken", "Soft cheese"],
      mealIdeas: ["Oysters with lemon", "Buttermilk fried chicken"],
    };
  }
  if (key.includes("pinot") || key.includes("burgundy")) {
    return {
      foodPairings: ["Roast chicken", "Duck", "Mushroom tart"],
      mealIdeas: ["Herb roast chicken", "Mushroom and thyme tart"],
    };
  }
  if (key.includes("nebbiolo") || key.includes("barolo")) {
    return {
      foodPairings: ["Braised beef", "Aged cheese", "Mushroom risotto"],
      mealIdeas: ["Short rib ragu", "Porcini risotto"],
    };
  }
  if (key.includes("tempranillo") || key.includes("rioja")) {
    return {
      foodPairings: ["Lamb", "Chorizo", "Manchego"],
      mealIdeas: ["Garlic roast lamb", "Chorizo and potato tortilla"],
    };
  }
  return {
    foodPairings: ["Roast vegetables", "Hard cheese", "Grilled meats"],
    mealIdeas: ["Sheet-pan chicken and vegetables", "Cheese board with bread"],
  };
}

export function drinkOrHoldFor(bottle: Bottle): {
  drinkOrHold: DrinkOrHold | null;
  rationale: string | null;
} {
  const status = deriveWindowStatus(bottle.drinkFromYear, bottle.drinkToYear, currentYear());
  if (status === "unknown" || bottle.drinkFromYear == null || bottle.drinkToYear == null) {
    return { drinkOrHold: null, rationale: null };
  }

  const age =
    bottle.vintage === "NV" ? "a non-vintage wine" : `${currentYear() - bottle.vintage} years old`;

  if (status === "hold") {
    return {
      drinkOrHold: "hold",
      rationale: `${bottle.vintage} ${bottle.region} is ${age} and still before its ${bottle.drinkFromYear}–${bottle.drinkToYear} drinking window.`,
    };
  }

  if (status === "past_peak") {
    return {
      drinkOrHold: "drink_now",
      rationale: `${bottle.vintage} ${bottle.region} is ${age} and past its ${bottle.drinkFromYear}–${bottle.drinkToYear} drinking window.`,
    };
  }

  return {
    drinkOrHold: "drink_now",
    rationale: `${bottle.vintage} ${bottle.region} is ${age} and inside its ${bottle.drinkFromYear}–${bottle.drinkToYear} drinking window.`,
  };
}

export function adviseFromProfile(bottle: Bottle): SommelierBottleOutput {
  const serving = servingFor(bottle);
  const pairings = pairingsFor(bottle);
  const recommendation = drinkOrHoldFor(bottle);
  return {
    ...serving,
    ...pairings,
    drinkOrHold: recommendation.drinkOrHold,
    rationale: recommendation.rationale,
  };
}
