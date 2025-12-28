import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IngredientList } from '../IngredientList';
import type { Ingredient } from '../../types/recipe';
import * as recipeCalculations from '../../../../util/recipeCalculations';

// Example of mocking utility functions
vi.mock('../../../../util/recipeCalculations', () => ({
  formatIngredient: vi.fn((ingredient: Ingredient) => {
    return `${ingredient.amount || ''} ${ingredient.unit || ''} ${ingredient.name}`.trim();
  }),
}));

describe('IngredientList', () => {
  const mockIngredients: Ingredient[] = [
    {
      id: '1',
      name: 'flour',
      amount: 2,
      unit: 'cups',
      category: 'baking',
    },
    {
      id: '2',
      name: 'sugar',
      amount: 1,
      unit: 'cup',
      category: 'baking',
    },
    {
      id: '3',
      name: 'eggs',
      amount: 3,
      category: 'dairy',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render all ingredients', () => {
    render(<IngredientList ingredients={mockIngredients} />);

    mockIngredients.forEach((ingredient) => {
      expect(screen.getByText(new RegExp(ingredient.name, 'i'))).toBeInTheDocument();
    });
  });

  it('should group ingredients by category', () => {
    render(<IngredientList ingredients={mockIngredients} />);

    expect(screen.getByText('baking')).toBeInTheDocument();
    expect(screen.getByText('dairy')).toBeInTheDocument();
  });

  it('should call formatIngredient for each ingredient', () => {
    const formatSpy = vi.mocked(recipeCalculations.formatIngredient);

    render(<IngredientList ingredients={mockIngredients} />);

    expect(formatSpy).toHaveBeenCalledTimes(mockIngredients.length);
    mockIngredients.forEach((ingredient) => {
      expect(formatSpy).toHaveBeenCalledWith(ingredient);
    });
  });

  it('should render checkboxes when showCheckboxes is true', () => {
    render(<IngredientList ingredients={mockIngredients} showCheckboxes />);

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(mockIngredients.length);
  });

  it('should not render checkboxes by default', () => {
    render(<IngredientList ingredients={mockIngredients} />);

    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('should mark ingredients as checked based on checkedIds', () => {
    const checkedIds = new Set(['1', '3']);

    render(
      <IngredientList
        ingredients={mockIngredients}
        showCheckboxes
        checkedIds={checkedIds}
      />
    );

    const checkboxes = screen.getAllByRole('checkbox') as HTMLInputElement[];
    expect(checkboxes[0].checked).toBe(true); // id: '1'
    expect(checkboxes[1].checked).toBe(false); // id: '2'
    expect(checkboxes[2].checked).toBe(true); // id: '3'
  });

  it('should call onToggle when checkbox is clicked', async () => {
    const handleToggle = vi.fn();
    const user = userEvent.setup();

    render(
      <IngredientList
        ingredients={mockIngredients}
        showCheckboxes
        onToggle={handleToggle}
      />
    );

    const checkboxes = screen.getAllByRole('checkbox');
    await user.click(checkboxes[0]);

    expect(handleToggle).toHaveBeenCalledTimes(1);
    expect(handleToggle).toHaveBeenCalledWith('1', true);
  });

  it('should handle unchecking', async () => {
    const handleToggle = vi.fn();
    const user = userEvent.setup();
    const checkedIds = new Set(['1']);

    render(
      <IngredientList
        ingredients={mockIngredients}
        showCheckboxes
        onToggle={handleToggle}
        checkedIds={checkedIds}
      />
    );

    const checkboxes = screen.getAllByRole('checkbox');
    await user.click(checkboxes[0]); // Uncheck

    expect(handleToggle).toHaveBeenCalledWith('1', false);
  });

  it('should display substitutes when available', () => {
    const ingredientsWithSubstitutes: Ingredient[] = [
      {
        id: '1',
        name: 'butter',
        amount: 0.5,
        unit: 'cup',
        substitutes: ['margarine', 'coconut oil'],
      },
    ];

    render(<IngredientList ingredients={ingredientsWithSubstitutes} />);

    expect(screen.getByText(/or margarine, coconut oil/i)).toBeInTheDocument();
  });

  it('should mark optional ingredients with class', () => {
    const ingredientsWithOptional: Ingredient[] = [
      {
        id: '1',
        name: 'vanilla',
        optional: true,
      },
    ];

    render(<IngredientList ingredients={ingredientsWithOptional} />);

    const ingredientItem = screen.getByText(/vanilla/i).closest('li');
    expect(ingredientItem).toHaveClass('ingredient-item', 'optional');
  });

  it('should handle uncategorized ingredients', () => {
    const uncategorizedIngredients: Ingredient[] = [
      {
        id: '1',
        name: 'mystery item',
        amount: 1,
      },
    ];

    render(<IngredientList ingredients={uncategorizedIngredients} />);

    expect(screen.getByText(/mystery item/i)).toBeInTheDocument();
    // Should not display "uncategorized" heading
    expect(screen.queryByText('uncategorized')).not.toBeInTheDocument();
  });

  it('should handle empty ingredient list', () => {
    const { container } = render(<IngredientList ingredients={[]} />);

    expect(container.querySelector('.ingredient-list')).toBeEmptyDOMElement();
  });

  it('should render multiple categories correctly', () => {
    const multiCategoryIngredients: Ingredient[] = [
      { id: '1', name: 'flour', category: 'baking' },
      { id: '2', name: 'sugar', category: 'baking' },
      { id: '3', name: 'chicken', category: 'protein' },
      { id: '4', name: 'onion', category: 'produce' },
    ];

    render(<IngredientList ingredients={multiCategoryIngredients} />);

    expect(screen.getByText('baking')).toBeInTheDocument();
    expect(screen.getByText('protein')).toBeInTheDocument();
    expect(screen.getByText('produce')).toBeInTheDocument();
  });
});
