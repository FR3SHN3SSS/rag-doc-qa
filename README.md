# DocMind — RAG Document Q&A

> Upload any PDF and have a conversation with it. Powered by LangChain, ChromaDB, and GPT-4o mini.

![Status](https://img.shields.io/badge/status-day%201%20scaffold-teal)
![Stack](https://img.shields.io/badge/stack-FastAPI%20%7C%20LangChain%20%7C%20React-blue)

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        DocMind                              │
│                                                             │
│  ┌──────────────┐     ┌─────────────────────────────────┐   │
│  │   React UI   │────▶│         FastAPI Backend          │   │
│  │  (Vite/SPA)  │     │                                 │   │
│  └──────────────┘     │  ┌───────────┐  ┌───────────┐  │   │
│                        │  │ LangChain │  │  ChromaDB │  │   │
│                        │  │   RAG     │──│  (vector  │  │   │
│                        │  │  chain    │  │   store)  │  │   │
│                        │  └─────┬─────┘  └───────────┘  │   │
│                        │        │                        │   │
│                        │  ┌─────▼─────┐                 │   │
│                        │  │  OpenAI   │                 │   │
│                        │  │ Embedding │                 │   │
│                        │  │  + LLM    │                 │   │
│                        │  └───────────┘                 │   │
│                        └─────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### RAG Pipeline (implemented Day 2+)

```
PDF Upload
   │
   ▼
PyPDF loader → Text chunks (1000 tokens, 200 overlap)
   │
   ▼
OpenAI text-embedding-3-small → Vectors
   │
   ▼
ChromaDB (persisted per session)
   │
   ▼
User question → Embed question → Top-K retrieval → LLM (GPT-4o mini)
   │
   ▼
Answer + source page references
```

---

## Quick Start

### Prerequisites
- Docker + Docker Compose
- OpenAI API key (needed from Day 2 onward)

### Run locally

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd rag-doc-qa

# 2. Set up environment
cp backend/.env.example backend/.env
# Edit backend/.env and add your OPENAI_API_KEY

# 3. Start everything (production build)
docker compose up --build

# OR for development with hot-reload:
docker compose -f docker-compose.dev.yml up --build
```

- Frontend: http://localhost:3000 (prod) or http://localhost:5173 (dev)
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

## Project Structure

```
rag-doc-qa/
├── backend/
│   ├── main.py          # FastAPI app + routes
│   ├── config.py        # Pydantic settings
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js          # Axios API client
│   │   ├── components/
│   │   │   ├── FileUpload.jsx
│   │   │   ├── ChatWindow.jsx
│   │   │   └── MessageBubble.jsx
│   │   └── hooks/
│   │       └── useChat.js
│   ├── index.html
│   ├── vite.config.js
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml       # Production
├── docker-compose.dev.yml   # Development (Vite HMR)
└── README.md
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/upload` | Upload PDF, returns `session_id` |
| POST | `/chat` | Ask a question about the document |
| DELETE | `/session/{id}` | Clear a session |

---

## 7-Day Build Roadmap

| Day | Focus | Key Commits |
|-----|-------|-------------|
| **Day 1** ✅ | Project scaffold | FastAPI stubs, React UI, Docker Compose, README |
| **Day 2** | RAG Pipeline | LangChain PDF loader, ChromaDB embeddings, real `/chat` |
| **Day 3** | Quality + UX | Source citations, page numbers, streaming responses |
| **Day 4** | Pinecone option | Swap ChromaDB → Pinecone, env flag to choose |
| **Day 5** | Auth + history | Session persistence, chat history, multi-doc support |
| **Day 6** | Deployment | AWS Lambda (Mangum) or Render, CI/CD via GitHub Actions |
| **Day 7** | Polish | Error handling, rate limiting, loading states, demo video |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Framer Motion |
| Backend | FastAPI, Python 3.11 |
| RAG Framework | LangChain |
| Vector Store | ChromaDB (local) / Pinecone (cloud) |
| Embeddings | OpenAI text-embedding-3-small |
| LLM | GPT-4o mini |
| Containerization | Docker, Docker Compose |
| Deployment | AWS Lambda + API Gateway or Render |

---

## Environment Variables

See `backend/.env.example` for all configurable options.

Key variables:
- `OPENAI_API_KEY` — required from Day 2
- `CHUNK_SIZE` — token size per text chunk (default: 1000)
- `CHUNK_OVERLAP` — overlap between chunks (default: 200)
- `TOP_K_RESULTS` — documents retrieved per query (default: 4)
- `LLM_MODEL` — OpenAI model (default: gpt-4o-mini)

---

*Built in public — daily commits, Day 1 through Day 7.*
