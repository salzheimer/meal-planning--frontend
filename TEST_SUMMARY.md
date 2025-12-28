# Test Summary

## Overview

Comprehensive testing setup has been added to the Menu Planning App with **109 passing tests** across 6 test files.

## Test Coverage

### ✅ Utility Functions (20 tests)
**File:** [src/util/__tests__/recipeCalculations.test.ts](src/util/__tests__/recipeCalculations.test.ts)

- `calculateScaleFactor` - scaling calculations
- `scaleIngredient` - ingredient scaling with friendly numbers
- `scaleRecipe` - complete recipe scaling
- `formatAmount` - fraction formatting (¼, ½, ¾, ⅓, ⅔)
- `formatIngredient` - ingredient display formatting

### ✅ Custom Hooks (7 tests)
**File:** [src/hooks/__tests__/useRecipeScaling.test.tsx](src/hooks/__tests__/useRecipeScaling.test.tsx)

- Hook initialization and state management
- Servings updates and scaling
- Mock integration with `scaleRecipe` utility
- Recipe changes and re-rendering

**Mocking Strategy:** Partial module mocking with `vi.mock` and `vi.importActual`

### ✅ RecipeCard Component (17 tests)
**File:** [src/features/recipe/components/__tests__/RecipeCard.test.tsx](src/features/recipe/components/__tests__/RecipeCard.test.tsx)

- Recipe display (name, description, image, metadata)
- Conditional rendering (difficulty, rating, favorite badge)
- Tag display with truncation
- Click interactions
- Cursor styling

### ✅ IngredientList Component (13 tests)
**File:** [src/features/recipe/components/__tests__/IngredientList.test.tsx](src/features/recipe/components/__tests__/IngredientList.test.tsx)

- Ingredient rendering and grouping by category
- Checkbox functionality for tracking
- Optional ingredient handling
- Substitutes display
- Mock integration with `formatIngredient` utility

**Mocking Strategy:** Module mocking of utility functions

### ✅ RecipeList Component (17 tests)
**File:** [src/features/recipe/components/__tests__/RecipeList.test.tsx](src/features/recipe/components/__tests__/RecipeList.test.tsx)

- Empty state handling
- Recipe rendering and unique keys
- Click handling and event propagation
- Integration with RecipeCard
- Large list performance (100 items)

**Mocking Strategy:** Component mocking for isolation testing

### ✅ RecipeDetail Component (35 tests)
**File:** [src/features/recipe/components/__tests__/RecipeDetail.test.tsx](src/features/recipe/components/__tests__/RecipeDetail.test.tsx)

Comprehensive testing covering:
- **Rendering:** Recipe metadata, images, stats, tags
- **Servings Control:** Increase/decrease buttons, input changes, reset
- **Action Buttons:** Favorite, edit, delete with confirmation
- **Child Components:** Integration with IngredientList, InstructionList, NutritionPanel
- **Hook Integration:** Proper usage of `useRecipeScaling` hook

**Mocking Strategy:**
- Custom hook mocking with `vi.mock`
- Child component mocking for isolation
- Window.confirm mocking for delete confirmation

## Running Tests

```bash
# Watch mode (runs on file changes)
npm test

# UI mode (interactive dashboard)
npm run test:ui

# Coverage report
npm run test:coverage
```

## Key Mocking Techniques Demonstrated

### 1. Module Mocking
```typescript
vi.mock('../../../../util/recipeCalculations', () => ({
  formatIngredient: vi.fn((ingredient) => `${ingredient.amount} ${ingredient.name}`)
}));
```

### 2. Partial Module Mocking
```typescript
vi.mock('../../util/recipeCalculations', async () => {
  const actual = await vi.importActual('../../util/recipeCalculations');
  return {
    ...actual,
    scaleRecipe: vi.fn()
  };
});
```

### 3. Hook Mocking
```typescript
vi.mock('../../../../hooks/useRecipeScaling');

beforeEach(() => {
  vi.mocked(useRecipeScaling).mockReturnValue({
    scaledRecipe: mockRecipe,
    desiredServings: 4,
    setDesiredServings: vi.fn(),
    // ... other hook values
  });
});
```

### 4. Component Mocking
```typescript
vi.mock('../RecipeCard', () => ({
  RecipeCard: ({ recipe, onClick }) => (
    <div data-testid={`recipe-card-${recipe.id}`} onClick={() => onClick?.(recipe)}>
      {recipe.name}
    </div>
  )
}));
```

### 5. Global Function Mocking
```typescript
window.confirm = vi.fn(() => true);
```

## Test Data

Shared mock data located in [src/test/mocks/recipeMocks.ts](src/test/mocks/recipeMocks.ts):
- `mockRecipe` - Full recipe with all optional fields
- `mockRecipeWithoutOptionals` - Minimal recipe
- `mockIngredients` - Sample ingredient list
- `mockInstructions` - Sample instruction list
- `mockNutrition` - Nutrition information

## Configuration Files

- [vitest.config.ts](vitest.config.ts) - Vitest configuration
- [src/test/setup.ts](src/test/setup.ts) - Global test setup with cleanup

## Documentation

See [TESTING.md](TESTING.md) for detailed testing guide including:
- Best practices
- Query strategies
- User interaction patterns
- Mocking examples
- Resources and links
