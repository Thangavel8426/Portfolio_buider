export function ProjectEditor({ value, onChange, height = 220, placeholder }) {
  return (
    <div className="editorShell">
      <textarea
        className="textArea"
        style={{ minHeight: height }}
        value={value || ''}
        placeholder={placeholder || 'Write here…'}
        onChange={(e) => onChange?.(e.target.value)}
      />
      <div className="hintRow">
        <span className="hint">Plain text editor (fast, simple, clean).</span>
      </div>
    </div>
  );
}

