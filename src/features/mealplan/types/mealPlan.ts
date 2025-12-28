export interface MealPlan {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  meals: PlannedMeal[];
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string; // user ID
}

export interface PlannedMeal {
  id: string;
  date: Date;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  recipeId: string;
  servings: number; // may differ from recipe default
  notes?: string;
}
