// fields.js
// ---------------------------------------------------------------
// Tiny helper that renders the different kinds of form fields a
// node might need. Keeps BaseNode.js focused on layout.
// ---------------------------------------------------------------

export const renderField = (field) => {
  const { kind = 'text' } = field;

  switch (kind) {
    case 'text':
    case 'number':
      return (
        <input
          className="base-node__input"
          type={kind}
          value={field.value ?? ''}
          placeholder={field.placeholder}
          onChange={(e) => field.onChange?.(e.target.value)}
        />
      );

    case 'select':
      return (
        <select
          className="base-node__select"
          value={field.value ?? ''}
          onChange={(e) => field.onChange?.(e.target.value)}
        >
          {(field.options || []).map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );

    case 'textarea':
      return (
        <textarea
          ref={field.refCallback}
          className="base-node__textarea"
          value={field.value ?? ''}
          placeholder={field.placeholder}
          onChange={(e) => field.onChange?.(e.target.value)}
          rows={field.rows || 2}
          style={field.style}
        />
      );

    // Static read-only text inside the body (e.g. "This is an LLM.")
    case 'display':
      return <div className="base-node__display">{field.value}</div>;

    default:
      return null;
  }
};
