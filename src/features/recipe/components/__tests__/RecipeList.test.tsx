import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecipeList } from '../RecipeList';
import { mockRecipes } from '../../../../test/mocks/recipeMocks';

// Example: Partial mocking - mock RecipeCard component
vi.mock('../RecipeCard', () => ({
  RecipeCard: ({ recipe, onClick }: any) => (
    <div
      data-testid={`recipe-card-${recipe.id}`}
      onClick={() => onClick?.(recipe)}
      role="article"
    >
      <h3>{recipe.name}</h3>
    </div>
  ),
}));

describe('RecipeList', () => {
  describe('Empty State', () => {
    it('should display default empty message when no recipes', () => {
      render(<RecipeList recipes={[]} />);

      expect(screen.getByText('No recipes found')).toBeInTheDocument();
    });

    it('should display custom empty message', () => {
      const customMessage = 'Start by adding your first recipe!';
      render(<RecipeList recipes={[]} emptyMessage={customMessage} />);

      expect(screen.getByText(customMessage)).toBeInTheDocument();
    });

    it('should not render recipe cards when empty', () => {
      render(<RecipeList recipes={[]} />);

      expect(screen.queryByRole('article')).not.toBeInTheDocument();
    });
  });

  describe('Recipe Rendering', () => {
    it('should render all recipes', () => {
      render(<RecipeList recipes={mockRecipes} />);

      const recipeCards = screen.getAllByRole('article');
      expect(recipeCards).toHaveLength(mockRecipes.length);
    });

    it('should render RecipeCard for each recipe', () => {
      render(<RecipeList recipes={mockRecipes} />);

      mockRecipes.forEach(recipe => {
        expect(screen.getByTestId(`recipe-card-${recipe.id}`)).toBeInTheDocument();
      });
    });

    it('should display recipe names', () => {
      render(<RecipeList recipes={mockRecipes} />);

      mockRecipes.forEach(recipe => {
        expect(screen.getByText(recipe.name)).toBeInTheDocument();
      });
    });

    it('should render recipes with unique keys', () => {
      const { container } = render(<RecipeList recipes={mockRecipes} />);

      const cards = container.querySelectorAll('[data-testid^="recipe-card-"]');
      const ids = Array.from(cards).map(card =>
        card.getAttribute('data-testid')?.replace('recipe-card-', '')
      );

      // All IDs should be unique
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  describe('Click Handling', () => {
    it('should call onRecipeClick when recipe is clicked', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();

      render(<RecipeList recipes={mockRecipes} onRecipeClick={handleClick} />);

      const firstRecipeCard = screen.getByTestId(`recipe-card-${mockRecipes[0].id}`);
      await user.click(firstRecipeCard);

      expect(handleClick).toHaveBeenCalledTimes(1);
      expect(handleClick).toHaveBeenCalledWith(mockRecipes[0]);
    });

    it('should pass onClick to RecipeCard components', () => {
      const handleClick = vi.fn();

      render(<RecipeList recipes={mockRecipes} onRecipeClick={handleClick} />);

      // If onRecipeClick is passed, all cards should be clickable
      const cards = screen.getAllByRole('article');
      expect(cards.length).toBe(mockRecipes.length);
    });

    it('should work without onRecipeClick callback', () => {
      // Should not throw when callback is not provided
      expect(() => {
        render(<RecipeList recipes={mockRecipes} />);
      }).not.toThrow();
    });

    it('should handle clicking different recipes', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();

      render(<RecipeList recipes={mockRecipes} onRecipeClick={handleClick} />);

      // Click first recipe
      await user.click(screen.getByTestId(`recipe-card-${mockRecipes[0].id}`));
      expect(handleClick).toHaveBeenLastCalledWith(mockRecipes[0]);

      // Click second recipe
      await user.click(screen.getByTestId(`recipe-card-${mockRecipes[1].id}`));
      expect(handleClick).toHaveBeenLastCalledWith(mockRecipes[1]);

      expect(handleClick).toHaveBeenCalledTimes(2);
    });
  });

  describe('Integration', () => {
    it('should properly integrate with RecipeCard', () => {
      render(<RecipeList recipes={mockRecipes} />);

      // Verify that RecipeCard is receiving correct props
      mockRecipes.forEach(recipe => {
        const card = screen.getByTestId(`recipe-card-${recipe.id}`);
        // The mocked RecipeCard displays the recipe name
        expect(within(card).getByText(recipe.name)).toBeInTheDocument();
      });
    });

    it('should handle large lists efficiently', () => {
      const manyRecipes = Array.from({ length: 100 }, (_, i) => ({
        ...mockRecipes[0],
        id: `recipe-${i}`,
        name: `Recipe ${i}`,
      }));

      render(<RecipeList recipes={manyRecipes} />);

      expect(screen.getAllByRole('article')).toHaveLength(100);
    });
  });

  describe('Edge Cases', () => {
    it('should handle single recipe', () => {
      render(<RecipeList recipes={[mockRecipes[0]]} />);

      expect(screen.getAllByRole('article')).toHaveLength(1);
      expect(screen.getByText(mockRecipes[0].name)).toBeInTheDocument();
    });

    it('should re-render when recipes change', () => {
      const { rerender } = render(<RecipeList recipes={[mockRecipes[0]]} />);

      expect(screen.getAllByRole('article')).toHaveLength(1);

      rerender(<RecipeList recipes={mockRecipes} />);

      expect(screen.getAllByRole('article')).toHaveLength(mockRecipes.length);
    });

    it('should transition from empty to populated', () => {
      const { rerender } = render(<RecipeList recipes={[]} />);

      expect(screen.getByText('No recipes found')).toBeInTheDocument();

      rerender(<RecipeList recipes={mockRecipes} />);

      expect(screen.queryByText('No recipes found')).not.toBeInTheDocument();
      expect(screen.getAllByRole('article')).toHaveLength(mockRecipes.length);
    });

    it('should transition from populated to empty', () => {
      const { rerender } = render(<RecipeList recipes={mockRecipes} />);

      expect(screen.getAllByRole('article')).toHaveLength(mockRecipes.length);

      rerender(<RecipeList recipes={[]} />);

      expect(screen.queryByRole('article')).not.toBeInTheDocument();
      expect(screen.getByText('No recipes found')).toBeInTheDocument();
    });
  });
});
