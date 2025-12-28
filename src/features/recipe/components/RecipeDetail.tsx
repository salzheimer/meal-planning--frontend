import type { Recipe } from "../types/recipe";
import { IngredientList } from "./IngredientList";
import { InstructionList } from "./InstructionList";
import { NutritionPanel } from "./NutritionPanel";
import { useRecipeScaling } from "../../../hooks/useRecipeScaling";

interface RecipeDetailProps {
  recipe: Recipe;
  onEdit?: (recipe: Recipe) => void;
  onDelete?: (recipe: Recipe) => void;
  onToggleFavorite?: (recipe: Recipe) => void;
}

export function RecipeDetail({
  recipe,
  onEdit,
  onDelete,
  onToggleFavorite,
}: RecipeDetailProps) {
  const { scaledRecipe, desiredServings, setDesiredServings, isScaled, reset } =
    useRecipeScaling(recipe);

  const totalTime = recipe.totalTime || recipe.prepTime + recipe.cookTime;

  return (
    <article className="recipe-detail">
      <header className="recipe-header">
        <div className="recipe-header-content">
          <h1 className="recipe-title">{recipe.name}</h1>

          {recipe.description && (
            <p className="recipe-description">{recipe.description}</p>
          )}

          <div className="recipe-meta">
            {recipe.cuisine && (
              <span className="meta-badge">
                🌍 {recipe.cuisine}
              </span>
            )}
            {recipe.difficulty && (
              <span className={`meta-badge difficulty-${recipe.difficulty}`}>
                {recipe.difficulty}
              </span>
            )}
            {recipe.author && (
              <span className="meta-badge">
                👤 {recipe.author}
              </span>
            )}
          </div>

          <div className="recipe-stats">
            <div className="stat">
              <span className="stat-label">Prep Time</span>
              <span className="stat-value">{recipe.prepTime} min</span>
            </div>
            <div className="stat">
              <span className="stat-label">Cook Time</span>
              <span className="stat-value">{recipe.cookTime} min</span>
            </div>
            <div className="stat">
              <span className="stat-label">Total Time</span>
              <span className="stat-value">{totalTime} min</span>
            </div>
          </div>

          {recipe.tags.length > 0 && (
            <div className="recipe-tags">
              {recipe.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {recipe.imageUrl && (
          <div className="recipe-header-image">
            <img src={recipe.imageUrl} alt={recipe.name} />
          </div>
        )}
      </header>

      <div className="recipe-actions">
        {onToggleFavorite && (
          <button
            className={`action-button ${recipe.isFavorite ? 'favorited' : ''}`}
            onClick={() => onToggleFavorite(recipe)}
          >
            {recipe.isFavorite ? '♥ Favorited' : '♡ Favorite'}
          </button>
        )}
        {onEdit && (
          <button className="action-button" onClick={() => onEdit(recipe)}>
            Edit
          </button>
        )}
        {onDelete && (
          <button
            className="action-button danger"
            onClick={() => {
              if (confirm(`Delete "${recipe.name}"?`)) {
                onDelete(recipe);
              }
            }}
          >
            Delete
          </button>
        )}
      </div>

      <div className="recipe-body">
        <section className="recipe-section ingredients-section">
          <div className="section-header">
            <h2>Ingredients</h2>
            <div className="servings-control">
              <label htmlFor="servings">Servings:</label>
              <button
                onClick={() => setDesiredServings(Math.max(1, desiredServings - 1))}
                aria-label="Decrease servings"
              >
                -
              </button>
              <input
                id="servings"
                type="number"
                min="1"
                value={desiredServings}
                onChange={(e) => setDesiredServings(parseInt(e.target.value) || 1)}
              />
              <button
                onClick={() => setDesiredServings(desiredServings + 1)}
                aria-label="Increase servings"
              >
                +
              </button>
              {isScaled && (
                <button className="reset-button" onClick={reset}>
                  Reset
                </button>
              )}
            </div>
          </div>
          <IngredientList ingredients={scaledRecipe.ingredients} />
        </section>

        <section className="recipe-section instructions-section">
          <h2>Instructions</h2>
          <InstructionList instructions={scaledRecipe.instructions} />
        </section>

        {recipe.nutrition && (
          <section className="recipe-section nutrition-section">
            <h2>Nutrition Information</h2>
            <NutritionPanel nutrition={recipe.nutrition} />
          </section>
        )}

        {recipe.source && (
          <section className="recipe-section source-section">
            <h3>Source</h3>
            {recipe.sourceUrl ? (
              <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer">
                {recipe.source}
              </a>
            ) : (
              <p>{recipe.source}</p>
            )}
          </section>
        )}
      </div>

      {recipe.videoUrl && (
        <section className="recipe-section video-section">
          <h2>Video</h2>
          <div className="video-container">
            <iframe
              src={recipe.videoUrl}
              title={`${recipe.name} video`}
              allowFullScreen
            />
          </div>
        </section>
      )}
    </article>
  );
}