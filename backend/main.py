"""
VectorShift Frontend Assessment — backend.

Single endpoint POST /pipelines/parse that:
  - accepts a JSON pipeline payload from the React frontend,
  - counts nodes and edges,
  - reports whether the pipeline is a DAG (no cycles).
"""

from typing import Any, List, Optional

import networkx as nx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ---------------------------------------------------------------- app

app = FastAPI(title="VectorShift Pipeline API")

# CORS — the React dev server runs on http://localhost:3000.
# In production we'd lock this down to specific origins.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------- schemas
# React Flow sends a lot of fields per node/edge that we don't care about.
# We keep the models loose by accepting extras (Optional + Any).


class Node(BaseModel):
    id: str
    type: Optional[str] = None
    position: Optional[Any] = None
    data: Optional[Any] = None

    class Config:
        extra = "allow"


class Edge(BaseModel):
    id: Optional[str] = None
    source: str
    target: str
    sourceHandle: Optional[str] = None
    targetHandle: Optional[str] = None

    class Config:
        extra = "allow"


class Pipeline(BaseModel):
    nodes: List[Node]
    edges: List[Edge]


class ParseResult(BaseModel):
    num_nodes: int
    num_edges: int
    is_dag: bool


# ---------------------------------------------------------------- routes


@app.get("/")
def read_root():
    return {"Ping": "Pong"}


@app.post("/pipelines/parse", response_model=ParseResult)
def parse_pipeline(pipeline: Pipeline) -> ParseResult:
    """Count nodes & edges, and check if the pipeline is a DAG."""
    graph = nx.DiGraph()

    # Add nodes first so isolated nodes (no edges) are still counted in the graph.
    for node in pipeline.nodes:
        graph.add_node(node.id)

    for edge in pipeline.edges:
        graph.add_edge(edge.source, edge.target)

    return ParseResult(
        num_nodes=len(pipeline.nodes),
        num_edges=len(pipeline.edges),
        is_dag=nx.is_directed_acyclic_graph(graph),
    )
