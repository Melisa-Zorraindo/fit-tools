import { CARBS_CALORIES, FAT_CALORIES, PROTEIN_CALORIES } from "./constants.js"
import type { Macros } from "./types.js"

/**
 * Calculates daily macronutrient requirements based on TDEE
 * @param {number} tdee - Total Daily Energy Expenditure in calories (integer)
 * @param {number} [carbs] - Optional percentage of calories from carbohydrates (0-100) (integer or floating-point)
 * @param {number} [fat] - Optional percentage of calories from fat (0-100) (integer or floating-point)
 * @param {number} [protein] - Optional percentage of calories from protein (0-100) (integer or floating-point). If weight is not provided, this field is mandatory.
 * @param {number} [weight] - Optional body weight in kg (integer or floating-point). If protein is not provided, this field is mandatory.
 * @returns {Macros} Object containing daily grams of carbs, fat and protein
 */
export const calculateMacros = (
  tdee: number, carbs?: number, fat?: number, protein?: number, weight?: number
): Macros => {
  let c = carbs, f = fat, p = protein; // percentages of tdee

  const proteinFromWeight = p == null && weight != null;
  if (proteinFromWeight) {
    p = (weight! * 2 * PROTEIN_CALORIES / tdee) * 100; // 2 g/kg, as a percentage
  }

  if (c == null && f == null && p == null) {
    c = 40;
    f = 30;
    p = 30;
  } else if (c == null && f == null) {          // only protein passed
    c = (100 - p!) / 2;
    f = (100 - p!) / 2;
  } else if (f == null && p == null) {          // only carbs passed
    f = (100 - c!) * 0.6;
    p = (100 - c!) * 0.4;                       // more fat than protein
  } else if (c == null && p == null) {          // only fat passed
    c = (100 - f!) * 0.6;
    p = (100 - f!) * 0.4;                       // more carbs than protein
  } else if (c == null) {
    c = 100 - f! - p!;
  } else if (f == null) {
    f = 100 - c - p!;
  } else if (p == null) {
    p = 100 - c - f;
  } else if (proteinFromWeight && c + f > 0) {  // carbs + fat + weight: protein is fixed,
    const scale = (100 - p) / (c + f);          // so carbs and fat share what is left
    c *= scale;
    f *= scale;
  }

  const toGrams = (pct: number, kcalPerGram: number) =>
    Math.floor((tdee * pct / 100) / kcalPerGram);

  return {
    carbs: toGrams(c!, CARBS_CALORIES),
    fat: toGrams(f!, FAT_CALORIES),
    protein: proteinFromWeight
      ? Math.floor(weight! * 2)                 // avoids the percent round-trip
      : toGrams(p!, PROTEIN_CALORIES),
  };
};
