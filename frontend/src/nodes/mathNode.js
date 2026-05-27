// mathNode.js
// Demonstration node: applies an arithmetic operation to two inputs.

import { useState } from 'react';
import { BaseNode, Position } from './BaseNode';

export const MathNode = ({ id, data }) => {
  const [operation, setOperation] = useState(data?.operation || 'add');

  return (
    <BaseNode
      title="Math"
      category="logic"
      icon="MTH"
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-a`, style: { top: '35%' }, label: 'a' },
        { type: 'target', position: Position.Left, id: `${id}-b`, style: { top: '70%' }, label: 'b' },
        { type: 'source', position: Position.Right, id: `${id}-result`, label: 'result' },
      ]}
      fields={[
        {
          kind: 'select',
          name: 'operation',
          label: 'Operation',
          value: operation,
          onChange: setOperation,
          options: [
            { value: 'add', label: '+ Add' },
            { value: 'sub', label: '- Subtract' },
            { value: 'mul', label: '× Multiply' },
            { value: 'div', label: '÷ Divide' },
          ],
        },
      ]}
    />
  );
};
