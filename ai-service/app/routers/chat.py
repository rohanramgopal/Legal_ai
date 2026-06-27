"""RAG Chat router."""

import logging
from fastapi import APIRouter, HTTPException

from app.models.schemas import ChatRequest
from app.services.rag_engine import chat_with_document

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/chat")
async def chat_endpoint(request: ChatRequest):
    """Chat with a document using RAG."""
    try:
        if not request.question.strip():
            raise HTTPException(status_code=400, detail="Question is required.")
        
        if not request.document_text.strip():
            raise HTTPException(status_code=400, detail="Document text is required.")
        
        result = chat_with_document(
            question=request.question,
            document_text=request.document_text,
            document_id=request.document_id
        )
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")
