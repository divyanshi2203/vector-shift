// inputNode.js
// Now defined declaratively on top of BaseNode.

import { useState } from 'react';
import { BaseNode, Position } from './BaseNode';

export const InputNode = ({ id, data }) => {
  const [currName, setCurrName] = useState(
    data?.inputName || id.replace('customInput-', 'input_')
  );
  const [inputType, setInputType] = useState(data?.inputType || 'Text');

  return (
    <BaseNode
      title="Input"
      category="input"
      icon="IN"
      handles={[
        { type: 'source', position: Position.Right, id: `${id}-value` },
      ]}
      fields={[
        {
          kind: 'text',
          name: 'name',
          label: 'Name',
          value: currName,
          onChange: setCurrName,
        },
        {
          kind: 'select',
          name: 'type',
          label: 'Type',
          value: inputType,
          onChange: setInputType,
          options: [
            { value: 'Text', label: 'Text' },
            { value: 'File', label: 'File' },
          ],
        },
      ]}
    />
  );
};
