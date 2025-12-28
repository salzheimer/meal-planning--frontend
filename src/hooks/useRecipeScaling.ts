import { useState, useMemo } from 'react';
import type { Recipe } from '../features/recipe/types/recipe';
import { scaleRecipe } from '../util/recipeCalculations';
/**
 * Hook to manage recipe scaling based on servings
 */
export function useRecipeScaling(originalRecipe: Recipe) {
  const [desiredServings, setDesiredServings] = useState(originalRecipe.servings);

  const scaledRecipe = useMemo(() => {
    if (desiredServings === originalRecipe.servings) {
      return originalRecipe;
    }
    return scaleRecipe(originalRecipe, desiredServings);
  }, [originalRecipe, desiredServings]);

  const scaleFactor = desiredServings / originalRecipe.servings;

  const reset = () => {
    setDesiredServings(originalRecipe.servings);
  };

  return {
    scaledRecipe,
    desiredServings,
    setDesiredServings,
    scaleFactor,
    isScaled: desiredServings !== originalRecipe.servings,
    reset,
  };
}