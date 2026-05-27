// toolbar.js
// Sidebar/header of draggable node types, grouped by category.

import { DraggableNode } from './draggableNode';

const groups = [
  {
    label: 'Core',
    items: [
      { type: 'customInput', label: 'Input', category: 'input' },
      { type: 'customOutput', label: 'Output', category: 'output' },
      { type: 'text', label: 'Text', category: 'text' },
      { type: 'llm', label: 'LLM', category: 'llm' },
    ],
  },
  {
    label: 'Logic',
    items: [
      { type: 'filter', label: 'Filter', category: 'logic' },
      { type: 'math', label: 'Math', category: 'logic' },
      { type: 'delay', label: 'Delay', category: 'logic' },
    ],
  },
  {
    label: 'Data',
    items: [
      { type: 'api', label: 'API', category: 'data' },
      { type: 'transform', label: 'Transform', category: 'data' },
    ],
  },
];

export const PipelineToolbar = () => {
  return (
    <div className="toolbar">
      <div className="toolbar__brand">
        <span className="toolbar__brand-mark">VS</span>
        <span className="toolbar__brand-name">VectorShift Pipeline</span>
      </div>
      <div className="toolbar__groups">
        {groups.map((group) => (
          <div className="toolbar__group" key={group.label}>
            <span className="toolbar__group-label">{group.label}</span>
            <div className="toolbar__group-items">
              {group.items.map((item) => (
                <DraggableNode
                  key={item.type}
                  type={item.type}
                  label={item.label}
                  category={item.category}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
