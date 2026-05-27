// textNode.js
// ---------------------------------------------------------------
// Part 3: Text node with auto-resize textarea and dynamic
// {{ variable }} handles on the left side.
// ---------------------------------------------------------------

import { useState, useMemo, useRef, useLayoutEffect } from 'react';
import { BaseNode, Position } from './BaseNode';

// A valid JS identifier: starts with letter/_/$, then word chars or $.
const VAR_REGEX = /\{\{\s*([A-Za-z_$][\w$]*)\s*\}\}/g;

/**
 * Pull every unique `{{ var }}` token out of the text, preserving order.
 * Invalid identifiers (numbers, spaces, dashes) are ignored by the regex.
 */
const extractVariables = (text) => {
  const seen = new Set();
  const out = [];
  let match;
  while ((match = VAR_REGEX.exec(text)) !== null) {
    const name = match[1];
    if (!seen.has(name)) {
      seen.add(name);
      out.push(name);
    }
  }
  return out;
};

export const TextNode = ({ id, data }) => {
  const [currText, setCurrText] = useState(data?.text || '{{input}}');
  const textareaRef = useRef(null);

  // Recompute variable list whenever the text changes (memoized).
  const variables = useMemo(() => extractVariables(currText), [currText]);

  // -------- Auto-resize logic --------
  // Each render after the text changes, reset height to "auto" so the
  // browser can recalculate scrollHeight, then set it explicitly.
  // Width grows with the longest line, clamped to a reasonable range.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    // Height: shrink-to-fit then grow.
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;

    // Width: based on longest line. Approximation: 8px per char + padding.
    const longestLine = currText
      .split('\n')
      .reduce((max, line) => Math.max(max, line.length), 0);
    const desiredWidth = Math.min(
      Math.max(180, longestLine * 8 + 24),
      420
    );
    el.style.width = `${desiredWidth}px`;
  }, [currText]);

  // -------- Build handles --------
  // One left handle per detected {{ variable }}, evenly distributed
  // vertically, plus one source on the right for output.
  const variableHandles = variables.map((name, idx) => {
    const top = `${((idx + 1) * 100) / (variables.length + 1)}%`;
    return {
      type: 'target',
      position: Position.Left,
      id: `${id}-${name}`,
      style: { top },
      label: name,
      labelStyle: { top },
    };
  });

  const handles = [
    ...variableHandles,
    { type: 'source', position: Position.Right, id: `${id}-output` },
  ];

  return (
    <BaseNode
      title="Text"
      category="text"
      icon="TXT"
      handles={handles}
    >
      <div className="base-node__field">
        <label className="base-node__label">Text</label>
        <textarea
          ref={textareaRef}
          className="base-node__textarea base-node__textarea--auto"
          value={currText}
          placeholder="Type text. Use {{ variable }} to create inputs."
          onChange={(e) => setCurrText(e.target.value)}
          rows={1}
        />
      </div>
    </BaseNode>
  );
};
