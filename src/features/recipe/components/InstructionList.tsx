import type { Instruction } from "../types/recipe";

interface InstructionListProps {
  instructions: Instruction[];
  showCheckboxes?: boolean;
  onToggle?: (instructionId: string, checked: boolean) => void;
  checkedIds?: Set<string>;
}

export function InstructionList({
  instructions,
  showCheckboxes = false,
  onToggle,
  checkedIds = new Set(),
}: InstructionListProps) {
  const sortedInstructions = [...instructions].sort(
    (a, b) => a.stepNumber - b.stepNumber
  );

  return (
    <ol className="instruction-list">
      {sortedInstructions.map((instruction) => (
        <li
          key={instruction.id}
          className={`instruction-item ${checkedIds.has(instruction.id) ? 'completed' : ''}`}
        >
          {showCheckboxes && (
            <input
              type="checkbox"
              id={`instruction-${instruction.id}`}
              checked={checkedIds.has(instruction.id)}
              onChange={(e) => onToggle?.(instruction.id, e.target.checked)}
            />
          )}
          <div className="instruction-content">
            <p className="instruction-text">{instruction.text}</p>

            {instruction.imageUrl && (
              <img
                src={instruction.imageUrl}
                alt={`Step ${instruction.stepNumber}`}
                className="instruction-image"
              />
            )}

            <div className="instruction-meta">
              {instruction.duration && (
                <span className="instruction-duration">
                  ⏱ {instruction.duration} min
                </span>
              )}
              {instruction.temperature && (
                <span className="instruction-temperature">
                  🌡 {instruction.temperature.value}°{instruction.temperature.unit}
                </span>
              )}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}