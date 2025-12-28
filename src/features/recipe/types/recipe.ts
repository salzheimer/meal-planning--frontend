export interface Recipe {
  // Identification
  id: string;
  name: string;
  slug?: string; // URL-friendly version

  // Content
  description?: string;
  servings: number;
  prepTime: number; // in minutes
  cookTime: number; // in minutes
  totalTime?: number; // computed: prepTime + cookTime

  // Ingredients
  ingredients: Ingredient[];

  // Instructions
  instructions: Instruction[];

  // Categorization
  categories: string[]; // e.g., ["dinner", "italian"]
  tags: string[]; // e.g., ["quick", "vegetarian", "gluten-free"]
  cuisine?: string; // e.g., "Italian", "Mexican"
  difficulty?: 'easy' | 'medium' | 'hard';

  // Nutrition (optional but useful)
  nutrition?: NutritionInfo;

  // Media
  imageUrl?: string;
  images?: string[]; // multiple images
  videoUrl?: string;

  // Source & Attribution
  source?: string; // Where the recipe came from
  sourceUrl?: string;
  author?: string;

  // User interaction
  rating?: number; // average rating
  ratingCount?: number;
  isFavorite?: boolean;

  // Metadata
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string; // user ID
}

export interface Ingredient {
  id: string;
  name: string;
  amount?: number;
  unit?: string; // "cup", "tbsp", "g", etc.
  preparation?: string; // "diced", "chopped", etc.
  category?: string; // "produce", "dairy", "meat", etc.
  optional?: boolean;
  substitutes?: string[]; // alternative ingredients
}

export interface Instruction {
  id: string;
  stepNumber: number;
  text: string;
  duration?: number; // optional time for this step in minutes
  imageUrl?: string; // optional image for this step
  temperature?: {
    value: number;
    unit: 'F' | 'C';
  };
}

export interface NutritionInfo {
  servingSize?: string;
  calories?: number;
  protein?: number; // grams
  carbohydrates?: number; // grams
  fat?: number; // grams
  fiber?: number; // grams
  sugar?: number; // grams
  sodium?: number; // mg
}
