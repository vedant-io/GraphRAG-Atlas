# GraphRAG Atlas

**AI-Powered Codebase Dependency Mapper, Visualizer & Code Modification Agent**

GraphRAG Atlas is a full-stack application that lets you upload any polyglot codebase (Python, JavaScript, TypeScript, SQL), automatically extracts a unified dependency graph spanning frontend and backend layers, visualizes it in interactive 3D and 2D views, and provides an AI-powered chat interface to query the architecture or request intelligent code modifications via the Deep Agent.

---

## Table of Contents

- [Features](#features)
- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Directory Structure](#directory-structure)
- [How It Works](#how-it-works)
  - [1. Codebase Upload & Ingestion](#1-codebase-upload--ingestion)
  - [2. Static Analysis & Entity Extraction](#2-static-analysis--entity-extraction)
  - [3. Graph Construction & Cross-Layer Linking](#3-graph-construction--cross-layer-linking)
  - [4. Graph Storage](#4-graph-storage)
  - [5. Visualization](#5-visualization)
  - [6. GraphRAG Chat](#6-graphrag-chat)
  - [7. Deep Agent (AI Code Modification)](#7-deep-agent-ai-code-modification)
  - [8. Blast Radius Analysis](#8-blast-radius-analysis)
  - [9. Code Viewer & GitHub Push](#9-code-viewer--github-push)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)

---

## Features

| Feature | Description |
|---------|-------------|
| **Zip / GitHub Upload** | Upload a `.zip` archive or provide a GitHub URL to ingest a codebase |
| **Polyglot Static Analysis** | Regex-based extractors for Python, SQL, JavaScript, JSX, TypeScript, TSX |
| **Unified Dependency Graph** | Cross-links frontend components to backend API routes, ORM models, and database tables |
| **3D Interactive Graph** | Force-directed 3D visualization built with Three.js and React Three Fiber |
| **2D Tiered Flowchart** | Horizontal architecture flowchart using React Flow (xyflow) |
| **GraphRAG Chat** | Ask natural language questions about the codebase with graph-augmented retrieval |
| **Deep Agent** | AI agent that classifies queries, plans code modifications, executes changes, and updates the graph |
| **Visual Diff Highlighting** | Modified nodes shown in RED, affected/dependent nodes shown in GREEN |
| **Code Viewer** | Click any node in the graph or flowchart to view its source code |
| **Blast Radius Analysis** | Trace N-hop impact of any entity change across the dependency graph |
| **GitHub Push** | Push modified codebase to a GitHub branch directly from the UI |
| **Codebase Download** | Download the entire updated codebase as a ZIP file |

---

## Architecture Overview

```
                                    +------------------+
                                    |   User Browser   |
                                    +--------+---------+
                                             |
                                    React 19 + Vite 8
                                    (localhost:5173)
                                             |
                         +-------------------+-------------------+
                         |                   |                   |
                   +-----+------+    +-------+-------+    +------+------+
                   |  3D Graph  |    | 2D Flowchart  |    |  Chat UI    |
                   | (Three.js) |    | (React Flow)  |    | + Deep Agent|
                   +-----+------+    +-------+-------+    +------+------+
                         |                   |                   |
                         +-------------------+-------------------+
                                             |
                                      REST API calls
                                             |
                                    +--------+---------+
                                    |  FastAPI Backend  |
                                    |  (localhost:8010) |
                                    +--------+---------+
                                             |
                    +------------------------+------------------------+
                    |              |                |                  |
            +-------+------+ +----+-----+ +--------+-------+ +-------+-------+
            |  Extractors  | | GraphRAG | |  Deep Agent    | | Neo4j Service |
            | (BE + FE)    | | Service  | |  (Classifier   | | (Graph DB +   |
            |              | | (Groq)   | |   + Planner    | |  In-Memory    |
            +--------------+ +----------+ |   + Executor)  | |  Fallback)    |
                                          +----------------+ +---------------+
                                                                     |
                                                            +--------+--------+
                                                            |  Neo4j Aura DB  |
                                                            +-----------------+
```

---

## Tech Stack

### Backend

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Python** | 3.10+ | Runtime |
| **FastAPI** | 0.116.1 | REST API framework |
| **Uvicorn** | 0.35.0 | ASGI server |
| **Pydantic** | 2.11.7 | Data validation and schemas |
| **Neo4j Driver** | 5.28.2 | Graph database connectivity |
| **OpenAI SDK** | 1.109.1 | LLM API client (used with Groq) |
| **LangChain** | 0.3.27 | AI framework (in dependencies) |
| **python-dotenv** | 1.1.1 | Environment variable management |
| **python-multipart** | 0.0.20 | File upload handling |
| **Groq API** | - | LLM inference (Llama 3.3 70B) |

### Frontend

| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 19.2.4 | UI framework |
| **Vite** | 8.0.0 | Build tool and dev server |
| **Tailwind CSS** | 4.2.1 | Utility-first CSS framework |
| **Three.js** | 0.183.2 | 3D rendering engine |
| **React Three Fiber** | 9.5.0 | React renderer for Three.js |
| **@react-three/drei** | 10.7.7 | Three.js helpers and abstractions |
| **@xyflow/react** | 12.10.1 | 2D flowchart / node graph library |
| **Framer Motion** | 12.36.0 | Animation library |
| **Radix UI** | Various | Accessible UI primitives |
| **Lucide React** | 0.577.0 | Icon library |
| **React Router DOM** | 7.13.1 | Client-side routing |

### Infrastructure

| Technology | Purpose |
|-----------|---------|
| **Neo4j Aura** | Cloud-hosted graph database |
| **Groq Cloud** | LLM inference API (Llama 3.3 70B Versatile) |

---

## Directory Structure

```
graphrag-atlas/
|
|-- backend/                          # FastAPI backend
|   |-- main.py                       # Application entry point, CORS, service init
|   |-- config.py                     # Settings from .env (Neo4j, Groq, CORS)
|   |-- requirements.txt              # Python dependencies
|   |-- .env                          # Environment variables (not committed)
|   |
|   |-- agents/                       # Static analysis & graph construction
|   |   |-- __init__.py
|   |   |-- schemas.py                # Pydantic models: NodeEntity, EdgeEntity,
|   |   |                             #   ExtractionResult, GraphPayload, ChatRequest,
|   |   |                             #   DeepAgentResponse, FileContentResponse
|   |   |-- backend_extractor.py      # Python/SQL entity extractor (414 lines)
|   |   |                             #   Extracts: Modules, Functions, APIRoutes,
|   |   |                             #   ORMModels, DBTables, Pydantic Schemas
|   |   |-- frontend_extractor.py     # JS/JSX/TS/TSX entity extractor (414 lines)
|   |   |                             #   Extracts: Components, Hooks, API calls,
|   |   |                             #   Context providers, Helper functions
|   |   |-- graph_builder.py          # Merges FE + BE graphs, cross-layer linking,
|   |                                 #   orphan pruning, edge dedup
|   |
|   |-- routers/                      # API route handlers
|   |   |-- __init__.py
|   |   |-- upload.py                 # POST /api/upload, POST /api/upload/github
|   |   |-- graph.py                  # GET /api/graph
|   |   |-- chat.py                   # POST /api/chat (routes to RAG or Deep Agent)
|   |   |-- blast_radius.py           # POST /api/blast-radius
|   |   |-- files.py                  # GET /api/files/list, GET /api/files/content/{path},
|   |                                 #   GET /api/files/modified, GET /api/files/download,
|   |                                 #   POST /api/files/push-github
|   |
|   |-- services/                     # Business logic services
|   |   |-- __init__.py
|   |   |-- file_processor.py         # Reads zip files & clones GitHub repos
|   |   |-- neo4j_service.py          # Neo4j CRUD + in-memory fallback + blast radius
|   |   |-- langchain_rag.py          # GraphRAG chat service (Groq LLM + graph context)
|   |   |-- codebase_store.py         # In-memory file store (original + modified snapshots)
|   |   |-- deep_agent.py             # Deep Agent: query classifier, planner,
|   |                                 #   code executor, orchestrator
|   |
|   |-- tests/                        # Test files
|       |-- test_api.py
|       |-- test_extractors.py
|
|-- frontend/                         # React 19 SPA
|   |-- index.html                    # Root HTML
|   |-- package.json                  # NPM dependencies
|   |-- vite.config.js                # Vite configuration
|   |-- tailwind.config.js            # Tailwind CSS configuration
|   |-- postcss.config.js             # PostCSS configuration
|   |
|   |-- src/
|       |-- main.jsx                  # React root with TooltipProvider
|       |-- App.jsx                   # BrowserRouter + UpdateProvider + Routes
|       |-- index.css                 # Global dark theme styles
|       |
|       |-- lib/                      # Shared utilities
|       |   |-- api.js                # API client functions (fetchGraph, sendChat,
|       |   |                         #   uploadZip, pushToGithub, fetchFileContent, etc.)
|       |   |-- utils.js              # cn() utility (clsx + tailwind-merge)
|       |   |-- UpdateContext.jsx     # React context for highlight state
|       |                             #   (updatedNodeKeys, affectedNodeKeys)
|       |
|       |-- data/
|       |   |-- nav.js                # Sidebar navigation items
|       |
|       |-- pages/                    # Route pages
|       |   |-- Dashboard.jsx         # Landing page with graph preview + quick actions
|       |   |-- Upload.jsx            # Upload zip or GitHub URL
|       |   |-- Graph.jsx             # Full-screen 3D graph wrapper
|       |   |-- Flowchart.jsx         # Full-screen 2D flowchart wrapper
|       |   |-- Chat.jsx              # Chat interface wrapper
|       |   |-- BlastRadius.jsx       # Blast radius analysis wrapper
|       |
|       |-- components/
|           |-- UploadDropzone.jsx    # Drag-and-drop zip + GitHub URL input
|           |-- BlastRadiusPanel.jsx  # Entity search + hop config + results
|           |
|           |-- chat/
|           |   |-- ChatPanel.jsx     # Chat UI with messages, evidence sidebar,
|           |   |                     #   Deep Agent panel integration
|           |   |-- CodeViewer.jsx    # Modal code viewer with line numbers,
|           |   |                     #   copy, and diff toggle
|           |   |-- DeepAgentPanel.jsx # Plan display, modified files list,
|           |   |                     #   GitHub push & download buttons
|           |   |-- GitHubPush.jsx    # GitHub push dialog (repo URL, token,
|           |                         #   commit message, branch)
|           |
|           |-- graph/
|           |   |-- Graph3D.jsx       # Three.js force-directed 3D graph (504 lines)
|           |   |                     #   Custom physics, node coloring, selection,
|           |   |                     #   RED/GREEN highlight support
|           |   |-- GraphFocus.jsx    # Wraps Graph3D with search, legend, inspector,
|           |                         #   zoom controls, code viewer integration
|           |
|           |-- flowchart/
|           |   |-- FlowchartView.jsx # React Flow 2D tiered flowchart with
|           |   |                     #   highlight support and code viewer
|           |   |-- FlowchartNode.jsx # Custom node: icon, color, metadata,
|           |   |                     #   RED/GREEN highlight override
|           |   |-- FlowchartEdge.jsx # Custom animated edge with label + color
|           |
|           |-- layout/
|           |   |-- AppShell.jsx      # Shell with sidebar + topbar + mobile drawer
|           |   |-- Sidebar.jsx       # Desktop icon sidebar + mobile nav
|           |   |-- Topbar.jsx        # Page title, stats pills
|           |
|           |-- ui/                   # Radix-based UI primitives
|               |-- badge.jsx
|               |-- button.jsx        # Includes "glow" variant
|               |-- card.jsx
|               |-- input.jsx
|               |-- scroll-area.jsx
|               |-- separator.jsx
|               |-- tabs.jsx
|               |-- textarea.jsx
|               |-- tooltip.jsx
```

---

## How It Works

### 1. Codebase Upload & Ingestion

Users can ingest a codebase through two methods:

- **Zip Upload** (`POST /api/upload`): Upload a `.zip` file containing the project. The `file_processor.py` extracts all text files with supported extensions (`.py`, `.sql`, `.js`, `.jsx`, `.ts`, `.tsx`, `.json`, `.md`) into a `Dict[str, str]` mapping file paths to their contents.

- **GitHub Import** (`POST /api/upload/github`): Provide a GitHub repository URL. The backend performs a shallow clone (`git clone --depth 1`), then reads supported files into the same dictionary format.

After reading, the file map is persisted in the **CodebaseStore** (in-memory) so the Deep Agent can later read and modify files.

### 2. Static Analysis & Entity Extraction

Two regex-based extractors run in parallel over the file map:

#### Backend Extractor (`backend_extractor.py`)
Parses Python and SQL files to extract:

| Entity Type | What It Captures |
|-------------|-----------------|
| **Module** | File path, language, line count |
| **Function** | Name, parameters, async flag, decorators, return type, docstring |
| **APIRoute** | HTTP method, path, handler function, response type (FastAPI decorators) |
| **Schema** | Pydantic/dataclass models with field names |
| **ORMModel** | SQLAlchemy models with table name, columns, relationships |
| **DBTable** | SQL CREATE TABLE with columns and data types |

Relationships extracted: `DEFINES`, `HANDLES_ROUTE`, `IMPORTS`, `CALLS`, `QUERIES_MODEL`, `USES_SCHEMA`, `MAPS_TO_TABLE`, `HAS_COLUMN`, `DEPENDS_ON`

#### Frontend Extractor (`frontend_extractor.py`)
Parses JavaScript/TypeScript/JSX/TSX files to extract:

| Entity Type | What It Captures |
|-------------|-----------------|
| **Module** | File path, exports list |
| **Component** | Function/arrow components with props, state variables, hooks |
| **Hook** | Custom hooks with parameters |
| **Context** | React.createContext providers |
| **Function** | Exported helper functions |
| **APICall** | fetch()/axios calls with HTTP method and URL |

Relationships extracted: `IMPORTS`, `EXPORTS`, `RENDERS`, `CALLS_API`, `USES_HOOK`, `USES_CONTEXT`, `CALLS`

The frontend extractor performs a **two-pass analysis**: first scanning all files to build global registries of components, hooks, and functions, then doing the main extraction pass with cross-file relationship resolution.

### 3. Graph Construction & Cross-Layer Linking

The `graph_builder.py` merges both extraction results:

1. **Deduplicates** nodes and edges by key
2. **Cross-layer linking**: Matches frontend `CALLS_API` edges to backend `HANDLES_ROUTE` edges by normalizing API route paths. Creates `SAME_ROUTE` and `RETURNS_DATA` edges connecting React components to their Python API handlers
3. **Prunes orphan nodes** (nodes with zero edges)
4. **Removes dangling edges** (edges pointing to non-existent nodes)

The result is a unified `GraphPayload` with nodes and edges spanning the entire stack.

### 4. Graph Storage

The `neo4j_service.py` handles persistence:

- **Neo4j Aura**: All nodes stored as `Entity` label with properties. All relationships stored as `REL` type with a `type` property
- **In-Memory Fallback**: If Neo4j credentials are missing or the connection fails, the service transparently falls back to an in-memory dictionary. This ensures the application works without a database

### 5. Visualization

#### 3D Interactive Graph (`Graph3D.jsx`)
- Custom **force-directed physics engine** implemented from scratch:
  - Repulsion: Inverse-square law between all node pairs (strength: 1200)
  - Attraction: Spring forces along edges (strength: 0.006, rest length: 18)
  - Center pull: Keeps the graph centered (strength: 0.001)
  - Velocity damping: 0.92 per frame
  - Auto-settles after 500 iterations when movement drops below threshold
- Nodes are colored spheres sized by degree (number of connections)
- Selection highlights the node and its neighbors, dimming everything else
- Hover tooltips show name, type, and file path
- Camera controls: orbit, zoom, pan via Three.js OrbitControls

**Color Palette:**
| Node Type | Color |
|-----------|-------|
| Component | `#38bdf8` (Cyan) |
| APIRoute | `#34d399` (Green) |
| Function | `#fb923c` (Orange) |
| Module | `#c084fc` (Purple) |
| DBTable | `#facc15` (Yellow) |
| ORMModel | `#fb7185` (Pink) |
| **Modified (Deep Agent)** | `#ef4444` (Red) |
| **Affected (Deep Agent)** | `#22c55e` (Green) |

#### 2D Tiered Flowchart (`FlowchartView.jsx`)
- Uses React Flow (`@xyflow/react`) with custom nodes and edges
- Organizes entities into **6 horizontal tiers** reflecting the architecture:
  ```
  Frontend (Components) -> API Layer -> Backend (Functions) -> Modules -> ORM -> Database
  ```
- Nodes sorted by degree within each tier (most connected first)
- Animated edges with flow indicators
- Sub-column wrapping for tiers with more than 8 nodes
- Click any node to inspect its properties, connections, and relationships

### 6. GraphRAG Chat

The `langchain_rag.py` service powers the chat:

1. User sends a question via the chat UI
2. The **query classifier** (in Deep Agent) determines if it's a general question or a code modification request
3. For **general questions**:
   - The graph is serialized into text context (max 120 nodes, 180 edges)
   - Conversation history (last 10 messages per session) is included
   - The question + context is sent to **Groq API** (Llama 3.3 70B, temperature 0.2)
   - The system prompt constrains the LLM to answer only from graph context
   - Response includes `highlight_node_keys` and `evidence` cards
4. **Fallback mode**: If the Groq API is unavailable, rule-based responses handle greetings, API route queries, and node/edge count questions

### 7. Deep Agent (AI Code Modification)

The `deep_agent.py` is the core intelligence for code updates. It operates as a multi-agent system:

```
User: "Add a logout endpoint to auth.py"
                    |
                    v
         +--------------------+
         | Query Classifier   |  --> "code_update"
         | (LLM + keyword     |
         |  fallback)         |
         +--------------------+
                    |
                    v
         +--------------------+
         | Planner Sub-Agent  |  --> JSON plan with steps
         | (LLM with graph    |      [{file_path, action, description}]
         |  context + files)  |
         +--------------------+
                    |
                    v
         +--------------------+
         | Code Executor      |  --> Modified file contents
         | Sub-Agent (per     |      (one LLM call per file)
         | step in plan)      |
         +--------------------+
                    |
                    v
         +--------------------+
         | Orchestrator       |  --> Apply changes to CodebaseStore
         | - Re-extract graph |      Re-ingest into Neo4j
         | - Compute RED/GREEN|      Return plan + highlights
         |   highlights       |
         +--------------------+
```

#### Sub-Agent Details:

**Query Classifier**: Uses Groq LLM with a classification prompt. Falls back to keyword matching (`add`, `update`, `fix`, `modify`, `create`, `delete`, `refactor`, `implement`, etc.).

**Planner Sub-Agent**: Receives the user request, the full dependency graph context, relevant file contents, and a list of all available files. Produces a structured JSON plan where each step targets one file with an action (`modify`, `create`, or `delete`).

**Code Executor Sub-Agent**: For each step, receives the current file content (if modifying), the task description, and related files for context. Outputs the complete updated file content.

**Orchestrator**:
1. Executes the plan step by step
2. Applies changes to the `CodebaseStore`
3. Re-runs both extractors on the modified codebase
4. Rebuilds the unified graph
5. Computes **updated_node_keys** (RED): nodes whose `file_path` matches a modified file
6. Computes **affected_node_keys** (GREEN): 2-hop blast radius from updated nodes, excluding the directly modified ones
7. Re-ingests the new graph into Neo4j
8. Returns the plan, modified file list, and highlight keys to the frontend

### 8. Blast Radius Analysis

Given an entity name and number of hops, the `blast_radius()` method in `neo4j_service.py`:

1. Finds all nodes whose name contains the search term (case-insensitive)
2. For each hop iteration, expands bidirectionally along all edges
3. Returns the full set of impacted nodes and edges

The frontend (`BlastRadiusPanel.jsx`) displays results as color-coded lists of impacted nodes and edges.

### 9. Code Viewer & GitHub Push

#### Code Viewer
- Clicking any node in the 3D graph or 2D flowchart reveals a **"View Code"** button in the inspector panel
- Clicking it fetches the file content from `GET /api/files/content/{path}` and opens a modal with:
  - Syntax-aware display with line numbers
  - Copy-to-clipboard button
  - Diff toggle to compare original vs. modified content (for Deep Agent changes)

#### GitHub Push
After the Deep Agent modifies code, users can push changes directly:
1. Click "Push to GitHub" in the Deep Agent panel
2. Enter: GitHub repo URL, personal access token, commit message, branch name
3. The backend clones the repo, creates the branch, applies all modifications, commits, and pushes
4. The token is passed via HTTP header and never stored

#### Codebase Download
Users can also download the entire updated codebase as a `.zip` file via `GET /api/files/download`.

---

## API Reference

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| `GET` | `/health` | Health check | - | `{status, neo4j_enabled, groq_enabled, groq_model, codebase_loaded, deep_agent_enabled}` |
| `POST` | `/api/upload` | Upload zip file | `multipart/form-data` (file) | `{total_nodes, total_edges, files_processed}` |
| `POST` | `/api/upload/github` | Import from GitHub | `{url: string}` | `{total_nodes, total_edges, files_processed}` |
| `GET` | `/api/graph` | Fetch full graph | - | `{nodes: [...], edges: [...]}` |
| `POST` | `/api/chat` | Chat / Deep Agent | `{question, session_id}` | General: `{answer, highlight_node_keys, evidence}` or Code Update: `{type, answer, plan, modified_files, updated_node_keys, affected_node_keys, summary, evidence}` |
| `POST` | `/api/blast-radius` | Blast radius analysis | `{entity_name, hops}` | `{impacted_nodes, impacted_edges}` |
| `GET` | `/api/files/list` | List all codebase files | - | `{files: [...]}` |
| `GET` | `/api/files/content/{path}` | Get file content | - | `{path, content, language}` |
| `GET` | `/api/files/modified` | Get modified files | - | `{modified_files: [...], deleted_files: [...]}` |
| `GET` | `/api/files/download` | Download codebase ZIP | - | `application/zip` |
| `POST` | `/api/files/push-github` | Push to GitHub | `{repo_url, commit_message, branch}` + `X-GitHub-Token` header | `{status, branch, message}` |

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- Git (for GitHub import and push features)

### Backend Setup

```bash
# Navigate to backend
cd backend

# Create and activate virtual environment
python3 -m venv ../venv
source ../venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env with your credentials (see Environment Variables below)

# Start the server
uvicorn main:app --host 127.0.0.1 --port 8010 --reload
```

### Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create .env file (optional - defaults to localhost:8010)
echo "VITE_API_BASE_URL=http://127.0.0.1:8010" > .env

# Start dev server
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend API at `http://127.0.0.1:8010`.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `NEO4J_URI` | No | Neo4j Aura connection URI (e.g., `neo4j+s://xxxx.databases.neo4j.io`). Falls back to in-memory if not set |
| `NEO4J_USERNAME` | No | Neo4j username (default: `neo4j`) |
| `NEO4J_PASSWORD` | No | Neo4j password |
| `GROQ_API_KEY` | No | Groq API key for LLM chat. Falls back to rule-based answers if not set |
| `GROQ_MODEL` | No | Groq model name (default: `llama-3.3-70b-versatile`) |
| `CORS_ORIGINS` | No | Comma-separated allowed origins (default: `http://localhost:5173,...5179`) |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_BASE_URL` | No | Backend API URL (default: `http://127.0.0.1:8010`) |

---

## Frontend Routes

| Path | Page | Description |
|------|------|-------------|
| `/` | Dashboard | Overview with graph preview, stats, and quick action cards |
| `/upload` | Upload | Drag-and-drop zip upload or GitHub URL import |
| `/graph` | 3D Graph | Full-screen interactive 3D force-directed graph |
| `/flowchart` | 2D Flowchart | Full-screen tiered architecture flowchart |
| `/chat` | Chat | GraphRAG chat with Deep Agent code modification |
| `/blast-radius` | Blast Radius | Entity impact analysis tool |

---

## Graph Node Types & Relationships

### Node Types
- `Module` -- A source file (Python, JS, TS, SQL)
- `Component` -- A React component (function or arrow)
- `Function` -- A Python function, custom hook, or exported helper
- `APIRoute` -- An HTTP endpoint (GET, POST, PUT, DELETE)
- `ORMModel` -- A SQLAlchemy / Django ORM model
- `DBTable` -- A database table (from SQL or ORM `__tablename__`)
- `DBColumn` -- A column in a database table
- `Schema` -- A Pydantic model or dataclass

### Edge Types
- `DEFINES` -- Module defines a Function/Model
- `EXPORTS` -- Module exports a Component/Hook
- `IMPORTS` -- Module imports from another module
- `RENDERS` -- Component renders a child Component
- `CALLS` -- Function calls another Function
- `CALLS_API` -- Frontend calls a backend API route
- `HANDLES_ROUTE` -- API route handled by a Function
- `SAME_ROUTE` -- Links FE and BE representations of the same route
- `RETURNS_DATA` -- Backend route returns data to frontend caller
- `DEPENDS_ON` -- FastAPI Depends() injection
- `USES_SCHEMA` -- Function uses a Pydantic schema
- `QUERIES_MODEL` -- Function references an ORM model
- `MAPS_TO_TABLE` -- ORM model maps to a DB table
- `HAS_COLUMN` -- Table has a column
- `HAS_RELATIONSHIP` -- ORM model has a relationship
- `USES_HOOK` -- Component uses a custom hook
- `USES_CONTEXT` -- Component uses a React context
