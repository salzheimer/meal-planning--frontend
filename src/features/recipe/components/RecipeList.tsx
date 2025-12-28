import type { Recipe } from '../types/recipe';
import { RecipeCard } from './RecipeCard';

interface RecipeListProps {
  recipes: Recipe[];
  onRecipeClick?: (recipe: Recipe) => void;
  emptyMessage?: string;
}

export function RecipeList({
  recipes,
  onRecipeClick,
  emptyMessage = 'No recipes found',
}: RecipeListProps) {
  if (recipes.length === 0) {
    return (
      <div className="recipe-list-empty">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="recipe-list">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          onClick={onRecipeClick}
        />
      ))}
    </div>
  );
}