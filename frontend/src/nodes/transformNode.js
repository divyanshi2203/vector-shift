// transformNode.js
// Demonstration node: applies a transform expression to the input.

import { useState } from 'react';
import { BaseNode, Position } from './BaseNode';

export const TransformNode = ({ id, data }) => {
  const [expression, setExpression] = useState(
    data?.expression || 'x.toUpperCase()'
  );

  return (
    <BaseNode
      title="Transform"
      category="data"
      icon="TRN"
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-input`, label: 'x' },
        { type: 'source', position: Position.Right, id: `${id}-output`, label: 'out' },
      ]}
      fields={[
        {
          kind: 'textarea',
          name: 'expression',
          label: 'Expression',
          value: expression,
          onChange: setExpression,
          placeholder: 'x.toUpperCase()',
          rows: 2,
        },
      ]}
    />
  );
};
