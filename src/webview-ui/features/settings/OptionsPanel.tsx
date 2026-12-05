import type { ComparisonOptions } from '../../../shared/types/diff';

interface OptionsPanelProps {
  options: ComparisonOptions;
  onChange: (options: ComparisonOptions) => void;
}

function Chip({
  label,
  active,
  onToggle,
}: {
  label: string;
  active: boolean;
  onToggle: () => void;
}): JSX.Element {
  return (
    <button
      type="button"
      className={`option-chip${active ? ' option-chip-active' : ''}`}
      aria-pressed={active}
      onClick={onToggle}
    >
      {label}
    </button>
  );
}

export function OptionsPanel({ options, onChange }: OptionsPanelProps): JSX.Element {
  const update = (partial: Partial<ComparisonOptions>): void => onChange({ ...options, ...partial });

  return (
    <div className="options-panel">
      <div className="options-group">
        <span className="options-group-label">Precision</span>
        <select
          className="options-select"
          value={options.mode}
          onChange={(e) => update({ mode: e.target.value as ComparisonOptions['mode'] })}
        >
          <option value="line">Line</option>
          <option value="word">Word</option>
          <option value="character">Character</option>
        </select>
      </div>

      <div className="options-chips">
        <Chip
          label="Hide whitespace"
          active={options.ignoreWhitespace}
          onToggle={() => update({ ignoreWhitespace: !options.ignoreWhitespace })}
        />
        <Chip
          label="Trim line edges"
          active={options.ignoreLeadingTrailingSpace}
          onToggle={() => update({ ignoreLeadingTrailingSpace: !options.ignoreLeadingTrailingSpace })}
        />
        <Chip
          label="Hide empty lines"
          active={options.ignoreEmptyLines}
          onToggle={() => update({ ignoreEmptyLines: !options.ignoreEmptyLines })}
        />
        <Chip
          label="Case sensitive"
          active={options.caseSensitive}
          onToggle={() => update({ caseSensitive: !options.caseSensitive })}
        />
        <Chip
          label="Show unchanged"
          active={options.showUnchangedLines}
          onToggle={() => update({ showUnchangedLines: !options.showUnchangedLines })}
        />
      </div>
    </div>
  );
}
