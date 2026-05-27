// apiNode.js
// Demonstration node: calls an HTTP API.

import { useState } from 'react';
import { BaseNode, Position } from './BaseNode';

export const ApiNode = ({ id, data }) => {
  const [url, setUrl] = useState(data?.url || 'https://api.example.com');
  const [method, setMethod] = useState(data?.method || 'GET');

  return (
    <BaseNode
      title="API Call"
      category="data"
      icon="API"
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-body`, style: { top: '40%' }, label: 'body' },
        { type: 'target', position: Position.Left, id: `${id}-headers`, style: { top: '75%' }, label: 'headers' },
        { type: 'source', position: Position.Right, id: `${id}-response`, label: 'response' },
      ]}
      fields={[
        {
          kind: 'select',
          name: 'method',
          label: 'Method',
          value: method,
          onChange: setMethod,
          options: [
            { value: 'GET', label: 'GET' },
            { value: 'POST', label: 'POST' },
            { value: 'PUT', label: 'PUT' },
            { value: 'DELETE', label: 'DELETE' },
          ],
        },
        {
          kind: 'text',
          name: 'url',
          label: 'URL',
          value: url,
          onChange: setUrl,
          placeholder: 'https://...',
        },
      ]}
    />
  );
};
