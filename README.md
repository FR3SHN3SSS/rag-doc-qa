# DocMind

A RAG-based document Q&A system. Upload a PDF and ask questions about it — the system retrieves the most relevant passages from your document and generates grounded answers with source references.

Built with FastAPI, LangChain, ChromaDB, and React.

---

## How it works

1. **Upload** — PDF is parsed and split into overlapping text chunks
2. **Embed** — Each chunk is converted to a vector using OpenAI's `text-embedding-3-small`
3. **Store** — Vectors are persisted in ChromaDB, keyed to your session
4. **Query** — Your question is embedded, top-K relevant chunks are retrieved, and GPT-4o mini generates an answer grounded in those chunks

```
PDF → PyPDF → Chunks → Embeddings → ChromaDB
                                         │
Question → Embed → Similarity Search ───┘
                         │
                    Top-K Chunks → GPT-4o mini → Answer + Sources
```

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Framer Motion |
| Backend | FastAPI, Python 3.11 |
| RAG | LangChain |
| Vector store | ChromaDB |
| Embeddings | OpenAI `text-embedding-3-small` |
| LLM | GPT-4o mini |
| Infra | Docker, Docker Compose |

---

## Getting started

### Prerequisites

- Docker and Docker Compose
- An OpenAI API key

### Run locally

```bash
git clone https://github.com/yourusername/rag-doc-qa.git
cd rag-doc-qa

cp backend/.env.example backend/.env
# Add your OPENAI_API_KEY to backend/.env

docker compose -f docker-compose.dev.yml up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API docs (Swagger) | http://localhost:8000/docs |

### Production build

```bash
docker compose up --build
# Frontend served at http://localhost:3000
```

---

## Configuration

All config is via environment variables. Copy `backend/.env.example` to `backend/.env`.

| Variable | Default | Description |
|---|---|---|
| `OPENAI_API_KEY` | — | Required |
| `LLM_MODEL` | `gpt-4o-mini` | OpenAI chat model |
| `EMBEDDING_MODEL` | `text-embedding-3-small` | Embedding model |
| `CHUNK_SIZE` | `1000` | Tokens per chunk |
| `CHUNK_OVERLAP` | `200` | Overlap between chunks |
| `TOP_K_RESULTS` | `4` | Chunks retrieved per query |
| `CHROMA_PERSIST_DIR` | `./chroma_db` | Vector store path |

---

## API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `POST` | `/upload` | Upload a PDF, returns `session_id` |
| `POST` | `/chat` | Send a question, get an answer + sources |
| `DELETE` | `/session/{id}` | Delete a session and its vectors |

---

## Project structure

```
rag-doc-qa/
├── backend/
│   ├── main.py          # FastAPI routes
│   ├── config.py        # Settings (pydantic-settings)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── components/
│   │   │   ├── FileUpload.jsx
│   │   │   ├── ChatWindow.jsx
│   │   │   └── MessageBubble.jsx
│   │   └── hooks/
│   │       └── useChat.js
│   ├── vite.config.js
│   └── Dockerfile
├── docker-compose.yml
└── docker-compose.dev.yml
```

---

## License

MIT
