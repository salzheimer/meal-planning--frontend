import type { Recipe } from "../types/recipe";

interface RecipeCardProps {
  recipe: Recipe;
  onClick?: (recipe: Recipe) => void;
}

export function RecipeCard({ recipe, onClick }: RecipeCardProps) {
  const totalTime = recipe.totalTime || (recipe.prepTime + recipe.cookTime);

  return (
    <article
      className="recipe-card"
      onClick={() => onClick?.(recipe)}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {recipe.imageUrl && (
        <div className="recipe-card-image">
          <img src={recipe.imageUrl} alt={recipe.name} />
          {recipe.isFavorite && (
            <span className="favorite-badge" aria-label="Favorite">
              ♥
            </span>
          )}
        </div>
      )}

      <div className="recipe-card-content">
        <h3 className="recipe-card-title">{recipe.name}</h3>

        {recipe.description && (
          <p className="recipe-card-description">{recipe.description}</p>
        )}

        <div className="recipe-card-meta">
          {recipe.difficulty && (
            <span className="meta-item difficulty">
              {recipe.difficulty}
            </span>
          )}

          <span className="meta-item">
            ⏱ {totalTime} min
          </span>

          <span className="meta-item">
            🍽 {recipe.servings} servings
          </span>

          {recipe.rating && (
            <span className="meta-item">
              ⭐ {recipe.rating.toFixed(1)}
              {recipe.ratingCount && ` (${recipe.ratingCount})`}
            </span>
          )}
        </div>

        {recipe.tags.length > 0 && (
          <div className="recipe-card-tags">
            {recipe.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
            {recipe.tags.length > 3 && (
              <span className="tag">+{recipe.tags.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}