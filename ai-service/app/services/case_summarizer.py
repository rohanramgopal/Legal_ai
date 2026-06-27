"""Court case/judgment summarization service."""

import json
import logging
from typing import Dict, Any

import google.generativeai as genai
from app.config import settings
from app.utils.prompts import CASE_SUMMARIZATION_PROMPT

logger = logging.getLogger(__name__)


def summarize_case(text: str) -> Dict[str, Any]:
    """Summarize a court judgment/case document."""
    if settings.gemini_api_key:
        genai.configure(api_key=settings.gemini_api_key)
    else:
        raise ValueError("GEMINI_API_KEY is not set")
    
    max_chars = 30000
    truncated_text = text[:max_chars] if len(text) > max_chars else text
    
    prompt = CASE_SUMMARIZATION_PROMPT.format(document_text=truncated_text)
    
    try:
        model = genai.GenerativeModel(settings.gemini_model)
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.2,
                max_output_tokens=2048,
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
        
        defaults = {
            "case_title": "", "judges": [], "petitioner": "",
            "respondent": "", "legal_issues": [], "verdict": "",
            "precedent_summary": ""
        }
        for key, default in defaults.items():
            if key not in result:
                result[key] = default
        
        return result
        
    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse case summarization response: {e}")
        return {
            "case_title": "", "judges": [], "petitioner": "",
            "respondent": "", "legal_issues": [], "verdict": "",
            "precedent_summary": ""
        }
    except Exception as e:
        logger.error(f"Case summarization failed: {e}")
        raise
