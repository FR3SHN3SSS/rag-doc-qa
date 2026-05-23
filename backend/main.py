"""
RAG Document Q&A — FastAPI Backend
Day 1: Project scaffold with stub endpoints.
Subsequent days will wire in LangChain, ChromaDB, and OpenAI embeddings.
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn

from config import settings

app = FastAPI(
    title="RAG Doc Q&A API",
    description="Upload PDFs and chat with them using retrieval-augmented generation.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── In-memory session store (replaced by ChromaDB in Day 2) ──────────────────
sessions: dict[str, dict] = {}


# ── Schemas ──────────────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    session_id: str
    question: str

class ChatResponse(BaseModel):
    answer: str
    sources: list[str] = []
    session_id: str

class UploadResponse(BaseModel):
    session_id: str
    filename: str
    page_count: Optional[int] = None
    message: str


# ── Routes ───────────────────────────────────────────────────────────────────

@app.get("/health")
def health_check():
    return {"status": "ok", "version": "0.1.0"}


@app.post("/upload", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    """
    Accept a PDF upload. 
    Day 1: validates file type and returns a session ID stub.
    Day 2: will parse PDF → chunk → embed → store in ChromaDB.
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    # Read file bytes (will be passed to LangChain loader in Day 2)
    contents = await file.read()
    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    # Generate a simple session ID (Day 2: use uuid + persist to vector store)
    import hashlib, time
    session_id = hashlib.md5(f"{file.filename}{time.time()}".encode()).hexdigest()[:12]
    sessions[session_id] = {"filename": file.filename, "ready": False}

    return UploadResponse(
        session_id=session_id,
        filename=file.filename,
        page_count=None,  # populated after PDF parsing (Day 2)
        message="File received. Embedding pipeline coming in Day 2.",
    )


@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """
    Answer a question about the uploaded document.
    Day 1: returns a placeholder response.
    Day 2: will run LangChain RetrievalQA chain against ChromaDB.
    """
    if req.session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found. Please upload a PDF first.")

    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    # Stub answer — replaced by LangChain RAG chain in Day 2
    answer = (
        f"[Day 1 stub] You asked: '{req.question}'. "
        "The RAG pipeline will be wired up in Day 2 with LangChain + ChromaDB."
    )

    return ChatResponse(
        answer=answer,
        sources=[],
        session_id=req.session_id,
    )


@app.delete("/session/{session_id}")
def clear_session(session_id: str):
    """Remove a session and its associated vector store data."""
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found.")
    del sessions[session_id]
    return {"message": f"Session {session_id} cleared."}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
