from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import analyze, clauses, chat, case

app = FastAPI(
    title="LexiAI - AI Legal Document Analysis Service",
    description="AI microservice for legal document analysis, clause detection, and RAG-based chat",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analyze.router, tags=["Document Analysis"])
app.include_router(clauses.router, tags=["Clause Detection"])
app.include_router(chat.router, tags=["RAG Chat"])
app.include_router(case.router, tags=["Case Summarization"])


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "LexiAI AI Service"}
