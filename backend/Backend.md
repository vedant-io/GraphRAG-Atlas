# Polyglot Dependency Mapper - Backend Documentation

This document provides a comprehensive overview of the `backend/` codebase, its architecture, data flow, and individual component responsibilities.

---

## 🏗️ Architecture Overview

The backend is built with **FastAPI** and serves as a GraphRAG (Retrieval-Augmented Generation) system. It maps dependencies across frontend and backend codebases, stores them in a **Neo4j** graph database, and uses **LLMs (Groq/Llama 3)** to answer questions or perform code modifications.

### Core Tech Stack
- **Framework:** FastAPI
- **Database:** Neo4j (Graph storage)
- **AI/LLM:** Groq (Llama 3 models) via LangChain/OpenAI SDK
- **Data Modeling:** Pydantic
- **Extraction:** Custom Regex-based static analysis

---

## 🔄 System Flow

1.  **Ingestion:** User uploads a `.zip` or provides a GitHub URL (`routers/upload.py`).
2.  **Processing:** `file_processor.py` reads files into an in-memory `CodebaseStore`.
3.  **Extraction:**
    - `frontend_extractor.py` scans JS/TS for components, hooks, and API calls.
    - `backend_extractor.py` scans Python for routes, functions, and ORM models.
4.  **Graph Construction:** `graph_builder.py` links the two layers (e.g., matching a React `fetch('/api/data')` to a FastAPI `@router.get('/api/data')`).
5.  **Storage:** The graph is ingested into Neo4j via `neo4j_service.py`.
6.  **Querying:**
    - **General RAG:** `langchain_rag.py` answers architectural questions using graph context.
    - **Deep Agent:** `deep_agent.py` plans and executes codebase modifications.

---

## 📂 File-by-File Deep Dive

### 📍 Root Files

#### `main.py`
The entry point.
- Initializes the FastAPI app.
- Configures **CORS** middleware.
- Attaches global services (Neo4j, RAG, CodebaseStore, DeepAgent) to `app.state`.
- Includes all API routers.

#### `config.py`
Configuration management.
- Uses `pydantic-settings` or `dotenv` to load environment variables (Neo4j credentials, API keys, CORS origins).

#### `requirements.txt`
Dependencies: `fastapi`, `neo4j`, `langchain`, `openai`, `uvicorn`, etc.

---

### 🤖 `agents/` (Static Analysis)

#### `backend_extractor.py`
Uses complex regex patterns to extract Python entities:
- **Modules:** File-level nodes.
- **Functions:** Includes parameters, decorators, and return types.
- **APIRoutes:** Detects FastAPI decorators (`@app.get`, etc.).
- **ORMModels:** Detects SQLAlchemy/SQLModel classes, columns, and relationships.
- **SQL Tables:** Parses `CREATE TABLE` statements.
- **Relationships:** Links functions to the models they query and other functions they call.

#### `frontend_extractor.py`
Analyzes JS/JSX/TS/TSX files:
- **Components:** Functional and arrow components, their props, and state variables.
- **Hooks:** Built-in (`useState`) and custom hooks.
- **API Calls:** Detects `fetch`, `axios`, and template literal URLs.
- **Linkage:** Tracks which components render which children and which hooks they consume.

#### `graph_builder.py`
The "Glue" of the system.
- Merges nodes and edges from both extractors.
- **Cross-Layer Matching:** It normalizes API paths (e.g., `/api/users/${id}` -> `/api/users/{param}`) to connect frontend calls to backend handlers via `SAME_ROUTE` and `RETURNS_DATA` edges.
- Prunes orphan nodes to keep the graph clean.

#### `schemas.py`
Centralized Pydantic models for the entire system (`NodeEntity`, `EdgeEntity`, `ChatRequest`, `DeepAgentResponse`, etc.).

---

### 🛣️ `routers/` (API Endpoints)

#### `upload.py`
Handles project ingestion. Orchestrates the flow from raw files to Neo4j ingestion.
- `POST /api/upload`: Handles `.zip` files.
- `POST /api/upload/github`: Clones repos.

#### `chat.py`
The primary interface for the AI.
- `POST /api/chat`: Classifies if a query is a "General Question" (sent to `GraphRAGService`) or a "Code Modification Request" (sent to `DeepAgentService`).

#### `graph.py`
- `GET /api/graph`: Returns the entire graph structure (nodes/edges) for 3D visualization.

#### `blast_radius.py`
- `POST /api/blast-radius`: Calculates the "impact area" of a change by traversing the graph `n` hops from a starting entity.

#### `files.py`
Utility endpoints for file exploration:
- List files, get content (with language detection), and download the modified codebase.
- **GitHub Integration:** `push_to_github` clones, branches, commits, and pushes agent-made changes.

---

### 🛠️ `services/` (Core Logic)

#### `neo4j_service.py`
Handles all Cypher queries.
- `ingest_graph`: Batch-creates nodes and relationships in Neo4j.
- `fetch_graph`: Retrieves the graph.
- **Fallback:** If Neo4j is unavailable, it reverts to an in-memory dictionary-based graph to keep the app functional.

#### `langchain_rag.py`
Provides RAG capabilities.
- Converts graph data into a text context for the LLM.
- Maintains session-based chat history.
- Performs "Highlighting": Identifies which nodes in the graph are relevant to the user's question.

#### `deep_agent.py`
A sophisticated multi-step agent:
1.  **Classifier:** Determines if the user wants to change code.
2.  **Planner:** Analyzes the graph and relevant files to create a JSON execution plan.
3.  **Executor:** Generates the actual code for each file in the plan.
4.  **Re-Extraction:** After code changes, it re-runs the extractors to update the graph in real-time.

#### `codebase_store.py`
Manages the files in memory.
- Tracks `original` vs `current` state to identify modified, new, or deleted files.
- Essential for the Deep Agent's "Draft" mode before a user commits changes.

#### `file_processor.py`
Asynchronous utilities to unzip files or clone GitHub repositories into the `CodebaseStore`.

---

## 🧠 Core Intelligence: The Graph Schema

- **Nodes:** `Module`, `Function`, `Component`, `APIRoute`, `ORMModel`, `DBTable`, `DBColumn`.
- **Relationships:**
    - `DEFINES`: Module -> Function/Component.
    - `CALLS`: Function -> Function.
    - `RENDERS`: Component -> Component.
    - `CALLS_API`: Frontend Component -> APIRoute.
    - `HANDLES_ROUTE`: APIRoute -> Backend Function.
    - `QUERIES_MODEL`: Function -> ORMModel.
    - `MAPS_TO_TABLE`: ORMModel -> DBTable.
