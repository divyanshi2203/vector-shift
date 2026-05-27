// outputNode.js
// Now defined declaratively on top of BaseNode.

import { useState } from 'react';
import { BaseNode, Position } from './BaseNode';

export const OutputNode = ({ id, data }) => {
  const [currName, setCurrName] = useState(
    data?.outputName || id.replace('customOutput-', 'output_')
  );
  const [outputType, setOutputType] = useState(data?.outputType || 'Text');

  return (
    <BaseNode
      title="Output"
      category="output"
      icon="OUT"
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-value` },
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
          value: outputType,
          onChange: setOutputType,
          options: [
            { value: 'Text', label: 'Text' },
            { value: 'Image', label: 'Image' },
          ],
        },
      ]}
    />
  );
};
