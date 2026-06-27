"""Clause detection router."""

import logging
from fastapi import APIRouter, UploadFile, File, HTTPException

from app.services.text_extractor import extract_text
from app.services.clause_detector import detect_clauses

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/detect-clauses")
async def detect_clauses_endpoint(file: UploadFile = File(...)):
    """Detect legal clauses in a document."""
    try:
        file_bytes = await file.read()
        text = extract_text(file_bytes, file.filename)
        
        if not text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from document.")
        
        clauses = detect_clauses(text)
        return {"clauses": clauses, "total": len(clauses)}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Clause detection error: {e}")
        raise HTTPException(status_code=500, detail=f"Clause detection failed: {str(e)}")
