"""Case summarization router."""

import logging
from fastapi import APIRouter, UploadFile, File, HTTPException

from app.services.text_extractor import extract_text
from app.services.case_summarizer import summarize_case

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/summarize-case")
async def summarize_case_endpoint(file: UploadFile = File(...)):
    """Summarize a court judgment/case document."""
    try:
        file_bytes = await file.read()
        text = extract_text(file_bytes, file.filename)
        
        if not text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from document.")
        
        result = summarize_case(text)
        return {"case_info": result}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Case summarization error: {e}")
        raise HTTPException(status_code=500, detail=f"Case summarization failed: {str(e)}")
