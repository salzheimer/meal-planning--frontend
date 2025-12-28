# Testing Guide

This project uses **Vitest** and **React Testing Library** for testing.

## Running Tests

```bash
# Run tests in watch mode
npm test

# Run tests with UI interface
npm run test:ui

# Run tests with coverage report
npm run test:coverage
```

## Test Structure

```
src/
├── test/
│   ├── setup.ts              # Global test setup
│   └── mocks/
│       └── recipeMocks.ts    # Shared mock data
├── util/__tests__/
│   └── recipeCalculations.test.ts
├── hooks/__tests__/
│   └── useRecipeScaling.test.tsx
└── features/
    └── recipe/
        └── components/__tests__/
            ├── RecipeCard.test.tsx
            ├── RecipeList.test.tsx
            ├── IngredientList.test.tsx
            └── RecipeDetail.test.tsx
```

## Mocking Strategies

### 1. Mocking Utility Functions

**File:** `src/features/recipe/components/__tests__/IngredientList.test.tsx`

```typescript
import * as recipeCalculations from '../../../../util/recipeCalculations';

vi.mock('../../../../util/recipeCalculations', () => ({
  formatIngredient: vi.fn((ingredient: Ingredient) => {
    return `${ingredient.amount || ''} ${ingredient.unit || ''} ${ingredient.name}`.trim();
  }),
}));

// Use in tests
const formatSpy = vi.mocked(recipeCalculations.formatIngredient);
expect(formatSpy).toHaveBeenCalledWith(ingredient);
```

### 2. Mocking Custom Hooks

**File:** `src/features/recipe/components/__tests__/RecipeDetail.test.tsx`

```typescript
import * as useRecipeScalingModule from '../../../../hooks/useRecipeScaling';

vi.mock('../../../../hooks/useRecipeScaling');

// Setup mock return value
beforeEach(() => {
  vi.mocked(useRecipeScalingModule.useRecipeScaling).mockReturnValue({
    scaledRecipe: mockRecipe,
    desiredServings: 4,
    setDesiredServings: vi.fn(),
    scaleFactor: 1,
    isScaled: false,
    reset: vi.fn(),
  });
});
```

### 3. Mocking React Components

**File:** `src/features/recipe/components/__tests__/RecipeList.test.tsx`

```typescript
// Mock child components for isolation testing
vi.mock('../RecipeCard', () => ({
  RecipeCard: ({ recipe, onClick }: any) => (
    <div data-testid={`recipe-card-${recipe.id}`} onClick={() => onClick?.(recipe)}>
      <h3>{recipe.name}</h3>
    </div>
  ),
}));
```

### 4. Partial Module Mocking

**File:** `src/hooks/__tests__/useRecipeScaling.test.tsx`

```typescript
// Mock only specific exports, keep the rest real
vi.mock('../../util/recipeCalculations', async () => {
  const actual = await vi.importActual('../../util/recipeCalculations');
  return {
    ...actual,
    scaleRecipe: vi.fn((recipe, servings) => ({
      ...recipe,
      servings,
    })),
  };
});
```

### 5. Mocking Global Functions

**File:** `src/test/setup.ts`

```typescript
// Mock window.confirm globally
global.confirm = () => true;

// Or in individual tests
global.confirm = vi.fn(() => false);
```

## Testing Patterns

### Testing Components with Props

```typescript
it('should render recipe name', () => {
  render(<RecipeCard recipe={mockRecipe} />);
  expect(screen.getByRole('heading', { name: mockRecipe.name })).toBeInTheDocument();
});
```

### Testing User Interactions

```typescript
it('should call onClick when clicked', async () => {
  const handleClick = vi.fn();
  const user = userEvent.setup();

  render(<RecipeCard recipe={mockRecipe} onClick={handleClick} />);

  await user.click(screen.getByRole('article'));

  expect(handleClick).toHaveBeenCalledWith(mockRecipe);
});
```

### Testing Conditional Rendering

```typescript
it('should display favorite badge for favorite recipes', () => {
  const favoriteRecipe = { ...mockRecipe, isFavorite: true };
  render(<RecipeCard recipe={favoriteRecipe} />);

  expect(screen.getByLabelText('Favorite')).toBeInTheDocument();
});

it('should not display favorite badge for non-favorite recipes', () => {
  render(<RecipeCard recipe={mockRecipe} />);

  expect(screen.queryByLabelText('Favorite')).not.toBeInTheDocument();
});
```

### Testing Hooks

```typescript
it('should update desired servings', () => {
  const { result } = renderHook(() => useRecipeScaling(mockRecipe));

  act(() => {
    result.current.setDesiredServings(8);
  });

  expect(result.current.desiredServings).toBe(8);
});
```

### Testing Pure Functions

```typescript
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
  });
});
```

### Testing with Mock Data

```typescript
import { mockRecipe, mockRecipes } from '../../../../test/mocks/recipeMocks';

it('should render all recipes', () => {
  render(<RecipeList recipes={mockRecipes} />);

  const recipeCards = screen.getAllByRole('article');
  expect(recipeCards).toHaveLength(mockRecipes.length);
});
```

## Common Testing Utilities

### Queries

- `getByRole` - Query by ARIA role (preferred)
- `getByText` - Query by text content
- `getByLabelText` - Query by label text
- `getByTestId` - Query by data-testid (use sparingly)

### Query Variants

- `getBy*` - Throws if not found (use for elements that should exist)
- `queryBy*` - Returns null if not found (use for elements that shouldn't exist)
- `findBy*` - Async, waits for element (use for async operations)

### User Events

```typescript
const user = userEvent.setup();

await user.click(element);
await user.type(input, 'text');
await user.clear(input);
await user.selectOptions(select, 'option');
```

## Best Practices

1. **Test behavior, not implementation** - Focus on what the user sees and does
2. **Use semantic queries** - Prefer `getByRole` over `getByTestId`
3. **Mock external dependencies** - Mock API calls, modules, hooks
4. **Test edge cases** - Empty states, error states, boundary conditions
5. **Keep tests isolated** - Each test should be independent
6. **Use descriptive test names** - "should do X when Y"
7. **Clean up after tests** - Use `beforeEach` and `afterEach`
8. **Test accessibility** - Use proper ARIA roles and labels

## Example Test Files

### Pure Function Testing
- [recipeCalculations.test.ts](src/util/__tests__/recipeCalculations.test.ts)

### Hook Testing with Mocking
- [useRecipeScaling.test.tsx](src/hooks/__tests__/useRecipeScaling.test.tsx)

### Component Testing
- [RecipeCard.test.tsx](src/features/recipe/components/__tests__/RecipeCard.test.tsx)
- [IngredientList.test.tsx](src/features/recipe/components/__tests__/IngredientList.test.tsx)

### Integration Testing
- [RecipeList.test.tsx](src/features/recipe/components/__tests__/RecipeList.test.tsx)
- [RecipeDetail.test.tsx](src/features/recipe/components/__tests__/RecipeDetail.test.tsx)

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Library Queries](https://testing-library.com/docs/queries/about)
- [User Event](https://testing-library.com/docs/user-event/intro)
