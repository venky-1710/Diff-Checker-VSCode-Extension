interface TextInputPanelProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  accent: 'old' | 'new';
}

export function TextInputPanel({ label, value, onChange, placeholder, accent }: TextInputPanelProps): JSX.Element {
  const lineCount = value.length === 0 ? 0 : value.split(/\r\n|\r|\n/).length;

  return (
    <div className={`text-input-panel text-input-panel-${accent}`}>
      <div className="text-input-header">
        <span className="text-input-label">
          <span className={`text-input-dot text-input-dot-${accent}`} />
          {label}
        </span>
        <span className="text-input-meta">
          {lineCount} lines · {value.length} chars
        </span>
      </div>
      <textarea
        className="text-input-area"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        spellCheck={false}
      />
    </div>
  );
}
