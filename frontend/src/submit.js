// submit.js
// ---------------------------------------------------------------
// Posts the current pipeline (nodes + edges) to FastAPI's
// /pipelines/parse endpoint and displays the result inline.
// ---------------------------------------------------------------

import { useState } from 'react';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';

// Lets the user override the backend URL via .env, e.g.:
//   REACT_APP_API_URL=http://localhost:8000
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const selector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
});

export const SubmitButton = () => {
  const { nodes, edges } = useStore(selector, shallow);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    setBusy(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/pipelines/parse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes, edges }),
      });

      if (!response.ok) {
        throw new Error(`Server responded ${response.status}`);
      }

      const data = await response.json();
      setResult(data);

      // Native alert as required by the assignment, in addition to the
      // styled inline banner below. The alert keeps the UX consistent
      // with the spec while the banner makes the result persistent.
      const dagText = data.is_dag
        ? 'Yes — this is a valid DAG.'
        : 'No — this pipeline contains a cycle.';
      window.alert(
        `Pipeline parsed!\n\n` +
        `Nodes: ${data.num_nodes}\n` +
        `Edges: ${data.num_edges}\n` +
        `Is DAG? ${dagText}`
      );
    } catch (err) {
      setError(err.message || 'Failed to reach the backend.');
      window.alert(`Could not reach the backend.\n\n${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="submit-bar">
      <button
        type="button"
        className="submit-button"
        onClick={handleSubmit}
        disabled={busy}
      >
        {busy ? 'Submitting…' : 'Submit Pipeline'}
      </button>

      {result && (
        <div className={`result-banner ${result.is_dag ? 'result-banner--ok' : 'result-banner--error'}`}>
          <div className="result-banner__stat">
            <span className="result-banner__stat-label">Nodes</span>
            <span className="result-banner__stat-value">{result.num_nodes}</span>
          </div>
          <div className="result-banner__stat">
            <span className="result-banner__stat-label">Edges</span>
            <span className="result-banner__stat-value">{result.num_edges}</span>
          </div>
          <div className="result-banner__stat">
            <span className="result-banner__stat-label">Is DAG?</span>
            <span className="result-banner__stat-value">
              {result.is_dag ? 'Yes' : 'No (cycle detected)'}
            </span>
          </div>
          <button
            className="result-banner__close"
            onClick={() => setResult(null)}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="result-banner result-banner--error">
          <div className="result-banner__stat">
            <span className="result-banner__stat-label">Error</span>
            <span className="result-banner__stat-value">{error}</span>
          </div>
        </div>
      )}
    </div>
  );
};
