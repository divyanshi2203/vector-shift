# VectorShift Pipeline Builder

A visual drag-and-drop pipeline builder. Drop nodes onto the canvas, wire them together, click **Submit Pipeline**, and the backend will tell you how many nodes/edges you have and whether the result is a valid DAG.

Built with React + React Flow + Zustand on the frontend, and FastAPI + NetworkX on the backend.

---

## Prerequisites

- **Node.js 16+** and **npm** (for the frontend)
- **Python 3.9+** and **pip** (for the backend)

Verify both are installed:

```bash
node --version
npm --version
python3 --version
pip --version
```

---

## Run the project (two terminals)

You need both servers running. Open two terminals.

### Terminal 1 — backend (FastAPI on port 8000)

```bash
cd backend

# (Recommended) create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate          # macOS/Linux
# venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload
```

You should see:

```
Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

Quick check — open another terminal and run:

```bash
curl http://localhost:8000/
# -> {"Ping":"Pong"}
```

### Terminal 2 — frontend (React on port 3000)

```bash
cd frontend
npm install
npm start
```

A browser tab should open at `http://localhost:3000`. If not, open it manually.

---

## How to use the app

1. The dark **toolbar** at the top lists draggable node types, grouped by category (Core / Logic / Data).
2. Drag any node onto the canvas.
3. Click and drag from a node's right-side dot (output) to another node's left-side dot (input) to wire them up.
4. Click **Submit Pipeline** at the bottom. You'll get a popup alert and an inline banner with:
   - **Nodes** — total count
   - **Edges** — total count
   - **Is DAG?** — Yes (valid) or No (cycle detected)

### To test the Text node's `{{ variable }}` feature

Drag a **Text** node onto the canvas, click into the text field, and type:

```
Hello {{name}}, you are {{age}} years old.
```

Two new handles labelled `name` and `age` appear on the left edge of the node. The textarea also grows automatically as you type more text.

### To test the DAG checker

- Build a simple linear flow: `Input → LLM → Output`. Submit → should say **Is DAG? Yes**.
- Then create a cycle: connect the Output node back to the LLM node (or any back-edge). Submit → **Is DAG? No (cycle detected)**.

---

## How to verify each part of the assignment

### Part 1 — Node Abstraction
- Open `frontend/src/nodes/BaseNode.js` — the reusable abstraction.
- Open any node like `frontend/src/nodes/inputNode.js` — should be ~30 lines of pure config.
- The toolbar's **Logic** and **Data** groups are the five demo nodes built on top of the abstraction (Filter, Math, Delay, API, Transform).

### Part 2 — Styling
- Just look at the running app: dark toolbar, color-coded nodes by category, soft shadows, gradient headers.
- All styles live in `frontend/src/index.css` — no extra packages installed.

### Part 3 — Text Node Logic
- Drag a Text node; type `{{foo}}` and `{{bar}}`. Handles appear on the left.
- Paste a multi-line block; the node grows in both dimensions.
- Invalid identifiers like `{{ 123 }}` or `{{ has-dash }}` are correctly ignored.

### Part 4 — Backend Integration
- Click **Submit Pipeline**. The alert and inline banner both show the counts and DAG status.
- The backend logic lives in `backend/main.py`; the frontend call lives in `frontend/src/submit.js`.

### Quick backend test without the UI

You can hit the endpoint directly with `curl`:

```bash
# A linear DAG (A -> B -> C)
curl -X POST http://localhost:8000/pipelines/parse \
  -H "Content-Type: application/json" \
  -d '{
    "nodes": [{"id":"A"},{"id":"B"},{"id":"C"}],
    "edges": [{"source":"A","target":"B"},{"source":"B","target":"C"}]
  }'
# -> {"num_nodes":3,"num_edges":2,"is_dag":true}

# A cycle (A -> B -> C -> A)
curl -X POST http://localhost:8000/pipelines/parse \
  -H "Content-Type: application/json" \
  -d '{
    "nodes": [{"id":"A"},{"id":"B"},{"id":"C"}],
    "edges": [
      {"source":"A","target":"B"},
      {"source":"B","target":"C"},
      {"source":"C","target":"A"}
    ]
  }'
# -> {"num_nodes":3,"num_edges":3,"is_dag":false}
```

You can also explore the auto-generated API docs at `http://localhost:8000/docs` (FastAPI's built-in Swagger UI).

---

## Project layout

```
frontend_technical_assessment/
├── backend/
│   ├── main.py             # FastAPI app: POST /pipelines/parse + DAG check
│   └── requirements.txt    # fastapi, uvicorn, networkx, pydantic
├── frontend/
│   ├── package.json
│   └── src/
│       ├── App.js
│       ├── index.css       # All design-system styles
│       ├── store.js        # Zustand store (nodes, edges, IDs)
│       ├── toolbar.js      # Top draggable-node bar, grouped by category
│       ├── draggableNode.js
│       ├── ui.js           # React Flow canvas + node-type registry
│       ├── submit.js       # POSTs pipeline, shows alert + banner
│       └── nodes/
│           ├── BaseNode.js       # The reusable abstraction
│           ├── fields.js         # Field-rendering helper
│           ├── inputNode.js      # Refactored core nodes
│           ├── outputNode.js
│           ├── llmNode.js
│           ├── textNode.js       # + auto-resize + {{var}} handles
│           ├── filterNode.js     # Demo node — Logic
│           ├── mathNode.js       # Demo node — Logic
│           ├── delayNode.js      # Demo node — Logic
│           ├── apiNode.js        # Demo node — Data
│           └── transformNode.js  # Demo node — Data
├── README.md               # This file
└── SUMMARY.md              # Detailed change log
```

---

## Troubleshooting

**Frontend can't reach the backend (`Failed to fetch`)**
Make sure `uvicorn main:app --reload` is running on port 8000. Visit `http://localhost:8000/` in a browser — you should see `{"Ping":"Pong"}`.

**CORS error in the browser console**
CORS is enabled in `backend/main.py` with `allow_origins=["*"]` for development. If you've changed it, make sure your frontend origin is allowed.

**Want the frontend to talk to a different backend URL?**
Create `frontend/.env` and set:
```
REACT_APP_API_URL=http://your-backend-host:port
```
Then restart `npm start`.

**`npm install` fails**
Delete `node_modules/` and `package-lock.json`, then re-run `npm install`.

**Port 3000 or 8000 already in use**
- Frontend: run `PORT=3001 npm start`
- Backend: run `uvicorn main:app --reload --port 8001` and update `REACT_APP_API_URL` to match.
