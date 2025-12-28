import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecipeDetail } from '../RecipeDetail';
import { mockRecipe } from '../../../../test/mocks/recipeMocks';
import * as useRecipeScalingModule from '../../../../hooks/useRecipeScaling';

// Example of mocking a custom hook
vi.mock('../../../../hooks/useRecipeScaling');

// Mock child components to isolate testing
vi.mock('../IngredientList', () => ({
  IngredientList: ({ ingredients }: any) => (
    <div data-testid="ingredient-list">
      {ingredients.length} ingredients
    </div>
  ),
}));

vi.mock('../InstructionList', () => ({
  InstructionList: ({ instructions }: any) => (
    <div data-testid="instruction-list">
      {instructions.length} instructions
    </div>
  ),
}));

vi.mock('../NutritionPanel', () => ({
  NutritionPanel: ({ nutrition }: any) => (
    <div data-testid="nutrition-panel">
      {nutrition.calories} calories
    </div>
  ),
}));

describe('RecipeDetail', () => {
  const mockUseRecipeScaling = {
    scaledRecipe: mockRecipe,
    desiredServings: 4,
    setDesiredServings: vi.fn(),
    scaleFactor: 1,
    isScaled: false,
    reset: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRecipeScalingModule.useRecipeScaling).mockReturnValue(
      mockUseRecipeScaling
    );
  });

  describe('Rendering', () => {
    it('should render recipe name', () => {
      render(<RecipeDetail recipe={mockRecipe} />);

      expect(screen.getByRole('heading', { name: mockRecipe.name, level: 1 })).toBeInTheDocument();
    });

    it('should render recipe description', () => {
      render(<RecipeDetail recipe={mockRecipe} />);

      expect(screen.getByText(mockRecipe.description!)).toBeInTheDocument();
    });

    it('should render recipe image', () => {
      render(<RecipeDetail recipe={mockRecipe} />);

      const image = screen.getByAltText(mockRecipe.name);
      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute('src', mockRecipe.imageUrl);
    });

    it('should render cuisine badge', () => {
      render(<RecipeDetail recipe={mockRecipe} />);

      expect(screen.getByText(`🌍 ${mockRecipe.cuisine}`)).toBeInTheDocument();
    });

    it('should render difficulty badge', () => {
      const { container } = render(<RecipeDetail recipe={mockRecipe} />);

      // Use container query to find difficulty in meta-badge
      const difficultyBadge = container.querySelector(`.meta-badge.difficulty-${mockRecipe.difficulty}`);
      expect(difficultyBadge).toBeInTheDocument();
      expect(difficultyBadge).toHaveTextContent(mockRecipe.difficulty!);
    });

    it('should render author', () => {
      const recipeWithAuthor = { ...mockRecipe, author: 'Chef John' };
      render(<RecipeDetail recipe={recipeWithAuthor} />);

      expect(screen.getByText('👤 Chef John')).toBeInTheDocument();
    });

    it('should render time stats', () => {
      render(<RecipeDetail recipe={mockRecipe} />);

      expect(screen.getByText(`${mockRecipe.prepTime} min`)).toBeInTheDocument();
      expect(screen.getByText(`${mockRecipe.cookTime} min`)).toBeInTheDocument();
      expect(screen.getByText(`${mockRecipe.totalTime} min`)).toBeInTheDocument();
    });

    it('should render tags', () => {
      const { container } = render(<RecipeDetail recipe={mockRecipe} />);

      // Use container query to find tags in recipe-tags section
      const tagSection = container.querySelector('.recipe-tags');
      expect(tagSection).toBeInTheDocument();

      mockRecipe.tags.forEach(tag => {
        const tagElement = Array.from(tagSection?.querySelectorAll('.tag') || [])
          .find(el => el.textContent === tag);
        expect(tagElement).toBeTruthy();
      });
    });

    it('should render source with link', () => {
      const recipeWithSource = {
        ...mockRecipe,
        source: 'Example Recipe Site',
        sourceUrl: 'https://example.com/recipe'
      };

      render(<RecipeDetail recipe={recipeWithSource} />);

      const link = screen.getByRole('link', { name: 'Example Recipe Site' });
      expect(link).toHaveAttribute('href', 'https://example.com/recipe');
      expect(link).toHaveAttribute('target', '_blank');
    });

    it('should render source without link', () => {
      const recipeWithSource = {
        ...mockRecipe,
        source: 'Grandma\'s Recipe Book'
      };

      render(<RecipeDetail recipe={recipeWithSource} />);

      expect(screen.getByText('Grandma\'s Recipe Book')).toBeInTheDocument();
    });

    it('should render video section when videoUrl exists', () => {
      const recipeWithVideo = {
        ...mockRecipe,
        videoUrl: 'https://youtube.com/embed/abc123'
      };

      render(<RecipeDetail recipe={recipeWithVideo} />);

      const iframe = screen.getByTitle(`${mockRecipe.name} video`);
      expect(iframe).toHaveAttribute('src', recipeWithVideo.videoUrl);
    });
  });

  describe('Servings Control', () => {
    it('should display current servings in input', () => {
      render(<RecipeDetail recipe={mockRecipe} />);

      const servingsInput = screen.getByLabelText('Servings:') as HTMLInputElement;
      expect(servingsInput.value).toBe('4');
    });

    it('should call setDesiredServings when increase button clicked', async () => {
      const user = userEvent.setup();
      render(<RecipeDetail recipe={mockRecipe} />);

      const increaseButton = screen.getByLabelText('Increase servings');
      await user.click(increaseButton);

      expect(mockUseRecipeScaling.setDesiredServings).toHaveBeenCalledWith(5);
    });

    it('should call setDesiredServings when decrease button clicked', async () => {
      const user = userEvent.setup();
      render(<RecipeDetail recipe={mockRecipe} />);

      const decreaseButton = screen.getByLabelText('Decrease servings');
      await user.click(decreaseButton);

      expect(mockUseRecipeScaling.setDesiredServings).toHaveBeenCalledWith(3);
    });

    it('should not allow servings below 1', async () => {
      const user = userEvent.setup();
      vi.mocked(useRecipeScalingModule.useRecipeScaling).mockReturnValue({
        ...mockUseRecipeScaling,
        desiredServings: 1,
      });

      render(<RecipeDetail recipe={mockRecipe} />);

      const decreaseButton = screen.getByLabelText('Decrease servings');
      await user.click(decreaseButton);

      expect(mockUseRecipeScaling.setDesiredServings).toHaveBeenCalledWith(1);
    });

    it('should call setDesiredServings when input changes', async () => {
      const user = userEvent.setup();
      render(<RecipeDetail recipe={mockRecipe} />);

      const servingsInput = screen.getByLabelText('Servings:') as HTMLInputElement;

      // Select all and replace
      await user.tripleClick(servingsInput);
      await user.keyboard('8');

      // Should be called with 8
      expect(mockUseRecipeScaling.setDesiredServings).toHaveBeenLastCalledWith(8);
    });

    it('should show reset button when recipe is scaled', () => {
      vi.mocked(useRecipeScalingModule.useRecipeScaling).mockReturnValue({
        ...mockUseRecipeScaling,
        isScaled: true,
      });

      render(<RecipeDetail recipe={mockRecipe} />);

      expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument();
    });

    it('should not show reset button when recipe is not scaled', () => {
      render(<RecipeDetail recipe={mockRecipe} />);

      expect(screen.queryByRole('button', { name: 'Reset' })).not.toBeInTheDocument();
    });

    it('should call reset when reset button clicked', async () => {
      const user = userEvent.setup();
      vi.mocked(useRecipeScalingModule.useRecipeScaling).mockReturnValue({
        ...mockUseRecipeScaling,
        isScaled: true,
      });

      render(<RecipeDetail recipe={mockRecipe} />);

      const resetButton = screen.getByRole('button', { name: 'Reset' });
      await user.click(resetButton);

      expect(mockUseRecipeScaling.reset).toHaveBeenCalled();
    });
  });

  describe('Action Buttons', () => {
    it('should render favorite button when onToggleFavorite provided', () => {
      const handleToggleFavorite = vi.fn();

      render(<RecipeDetail recipe={mockRecipe} onToggleFavorite={handleToggleFavorite} />);

      expect(screen.getByRole('button', { name: /favorite/i })).toBeInTheDocument();
    });

    it('should show correct favorite button text for unfavorited recipe', () => {
      const handleToggleFavorite = vi.fn();

      render(<RecipeDetail recipe={mockRecipe} onToggleFavorite={handleToggleFavorite} />);

      expect(screen.getByRole('button', { name: '♡ Favorite' })).toBeInTheDocument();
    });

    it('should show correct favorite button text for favorited recipe', () => {
      const handleToggleFavorite = vi.fn();
      const favoriteRecipe = { ...mockRecipe, isFavorite: true };

      render(<RecipeDetail recipe={favoriteRecipe} onToggleFavorite={handleToggleFavorite} />);

      expect(screen.getByRole('button', { name: '♥ Favorited' })).toBeInTheDocument();
    });

    it('should call onToggleFavorite when favorite button clicked', async () => {
      const handleToggleFavorite = vi.fn();
      const user = userEvent.setup();

      render(<RecipeDetail recipe={mockRecipe} onToggleFavorite={handleToggleFavorite} />);

      await user.click(screen.getByRole('button', { name: /favorite/i }));

      expect(handleToggleFavorite).toHaveBeenCalledWith(mockRecipe);
    });

    it('should render edit button when onEdit provided', () => {
      const handleEdit = vi.fn();

      render(<RecipeDetail recipe={mockRecipe} onEdit={handleEdit} />);

      expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    });

    it('should call onEdit when edit button clicked', async () => {
      const handleEdit = vi.fn();
      const user = userEvent.setup();

      render(<RecipeDetail recipe={mockRecipe} onEdit={handleEdit} />);

      await user.click(screen.getByRole('button', { name: 'Edit' }));

      expect(handleEdit).toHaveBeenCalledWith(mockRecipe);
    });

    it('should render delete button when onDelete provided', () => {
      const handleDelete = vi.fn();

      render(<RecipeDetail recipe={mockRecipe} onDelete={handleDelete} />);

      expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    });

    it('should call onDelete when delete button clicked and confirmed', async () => {
      const handleDelete = vi.fn();
      const user = userEvent.setup();

      // Mock window.confirm to return true
      window.confirm = vi.fn(() => true);

      render(<RecipeDetail recipe={mockRecipe} onDelete={handleDelete} />);

      await user.click(screen.getByRole('button', { name: 'Delete' }));

      expect(window.confirm).toHaveBeenCalledWith(`Delete "${mockRecipe.name}"?`);
      expect(handleDelete).toHaveBeenCalledWith(mockRecipe);
    });

    it('should not call onDelete when delete is cancelled', async () => {
      const handleDelete = vi.fn();
      const user = userEvent.setup();

      // Mock window.confirm to return false
      window.confirm = vi.fn(() => false);

      render(<RecipeDetail recipe={mockRecipe} onDelete={handleDelete} />);

      await user.click(screen.getByRole('button', { name: 'Delete' }));

      expect(handleDelete).not.toHaveBeenCalled();
    });

    it('should not render action buttons when callbacks not provided', () => {
      render(<RecipeDetail recipe={mockRecipe} />);

      expect(screen.queryByRole('button', { name: /favorite/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    });
  });

  describe('Child Components', () => {
    it('should pass scaled ingredients to IngredientList', () => {
      render(<RecipeDetail recipe={mockRecipe} />);

      const ingredientList = screen.getByTestId('ingredient-list');
      expect(ingredientList).toHaveTextContent(`${mockRecipe.ingredients.length} ingredients`);
    });

    it('should pass scaled instructions to InstructionList', () => {
      render(<RecipeDetail recipe={mockRecipe} />);

      const instructionList = screen.getByTestId('instruction-list');
      expect(instructionList).toHaveTextContent(`${mockRecipe.instructions.length} instructions`);
    });

    it('should pass nutrition to NutritionPanel when available', () => {
      render(<RecipeDetail recipe={mockRecipe} />);

      const nutritionPanel = screen.getByTestId('nutrition-panel');
      expect(nutritionPanel).toHaveTextContent(`${mockRecipe.nutrition?.calories} calories`);
    });

    it('should not render NutritionPanel when nutrition not available', () => {
      const recipeWithoutNutrition = { ...mockRecipe };
      delete recipeWithoutNutrition.nutrition;

      render(<RecipeDetail recipe={recipeWithoutNutrition} />);

      expect(screen.queryByTestId('nutrition-panel')).not.toBeInTheDocument();
    });
  });

  describe('Hook Integration', () => {
    it('should call useRecipeScaling with recipe', () => {
      render(<RecipeDetail recipe={mockRecipe} />);

      expect(useRecipeScalingModule.useRecipeScaling).toHaveBeenCalledWith(mockRecipe);
    });

    it('should use scaledRecipe from hook', () => {
      const scaledRecipe = {
        ...mockRecipe,
        servings: 8,
        ingredients: [...mockRecipe.ingredients],
      };

      vi.mocked(useRecipeScalingModule.useRecipeScaling).mockReturnValue({
        ...mockUseRecipeScaling,
        scaledRecipe,
        desiredServings: 8,
        isScaled: true,
      });

      render(<RecipeDetail recipe={mockRecipe} />);

      const servingsInput = screen.getByLabelText('Servings:') as HTMLInputElement;
      expect(servingsInput.value).toBe('8');
    });
  });
});
