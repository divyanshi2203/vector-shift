// llmNode.js
// Now defined declaratively on top of BaseNode.

import { BaseNode, Position } from './BaseNode';

export const LLMNode = ({ id }) => {
  return (
    <BaseNode
      title="LLM"
      category="llm"
      icon="AI"
      handles={[
        {
          type: 'target',
          position: Position.Left,
          id: `${id}-system`,
          style: { top: '35%' },
          label: 'system',
        },
        {
          type: 'target',
          position: Position.Left,
          id: `${id}-prompt`,
          style: { top: '70%' },
          label: 'prompt',
        },
        {
          type: 'source',
          position: Position.Right,
          id: `${id}-response`,
          label: 'response',
        },
      ]}
      fields={[
        { kind: 'display', name: 'desc', value: 'Calls a language model.' },
      ]}
    />
  );
};
