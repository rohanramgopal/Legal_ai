"""Document analysis service using Generative AI."""

import json
import logging
from typing import Dict, Any

import google.generativeai as genai
from app.config import settings
from app.utils.prompts import DOCUMENT_ANALYSIS_PROMPT

logger = logging.getLogger(__name__)


def _configure_genai():
    """Configure Google Generative AI."""
    if settings.gemini_api_key:
        genai.configure(api_key=settings.gemini_api_key)
    else:
        raise ValueError("GEMINI_API_KEY is not set")


def _parse_json_response(text: str) -> Dict[str, Any]:
    """Parse JSON from LLM response, handling markdown code blocks."""
    text = text.strip()
    # Remove markdown code block if present
    if text.startswith("```"):
        lines = text.split("\n")
        # Remove first and last lines (``` markers)
        lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        text = "\n".join(lines)
    
    return json.loads(text)


def analyze_document(text: str, document_type: str = "other") -> Dict[str, Any]:
    """Analyze a legal document using Gemini AI."""
    _configure_genai()
    
    # Truncate text if too long (Gemini has token limits)
    max_chars = 30000
    truncated_text = text[:max_chars] if len(text) > max_chars else text
    
    prompt = DOCUMENT_ANALYSIS_PROMPT.format(
        document_text=truncated_text,
        document_type=document_type
    )
    
    try:
        model = genai.GenerativeModel(settings.gemini_model)
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.3,
                max_output_tokens=4096,
            )
        )
        
        result = _parse_json_response(response.text)
        
        # Ensure all required fields exist
        defaults = {
            "executive_summary": "",
            "detailed_summary": "",
            "key_points": [],
            "important_dates": [],
            "parties_involved": [],
            "obligations": [],
            "risk_assessment": {"level": "low", "score": 0, "details": []},
            "missing_clauses": [],
            "suspicious_clauses": [],
            "document_type": document_type
        }
        
        for key, default in defaults.items():
            if key not in result:
                result[key] = default
        
        return result
        
    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse AI response as JSON: {e}")
        raise ValueError(f"AI response was not valid JSON: {e}")
    except Exception as e:
        logger.error(f"Document analysis failed: {e}")
        raise
