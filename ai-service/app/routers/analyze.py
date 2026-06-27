"""Document analysis router."""

import logging
from fastapi import APIRouter, UploadFile, File, Form, HTTPException

from app.services.text_extractor import extract_text
from app.services.document_analyzer import analyze_document
from app.services.clause_detector import detect_clauses
from app.services.case_summarizer import summarize_case

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/extract-text")
async def extract_text_endpoint(file: UploadFile = File(...)):
    """Extract text from an uploaded document."""
    try:
        file_bytes = await file.read()
        text = extract_text(file_bytes, file.filename)
        return {"extracted_text": text, "filename": file.filename}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Text extraction error: {e}")
        raise HTTPException(status_code=500, detail=f"Text extraction failed: {str(e)}")


@router.post("/analyze")
async def analyze_document_endpoint(
    file: UploadFile = File(...),
    document_type: str = Form("other")
):
    """Full document analysis: text extraction + AI analysis + clause detection."""
    try:
        file_bytes = await file.read()
        
        # Step 1: Extract text
        extracted_text = extract_text(file_bytes, file.filename)
        
        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="Could not extract any text from the document. The file may be empty or contain only images."
            )
        
        # Step 2: AI Analysis
        analysis_result = analyze_document(extracted_text, document_type)
        
        # Step 3: Clause Detection
        clauses_result = detect_clauses(extracted_text)
        
        # Step 4: Case Summarization (for judgments)
        case_info = {}
        if document_type == "judgment":
            case_info = summarize_case(extracted_text)
        
        # Combine results
        result = {
            "extracted_text": extracted_text,
            **analysis_result,
            "clauses": clauses_result,
            "case_info": {
                "caseTitle": case_info.get("case_title", ""),
                "judges": case_info.get("judges", []),
                "petitioner": case_info.get("petitioner", ""),
                "respondent": case_info.get("respondent", ""),
                "legalIssues": case_info.get("legal_issues", []),
                "verdict": case_info.get("verdict", ""),
                "precedentSummary": case_info.get("precedent_summary", "")
            }
        }
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Document analysis error: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
