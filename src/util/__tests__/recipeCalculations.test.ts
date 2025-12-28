import { describe, it, expect } from 'vitest';
import {
  scaleRecipe,
  scaleIngredient,
  calculateScaleFactor,
  formatAmount,
  formatIngredient,
} from '../recipeCalculations';
import type { Recipe, Ingredient } from '../../features/recipe/types/recipe';

describe('recipeCalculations', () => {
  describe('calculateScaleFactor', () => {
    it('should calculate scale factor correctly', () => {
      expect(calculateScaleFactor(4, 8)).toBe(2);
      expect(calculateScaleFactor(8, 4)).toBe(0.5);
      expect(calculateScaleFactor(6, 6)).toBe(1);
    });

    it('should handle decimal servings', () => {
      expect(calculateScaleFactor(3, 4.5)).toBe(1.5);
    });
  });

  describe('scaleIngredient', () => {
    it('should scale ingredient amount by factor', () => {
      const ingredient: Ingredient = {
        id: '1',
        name: 'flour',
        amount: 2,
        unit: 'cups',
      };

      const scaled = scaleIngredient(ingredient, 2);
      expect(scaled.amount).toBe(4);
      expect(scaled.name).toBe('flour');
      expect(scaled.unit).toBe('cups');
    });

    it('should return ingredient unchanged if no amount', () => {
      const ingredient: Ingredient = {
        id: '1',
        name: 'salt',
        unit: 'to taste',
      };

      const scaled = scaleIngredient(ingredient, 2);
      expect(scaled).toEqual(ingredient);
    });

    it('should round to friendly cooking numbers', () => {
      const ingredient: Ingredient = {
        id: '1',
        name: 'sugar',
        amount: 1,
        unit: 'cup',
      };

      // Scaling by 1.5 should give 1.5 cups
      const scaled = scaleIngredient(ingredient, 1.5);
      expect(scaled.amount).toBe(1.5);
    });

    it('should handle small amounts (spices)', () => {
      const ingredient: Ingredient = {
        id: '1',
        name: 'cinnamon',
        amount: 0.5,
        unit: 'tsp',
      };

      const scaled = scaleIngredient(ingredient, 1.3);
      // 0.5 * 1.3 = 0.65, should round to 0.65
      expect(scaled.amount).toBe(0.65);
    });
  });

  describe('scaleRecipe', () => {
    const mockRecipe: Recipe = {
      id: '1',
      name: 'Test Recipe',
      servings: 4,
      prepTime: 10,
      cookTime: 20,
      ingredients: [
        { id: '1', name: 'flour', amount: 2, unit: 'cups' },
        { id: '2', name: 'sugar', amount: 1, unit: 'cup' },
      ],
      instructions: [
        { id: '1', stepNumber: 1, text: 'Mix ingredients' },
      ],
      categories: ['test'],
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should scale all ingredients in recipe', () => {
      const scaled = scaleRecipe(mockRecipe, 8);

      expect(scaled.servings).toBe(8);
      expect(scaled.ingredients[0].amount).toBe(4);
      expect(scaled.ingredients[1].amount).toBe(2);
    });

    it('should keep recipe metadata unchanged', () => {
      const scaled = scaleRecipe(mockRecipe, 2);

      expect(scaled.id).toBe(mockRecipe.id);
      expect(scaled.name).toBe(mockRecipe.name);
      expect(scaled.prepTime).toBe(mockRecipe.prepTime);
      expect(scaled.cookTime).toBe(mockRecipe.cookTime);
    });

    it('should handle scaling down', () => {
      const scaled = scaleRecipe(mockRecipe, 2);

      expect(scaled.servings).toBe(2);
      expect(scaled.ingredients[0].amount).toBe(1);
      expect(scaled.ingredients[1].amount).toBe(0.5);
    });
  });

  describe('formatAmount', () => {
    it('should format whole numbers', () => {
      expect(formatAmount(1)).toBe('1');
      expect(formatAmount(5)).toBe('5');
    });

    it('should convert common fractions', () => {
      expect(formatAmount(0.25)).toBe('¼');
      expect(formatAmount(0.5)).toBe('½');
      expect(formatAmount(0.75)).toBe('¾');
      expect(formatAmount(0.33)).toBe('⅓');
      expect(formatAmount(0.67)).toBe('⅔');
    });

    it('should combine whole numbers with fractions', () => {
      expect(formatAmount(1.5)).toBe('1 ½');
      expect(formatAmount(2.25)).toBe('2 ¼');
      expect(formatAmount(3.75)).toBe('3 ¾');
    });

    it('should handle amounts close to fractions within tolerance', () => {
      expect(formatAmount(0.24)).toBe('¼'); // Within 0.05 tolerance
      expect(formatAmount(0.51)).toBe('½');
    });

    it('should return decimal for non-fraction amounts', () => {
      // 1.7 is close to 1.67 (2/3) within tolerance, so it becomes '1 ⅔'
      // Testing values that are truly far from fractions
      expect(formatAmount(1.8)).toBe('1.8');
      expect(formatAmount(2.4)).toBe('2.4');
    });
  });

  describe('formatIngredient', () => {
    it('should format complete ingredient', () => {
      const ingredient: Ingredient = {
        id: '1',
        name: 'tomatoes',
        amount: 2,
        unit: 'cups',
        preparation: 'diced',
      };

      expect(formatIngredient(ingredient)).toBe('2 cups tomatoes (diced)');
    });

    it('should handle ingredient without amount', () => {
      const ingredient: Ingredient = {
        id: '1',
        name: 'salt',
        unit: 'to taste',
      };

      expect(formatIngredient(ingredient)).toBe('to taste salt');
    });

    it('should handle ingredient without unit', () => {
      const ingredient: Ingredient = {
        id: '1',
        name: 'eggs',
        amount: 3,
      };

      expect(formatIngredient(ingredient)).toBe('3 eggs');
    });

    it('should include optional flag', () => {
      const ingredient: Ingredient = {
        id: '1',
        name: 'vanilla',
        amount: 1,
        unit: 'tsp',
        optional: true,
      };

      expect(formatIngredient(ingredient)).toBe('1 tsp vanilla (optional)');
    });

    it('should format with fractions', () => {
      const ingredient: Ingredient = {
        id: '1',
        name: 'butter',
        amount: 0.5,
        unit: 'cup',
      };

      expect(formatIngredient(ingredient)).toBe('½ cup butter');
    });

    it('should combine preparation and optional', () => {
      const ingredient: Ingredient = {
        id: '1',
        name: 'parsley',
        amount: 0.25,
        unit: 'cup',
        preparation: 'chopped',
        optional: true,
      };

      expect(formatIngredient(ingredient)).toBe('¼ cup parsley (chopped) (optional)');
    });
  });
});
