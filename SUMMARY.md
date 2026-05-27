# Summary of Changes

This document explains every change made to complete the VectorShift frontend technical assessment, organized by the four parts of the assignment.

---

## Part 1 — Node Abstraction

**Goal:** stop duplicating node layout/styling code; make new nodes trivial to add.

### New files
- `frontend/src/nodes/BaseNode.js` — the reusable node component. Accepts a declarative config: `title`, `category`, `icon`, `handles[]`, `fields[]`, plus an optional `children` escape hatch. Renders the card, header, handles, and form fields.
- `frontend/src/nodes/fields.js` — small helper that renders the supported field kinds (`text`, `number`, `select`, `textarea`, `display`). Keeps `BaseNode.js` focused on layout.

### Refactored files
- `frontend/src/nodes/inputNode.js` — rewritten on top of `BaseNode`. Went from ~40 lines of JSX/styles to ~30 lines that are mostly config.
- `frontend/src/nodes/outputNode.js` — same refactor pattern.
- `frontend/src/nodes/llmNode.js` — same refactor. Handles now carry `label` props so the "system" / "prompt" / "response" names render next to the connection dots.
- `frontend/src/nodes/textNode.js` — refactored onto `BaseNode` (Part 3 logic kept here, see below).

### Why this design
- A node is now data, not code: anyone can add a node by writing a 15-line config object.
- Layout, color theming, hover/selected states, and handle styling live in one place (`BaseNode.js` + `index.css`). Tweaking styling globally is now a one-file change.
- The `category` prop maps to a CSS class so each node family (input, output, logic, data, llm, text) gets a color theme automatically.

### Five new demonstration nodes
Added to show the abstraction's payoff. Each is ~25 lines of pure config:
- `frontend/src/nodes/filterNode.js` — a logic node with one condition field.
- `frontend/src/nodes/mathNode.js` — two inputs (`a`, `b`) plus an operation selector (+, −, ×, ÷).
- `frontend/src/nodes/apiNode.js` — method dropdown + URL field; two input handles (body, headers).
- `frontend/src/nodes/delayNode.js` — single numeric milliseconds field.
- `frontend/src/nodes/transformNode.js` — multi-line `textarea` field for a transform expression.

Each new node is registered in `ui.js` (`nodeTypes` map) and surfaced in `toolbar.js` (grouped by category: Core / Logic / Data).

---

## Part 2 — Styling

**Goal:** unified, modern look without adding heavy dependencies.

### Files touched
- `frontend/src/index.css` — full rewrite. One stylesheet organized into ten labelled sections (root variables, app shell, toolbar, draggable pills, canvas, BaseNode card, fields, handles, category color theming, submit button & result banner).
- `frontend/src/App.js` — wrapped the app in a `<div className="app-shell">` so the layout grid works.
- `frontend/src/ui.js` — removed inline styles in favor of `.pipeline-canvas-wrapper`; added a color-aware `MiniMap` and `fitView`; fixed a typo where the old code used `100wv` instead of `100vw`.
- `frontend/src/toolbar.js` — restructured into a branded header with grouped categories.
- `frontend/src/draggableNode.js` — converted from inline styles to CSS classes; added a `category` prop that drives the colored left border.

### Design system
- CSS variables for color, spacing, shadow, radius — easy to retheme.
- Each node category has a gradient header + matching top border + matching minimap dot color.
- Handles styled as circles, green for inputs (`target`), indigo for outputs (`source`).
- Hover and selected states across the board.
- No new npm packages installed — plain CSS only.

---

## Part 3 — Text Node Logic

**Goal:** auto-resize the text input, and create handles on the left for each `{{ variable }}`.

### File
- `frontend/src/nodes/textNode.js` — completely rewritten.

### How auto-resize works
Switched the field from `<input>` to a `<textarea>` (also styled with monospace for clarity).

A `useLayoutEffect` runs on every text change:
1. Resets `height` to `auto` so the browser recalculates `scrollHeight`,
2. Sets `height` back to `scrollHeight` (this is the standard browser-friendly trick to auto-grow a textarea),
3. Computes the longest line's character count and sets `width` between 180px and 420px (clamped so very long lines don't blow up the canvas).

`useLayoutEffect` runs synchronously after DOM mutation but before paint, so the user never sees a flash of the wrong size.

### How `{{ variable }}` handles work
- A regex `\{\{\s*([A-Za-z_$][\w$]*)\s*\}\}` matches double-braced JavaScript identifiers and ignores invalid names (numbers, spaces, dashes).
- `extractVariables(text)` runs the regex and returns each unique variable name in order of first appearance (a `Set` deduplicates).
- `useMemo` recomputes the variable list only when the text actually changes.
- Each detected variable becomes a `target` handle on the left side, evenly spaced vertically (`top: ((i+1) * 100) / (n+1) %`).
- The handle config also carries a `label` so the small grey variable-name tag renders next to each dot (handled in `BaseNode.js`'s label group).
- Type `Hello {{name}}, you are {{age}}` and the node grows two left-side handles labelled `name` and `age` instantly.

---

## Part 4 — Backend Integration

**Goal:** Submit button posts the pipeline to FastAPI; backend returns counts and DAG status; frontend shows an alert.

### Backend files
- `backend/main.py` — rewritten.
  - Endpoint changed from `GET` (with `Form`, which was wrong for this use case) to `POST` with a typed JSON body.
  - Pydantic models (`Node`, `Edge`, `Pipeline`, `ParseResult`) validate input and shape the response.
  - Uses `networkx.is_directed_acyclic_graph()` to detect cycles. Isolated nodes (no edges) still count by calling `graph.add_node()` first.
  - CORS middleware enabled so the React dev server (`localhost:3000`) can call the API (`localhost:8000`).
- `backend/requirements.txt` — new file listing `fastapi`, `uvicorn[standard]`, `networkx`, `pydantic` so the backend is reproducible.

### Frontend files
- `frontend/src/submit.js` — fully implemented.
  - Pulls `nodes` and `edges` from the Zustand store via `useStore(selector, shallow)`.
  - On click, `POST`s `{ nodes, edges }` as JSON to `${API_URL}/pipelines/parse`. `API_URL` defaults to `http://localhost:8000` but respects `REACT_APP_API_URL`.
  - Shows a native `window.alert()` with the response (per assignment spec).
  - Also renders an inline styled banner with three stats (Nodes / Edges / Is DAG?) for a persistent, dismissible view.
  - Handles loading state (button disabled, label "Submitting…") and errors.

### Verified
Backend tested via FastAPI's TestClient with four payloads:
- Linear DAG (A→B→C) → `is_dag: true`.
- Cycle (A→B→C→A) → `is_dag: false`.
- Empty pipeline → `is_dag: true` (an empty graph is a DAG).
- Realistic React Flow payload with `sourceHandle` / `targetHandle` / `type` extras → parses cleanly.

---

## Files at a Glance

### New
| File | Purpose |
| --- | --- |
| `frontend/src/nodes/BaseNode.js` | Reusable node component |
| `frontend/src/nodes/fields.js` | Field renderer helper |
| `frontend/src/nodes/filterNode.js` | Demo node |
| `frontend/src/nodes/mathNode.js` | Demo node |
| `frontend/src/nodes/apiNode.js` | Demo node |
| `frontend/src/nodes/delayNode.js` | Demo node |
| `frontend/src/nodes/transformNode.js` | Demo node |
| `backend/requirements.txt` | Python deps |
| `SUMMARY.md` | This document |
| `README.md` | Run/test instructions |

### Modified
| File | Change |
| --- | --- |
| `frontend/src/App.js` | Added `app-shell` wrapper class |
| `frontend/src/ui.js` | Registered new node types; cleaned inline styles; fixed `100wv` typo; colored minimap; `fitView` |
| `frontend/src/toolbar.js` | Brand header + grouped categories |
| `frontend/src/draggableNode.js` | CSS classes instead of inline styles; `category` prop |
| `frontend/src/nodes/inputNode.js` | Refactored onto `BaseNode` |
| `frontend/src/nodes/outputNode.js` | Refactored onto `BaseNode` |
| `frontend/src/nodes/llmNode.js` | Refactored onto `BaseNode` with handle labels |
| `frontend/src/nodes/textNode.js` | Refactored + auto-resize + `{{var}}` handles |
| `frontend/src/submit.js` | Real POST + alert + inline banner |
| `frontend/src/index.css` | Full design system rewrite |
| `backend/main.py` | POST endpoint, Pydantic models, CORS, DAG detection |

### Unchanged
`frontend/src/store.js`, `frontend/src/index.js`, `frontend/package.json` — no changes needed; the existing Zustand store already supported everything required.
