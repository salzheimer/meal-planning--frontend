import type { Recipe, Ingredient } from '../features/recipe/types/recipe';
/**
 * Scale a recipe's ingredients based on desired servings
 */
export function scaleRecipe(recipe: Recipe, desiredServings: number): Recipe {
  const scaleFactor = desiredServings / recipe.servings;

  return {
    ...recipe,
    servings: desiredServings,
    ingredients: recipe.ingredients.map(ingredient =>
      scaleIngredient(ingredient, scaleFactor)
    ),
  };
}

/**
 * Scale a single ingredient by a factor
 */
export function scaleIngredient(ingredient: Ingredient, scaleFactor: number): Ingredient {
  if (!ingredient.amount) {
    return ingredient;
  }

  return {
    ...ingredient,
    amount: roundToFriendlyNumber(ingredient.amount * scaleFactor),
  };
}

/**
 * Calculate the scale factor needed to go from original to desired servings
 */
export function calculateScaleFactor(originalServings: number, desiredServings: number): number {
  return desiredServings / originalServings;
}

/**
 * Round amounts to friendly cooking numbers
 * For example: 1.33 cups -> 1.33 (1 1/3), 0.66 -> 0.67 (2/3)
 */
function roundToFriendlyNumber(amount: number): number {
  // For very small amounts (spices, etc.), round to 2 decimal places
  if (amount < 1) {
    return Math.round(amount * 100) / 100;
  }

  // For whole units, round to nearest 0.25 (1/4)
  if (amount < 10) {
    return Math.round(amount * 4) / 4;
  }

  // For larger amounts, round to nearest 0.5
  if (amount < 50) {
    return Math.round(amount * 2) / 2;
  }

  // For very large amounts, round to whole numbers
  return Math.round(amount);
}

/**
 * Convert decimal amounts to fraction strings for display
 */
export function formatAmount(amount: number): string {
  const whole = Math.floor(amount);
  const decimal = amount - whole;

  // Common cooking fractions
  const fractions: Record<number, string> = {
    0.25: '¼',
    0.33: '⅓',
    0.5: '½',
    0.66: '⅔',
    0.67: '⅔',
    0.75: '¾',
  };

  // Find closest fraction
  let closestDecimal = 0;
  let minDiff = Infinity;

  for (const [key, _] of Object.entries(fractions)) {
    const diff = Math.abs(decimal - parseFloat(key));
    if (diff < minDiff && diff < 0.05) { // tolerance of 0.05
      minDiff = diff;
      closestDecimal = parseFloat(key);
    }
  }

  const fractionPart = fractions[closestDecimal] || '';

  if (whole === 0 && fractionPart) {
    return fractionPart;
  }

  if (fractionPart) {
    return `${whole} ${fractionPart}`;
  }

  // If no fraction match, return decimal
  return amount.toString();
}

/**
 * Format ingredient for display with scaled amount
 */
export function formatIngredient(ingredient: Ingredient): string {
  const parts: string[] = [];

  if (ingredient.amount) {
    parts.push(formatAmount(ingredient.amount));
  }

  if (ingredient.unit) {
    parts.push(ingredient.unit);
  }

  parts.push(ingredient.name);

  if (ingredient.preparation) {
    parts.push(`(${ingredient.preparation})`);
  }

  if (ingredient.optional) {
    parts.push('(optional)');
  }

  return parts.join(' ');
}
