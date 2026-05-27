// delayNode.js
// Demonstration node: pauses the pipeline for N milliseconds.

import { useState } from 'react';
import { BaseNode, Position } from './BaseNode';

export const DelayNode = ({ id, data }) => {
  const [ms, setMs] = useState(data?.ms || '1000');

  return (
    <BaseNode
      title="Delay"
      category="logic"
      icon="DLY"
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-input`, label: 'in' },
        { type: 'source', position: Position.Right, id: `${id}-output`, label: 'out' },
      ]}
      fields={[
        {
          kind: 'number',
          name: 'ms',
          label: 'Milliseconds',
          value: ms,
          onChange: setMs,
          placeholder: '1000',
        },
      ]}
    />
  );
};
