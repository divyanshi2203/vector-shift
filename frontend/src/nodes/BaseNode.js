// BaseNode.js
// ---------------------------------------------------------------
// Reusable node abstraction. Every node in the app is just a
// declarative config (title, handles, fields) passed into BaseNode.
// This drops ~30 lines of duplicated layout/styling from every node.
// ---------------------------------------------------------------

import { Handle, Position } from 'reactflow';
import { renderField } from './fields';

/**
 * BaseNode
 *
 * Props:
 *   title       (string)            - shown in the node header
 *   category    (string)            - css class hook for color theming
 *                                     e.g. "input" | "output" | "llm" | "text" | "logic" | "data"
 *   icon        (string)            - small emoji/text shown in the header
 *   handles     (array)             - [{ type, position, id, style, label }]
 *                                     type     = "source" | "target"
 *                                     position = Position.Left | Position.Right | ...
 *   fields      (array)             - [{ kind, name, label, value, onChange, options, placeholder }]
 *                                     kind     = "text" | "select" | "textarea" | "number" | "display"
 *   children    (ReactNode)         - escape hatch for custom node-body markup
 *   width/height                    - optional sizing overrides (otherwise content-driven)
 */
export const BaseNode = ({
  title,
  category = 'default',
  icon,
  handles = [],
  fields = [],
  children,
  width,
  height,
}) => {
  const style = {};
  if (width) style.width = width;
  if (height) style.minHeight = height;

  return (
    <div className={`base-node base-node--${category}`} style={style}>
      {/* All handles render here. Their position (left/right/top/bottom)
          and vertical offset are driven by the config. */}
      {handles.map((h, idx) => (
        <Handle
          key={h.id || `${h.type}-${idx}`}
          type={h.type}
          position={h.position}
          id={h.id}
          style={h.style}
          className={`base-node__handle base-node__handle--${h.type}`}
        />
      ))}

      <div className="base-node__header">
        {icon && <span className="base-node__icon">{icon}</span>}
        <span className="base-node__title">{title}</span>
      </div>

      <div className="base-node__body">
        {fields.map((field) => (
          <div key={field.name} className="base-node__field">
            {field.label && (
              <label className="base-node__label">{field.label}</label>
            )}
            {renderField(field)}
          </div>
        ))}
        {children}
      </div>

      {/* Render handle labels (small text next to each handle).
          Kept outside the absolutely-positioned Handle so it stays in flow. */}
      {handles.filter((h) => h.label).length > 0 && (
        <div className="base-node__handle-labels">
          {handles
            .filter((h) => h.label)
            .map((h) => (
              <span
                key={`label-${h.id}`}
                className={`base-node__handle-label base-node__handle-label--${h.position}`}
                style={h.labelStyle}
              >
                {h.label}
              </span>
            ))}
        </div>
      )}
    </div>
  );
};

// Re-export Position so node files only need to import from BaseNode.
export { Position };
