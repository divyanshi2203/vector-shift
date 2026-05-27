// filterNode.js
// Demonstration node: filters an input stream by a predicate.

import { useState } from 'react';
import { BaseNode, Position } from './BaseNode';

export const FilterNode = ({ id, data }) => {
  const [condition, setCondition] = useState(data?.condition || 'value > 0');

  return (
    <BaseNode
      title="Filter"
      category="logic"
      icon="FIL"
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-input`, label: 'in' },
        { type: 'source', position: Position.Right, id: `${id}-output`, label: 'out' },
      ]}
      fields={[
        {
          kind: 'text',
          name: 'condition',
          label: 'Condition',
          value: condition,
          onChange: setCondition,
          placeholder: 'e.g. value > 0',
        },
      ]}
    />
  );
};
