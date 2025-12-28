import type { Recipe, Ingredient, Instruction, NutritionInfo } from '../../features/recipe/types/recipe';

export const mockIngredients: Ingredient[] = [
  {
    id: 'ing-1',
    name: 'flour',
    amount: 2,
    unit: 'cups',
    category: 'baking',
  },
  {
    id: 'ing-2',
    name: 'sugar',
    amount: 1,
    unit: 'cup',
    category: 'baking',
  },
  {
    id: 'ing-3',
    name: 'eggs',
    amount: 3,
    unit: 'large',
    category: 'dairy',
    preparation: 'beaten',
  },
  {
    id: 'ing-4',
    name: 'vanilla extract',
    amount: 1,
    unit: 'tsp',
    category: 'spices',
    optional: true,
  },
];

export const mockInstructions: Instruction[] = [
  {
    id: 'inst-1',
    stepNumber: 1,
    text: 'Preheat the oven to 350°F',
    duration: 5,
    temperature: { value: 350, unit: 'F' },
  },
  {
    id: 'inst-2',
    stepNumber: 2,
    text: 'Mix flour and sugar in a large bowl',
    duration: 2,
  },
  {
    id: 'inst-3',
    stepNumber: 3,
    text: 'Add beaten eggs and vanilla extract',
    duration: 3,
  },
];

export const mockNutrition: NutritionInfo = {
  servingSize: '1 slice',
  calories: 250,
  protein: 5,
  carbohydrates: 35,
  fat: 10,
  fiber: 2,
  sugar: 15,
  sodium: 200,
};

export const mockRecipe: Recipe = {
  id: 'recipe-1',
  name: 'Chocolate Chip Cookies',
  slug: 'chocolate-chip-cookies',
  description: 'Delicious homemade chocolate chip cookies',
  servings: 24,
  prepTime: 15,
  cookTime: 12,
  totalTime: 27,
  ingredients: mockIngredients,
  instructions: mockInstructions,
  categories: ['dessert', 'baking'],
  tags: ['easy', 'quick', 'family-friendly'],
  cuisine: 'American',
  difficulty: 'easy',
  nutrition: mockNutrition,
  imageUrl: 'https://example.com/cookies.jpg',
  rating: 4.5,
  ratingCount: 128,
  isFavorite: false,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

export const mockRecipeWithoutOptionals: Recipe = {
  id: 'recipe-2',
  name: 'Simple Pasta',
  servings: 4,
  prepTime: 5,
  cookTime: 10,
  ingredients: [
    {
      id: 'ing-5',
      name: 'pasta',
      amount: 1,
      unit: 'lb',
    },
  ],
  instructions: [
    {
      id: 'inst-4',
      stepNumber: 1,
      text: 'Boil water and cook pasta',
    },
  ],
  categories: ['dinner'],
  tags: [],
  createdAt: new Date('2024-01-02'),
  updatedAt: new Date('2024-01-02'),
};

export const mockRecipes: Recipe[] = [mockRecipe, mockRecipeWithoutOptionals];
