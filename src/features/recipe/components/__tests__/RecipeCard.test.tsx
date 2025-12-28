import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecipeCard } from '../RecipeCard';
import { mockRecipe, mockRecipeWithoutOptionals } from '../../../../test/mocks/recipeMocks';

describe('RecipeCard', () => {
  it('should render recipe name', () => {
    render(<RecipeCard recipe={mockRecipe} />);

    expect(screen.getByRole('heading', { name: mockRecipe.name })).toBeInTheDocument();
  });

  it('should render recipe description when provided', () => {
    render(<RecipeCard recipe={mockRecipe} />);

    expect(screen.getByText(mockRecipe.description!)).toBeInTheDocument();
  });

  it('should not render description when not provided', () => {
    render(<RecipeCard recipe={mockRecipeWithoutOptionals} />);

    expect(screen.queryByText(/description/i)).not.toBeInTheDocument();
  });

  it('should display recipe image when imageUrl is provided', () => {
    render(<RecipeCard recipe={mockRecipe} />);

    const image = screen.getByAltText(mockRecipe.name);
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', mockRecipe.imageUrl);
  });

  it('should display favorite badge for favorite recipes', () => {
    const favoriteRecipe = { ...mockRecipe, isFavorite: true };
    render(<RecipeCard recipe={favoriteRecipe} />);

    expect(screen.getByLabelText('Favorite')).toBeInTheDocument();
  });

  it('should not display favorite badge for non-favorite recipes', () => {
    render(<RecipeCard recipe={mockRecipe} />);

    expect(screen.queryByLabelText('Favorite')).not.toBeInTheDocument();
  });

  it('should display difficulty when provided', () => {
    render(<RecipeCard recipe={mockRecipe} />);

    // Use more specific selector since 'easy' appears both as difficulty and tag
    const difficultySpan = screen.getByText(mockRecipe.difficulty!, { selector: '.meta-item.difficulty' });
    expect(difficultySpan).toBeInTheDocument();
  });

  it('should display total time', () => {
    render(<RecipeCard recipe={mockRecipe} />);

    expect(screen.getByText(`⏱ ${mockRecipe.totalTime} min`)).toBeInTheDocument();
  });

  it('should calculate total time from prep and cook when totalTime not provided', () => {
    const recipeWithoutTotal = { ...mockRecipe };
    delete recipeWithoutTotal.totalTime;

    render(<RecipeCard recipe={recipeWithoutTotal} />);

    const expectedTotal = mockRecipe.prepTime + mockRecipe.cookTime;
    expect(screen.getByText(`⏱ ${expectedTotal} min`)).toBeInTheDocument();
  });

  it('should display servings', () => {
    render(<RecipeCard recipe={mockRecipe} />);

    expect(screen.getByText(`🍽 ${mockRecipe.servings} servings`)).toBeInTheDocument();
  });

  it('should display rating when provided', () => {
    render(<RecipeCard recipe={mockRecipe} />);

    const ratingText = `⭐ ${mockRecipe.rating?.toFixed(1)} (${mockRecipe.ratingCount})`;
    expect(screen.getByText(ratingText)).toBeInTheDocument();
  });

  it('should display tags (max 3)', () => {
    const { container } = render(<RecipeCard recipe={mockRecipe} />);

    // Should show first 3 tags in the tag section
    const tagSection = container.querySelector('.recipe-card-tags');
    expect(tagSection).toBeInTheDocument();

    const tagElements = tagSection?.querySelectorAll('.tag');
    expect(tagElements?.length).toBe(3); // Only showing first 3 tags
  });

  it('should show tag count when more than 3 tags', () => {
    const manyTagsRecipe = {
      ...mockRecipe,
      tags: ['tag1', 'tag2', 'tag3', 'tag4', 'tag5']
    };

    render(<RecipeCard recipe={manyTagsRecipe} />);

    expect(screen.getByText('+2')).toBeInTheDocument();
  });

  it('should call onClick when clicked', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<RecipeCard recipe={mockRecipe} onClick={handleClick} />);

    const card = screen.getByRole('article');
    await user.click(card);

    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(handleClick).toHaveBeenCalledWith(mockRecipe);
  });

  it('should have pointer cursor when onClick provided', () => {
    const handleClick = vi.fn();
    render(<RecipeCard recipe={mockRecipe} onClick={handleClick} />);

    const card = screen.getByRole('article');
    expect(card).toHaveStyle({ cursor: 'pointer' });
  });

  it('should have default cursor when onClick not provided', () => {
    render(<RecipeCard recipe={mockRecipe} />);

    const card = screen.getByRole('article');
    expect(card).toHaveStyle({ cursor: 'default' });
  });

  it('should render without optional fields', () => {
    render(<RecipeCard recipe={mockRecipeWithoutOptionals} />);

    expect(screen.getByRole('heading', { name: mockRecipeWithoutOptionals.name })).toBeInTheDocument();
    expect(screen.queryByText(/easy|medium|hard/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Favorite')).not.toBeInTheDocument();
  });
});
