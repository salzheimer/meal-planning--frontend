import type { Ingredient } from "../types/recipe";
import { formatIngredient } from '../../../util/recipeCalculations';

interface IngredientListProps {
  ingredients: Ingredient[];
  showCheckboxes?: boolean;
  onToggle?: (ingredientId: string, checked: boolean) => void;
  checkedIds?: Set<string>;
}

export function IngredientList({
  ingredients,
  showCheckboxes = false,
  onToggle,
  checkedIds = new Set(),
}: IngredientListProps) {
  const groupedIngredients = groupByCategory(ingredients);

  return (
    <div className="ingredient-list">
      {Object.entries(groupedIngredients).map(([category, items]) => (
        <div key={category} className="ingredient-category">
          {category !== 'uncategorized' && (
            <h4 className="ingredient-category-title">{category}</h4>
          )}
          <ul className="ingredients">
            {items.map((ingredient) => (
              <li
                key={ingredient.id}
                className={`ingredient-item ${ingredient.optional ? 'optional' : ''}`}
              >
                {showCheckboxes && (
                  <input
                    type="checkbox"
                    id={`ingredient-${ingredient.id}`}
                    checked={checkedIds.has(ingredient.id)}
                    onChange={(e) => onToggle?.(ingredient.id, e.target.checked)}
                  />
                )}
                <label htmlFor={showCheckboxes ? `ingredient-${ingredient.id}` : undefined}>
                  {formatIngredient(ingredient)}
                  {ingredient.substitutes && ingredient.substitutes.length > 0 && (
                    <span className="substitutes">
                      {' '}
                      (or {ingredient.substitutes.join(', ')})
                    </span>
                  )}
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function groupByCategory(ingredients: Ingredient[]): Record<string, Ingredient[]> {
  return ingredients.reduce((acc, ingredient) => {
    const category = ingredient.category || 'uncategorized';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(ingredient);
    return acc;
  }, {} as Record<string, Ingredient[]>);
}