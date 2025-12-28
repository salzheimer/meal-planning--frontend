import type { NutritionInfo } from "../types/recipe";

interface NutritionPanelProps {
  nutrition: NutritionInfo;
}

export function NutritionPanel({ nutrition }: NutritionPanelProps) {
  const nutritionItems = [
    { label: 'Calories', value: nutrition.calories, unit: 'kcal' },
    { label: 'Protein', value: nutrition.protein, unit: 'g' },
    { label: 'Carbohydrates', value: nutrition.carbohydrates, unit: 'g' },
    { label: 'Fat', value: nutrition.fat, unit: 'g' },
    { label: 'Fiber', value: nutrition.fiber, unit: 'g' },
    { label: 'Sugar', value: nutrition.sugar, unit: 'g' },
    { label: 'Sodium', value: nutrition.sodium, unit: 'mg' },
  ].filter((item) => item.value !== undefined);

  return (
    <div className="nutrition-panel">
      {nutrition.servingSize && (
        <p className="nutrition-serving">
          Serving Size: {nutrition.servingSize}
        </p>
      )}
      <div className="nutrition-grid">
        {nutritionItems.map((item) => (
          <div key={item.label} className="nutrition-item">
            <span className="nutrition-label">{item.label}</span>
            <span className="nutrition-value">
              {item.value}
              {item.unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}