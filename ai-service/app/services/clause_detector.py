"""Clause detection service."""

import json
import logging
from typing import List, Dict, Any

import google.generativeai as genai
from app.config import settings
from app.utils.prompts import CLAUSE_DETECTION_PROMPT

logger = logging.getLogger(__name__)


def detect_clauses(text: str) -> List[Dict[str, Any]]:
    """Detect legal clauses in document text using Gemini AI."""
    if settings.gemini_api_key:
        genai.configure(api_key=settings.gemini_api_key)
    else:
        raise ValueError("GEMINI_API_KEY is not set")
    
    max_chars = 30000
    truncated_text = text[:max_chars] if len(text) > max_chars else text
    
    prompt = CLAUSE_DETECTION_PROMPT.format(document_text=truncated_text)
    
    try:
        model = genai.GenerativeModel(settings.gemini_model)
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.2,
                max_output_tokens=4096,
            )
        )
        
        response_text = response.text.strip()
        if response_text.startswith("```"):
            lines = response_text.split("\n")
            lines = lines[1:]
            if lines and lines[-1].strip() == "```":
                lines = lines[:-1]
            response_text = "\n".join(lines)
        
        result = json.loads(response_text)
        return result.get("clauses", [])
        
    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse clause detection response: {e}")
        return []
    except Exception as e:
        logger.error(f"Clause detection failed: {e}")
        raise
