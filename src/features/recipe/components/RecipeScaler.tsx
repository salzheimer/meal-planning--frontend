import type { Recipe } from '../types/recipe';
import { useRecipeScaling } from '../../../hooks/useRecipeScaling';
import { formatIngredient } from '../../../util/recipeCalculations';

interface RecipeScalerProps {
  recipe: Recipe;
}

export function RecipeScaler({ recipe }: RecipeScalerProps) {
  const { scaledRecipe, desiredServings, setDesiredServings, isScaled, reset } =
    useRecipeScaling(recipe);

  return (
    <div>
      <div className="servings-control">
        <label htmlFor="servings">Servings:</label>
        <input
          id="servings"
          type="number"
          min="1"
          value={desiredServings}
          onChange={(e) => setDesiredServings(parseInt(e.target.value) || 1)}
        />
        {isScaled && (
          <button onClick={reset}>
            Reset to original ({recipe.servings})
          </button>
        )}
      </div>

      <div className="ingredients">
        <h3>Ingredients</h3>
        <ul>
          {scaledRecipe.ingredients.map((ingredient) => (
            <li key={ingredient.id}>
              {formatIngredient(ingredient)}
            </li>
          ))}
        </ul>
      </div>

      <div className="instructions">
        <h3>Instructions</h3>
        <ol>
          {scaledRecipe.instructions.map((instruction) => (
            <li key={instruction.id}>
              {instruction.text}
              {instruction.duration && (
                <span className="duration"> ({instruction.duration} min)</span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}