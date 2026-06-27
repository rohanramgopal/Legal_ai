"""RAG (Retrieval-Augmented Generation) engine for document Q&A."""

import logging
import os
from typing import Dict, List, Any, Optional

import google.generativeai as genai
from app.config import settings
from app.utils.prompts import RAG_CHAT_PROMPT

logger = logging.getLogger(__name__)

# In-memory store for document chunks (simple approach for single-process)
_document_chunks: Dict[str, List[str]] = {}


def _chunk_text(text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
    """Split text into overlapping chunks."""
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunk = text[start:end]
        if chunk.strip():
            chunks.append(chunk.strip())
        start += chunk_size - overlap
    return chunks


def _find_relevant_chunks(question: str, chunks: List[str], top_k: int = 5) -> List[str]:
    """Find the most relevant chunks for a question using keyword matching.
    
    For production, this would use FAISS with embeddings. This is a simpler
    keyword-based approach that works without heavy dependencies.
    """
    question_lower = question.lower()
    question_words = set(question_lower.split())
    
    # Remove common stop words
    stop_words = {'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'but',
                  'in', 'with', 'to', 'for', 'of', 'not', 'no', 'can', 'did', 'do',
                  'does', 'has', 'have', 'had', 'will', 'would', 'could', 'should',
                  'what', 'where', 'when', 'how', 'why', 'who', 'this', 'that',
                  'these', 'those', 'there', 'are', 'was', 'were', 'be', 'been',
                  'being', 'it', 'its', 'any', 'about', 'if'}
    
    keywords = question_words - stop_words
    
    scored_chunks = []
    for chunk in chunks:
        chunk_lower = chunk.lower()
        score = sum(1 for word in keywords if word in chunk_lower)
        # Bonus for exact phrase match
        if question_lower in chunk_lower:
            score += 5
        scored_chunks.append((score, chunk))
    
    # Sort by score descending
    scored_chunks.sort(key=lambda x: x[0], reverse=True)
    
    return [chunk for score, chunk in scored_chunks[:top_k] if score > 0]


def index_document(document_id: str, text: str):
    """Index a document's text for retrieval."""
    chunks = _chunk_text(text, settings.chunk_size, settings.chunk_overlap)
    _document_chunks[document_id] = chunks
    logger.info(f"Indexed document {document_id}: {len(chunks)} chunks")


def chat_with_document(question: str, document_text: str, document_id: str) -> Dict[str, Any]:
    """Answer a question about a document using RAG."""
    if settings.gemini_api_key:
        genai.configure(api_key=settings.gemini_api_key)
    else:
        raise ValueError("GEMINI_API_KEY is not set")
    
    # Index document if not already indexed
    if document_id not in _document_chunks:
        index_document(document_id, document_text)
    
    chunks = _document_chunks.get(document_id, [])
    
    # Find relevant chunks
    relevant_chunks = _find_relevant_chunks(question, chunks)
    
    if not relevant_chunks:
        # Fall back to using the first few chunks
        relevant_chunks = chunks[:3]
    
    context = "\n\n---\n\n".join(relevant_chunks)
    
    prompt = RAG_CHAT_PROMPT.format(
        context=context,
        question=question
    )
    
    try:
        model = genai.GenerativeModel(settings.gemini_model)
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.3,
                max_output_tokens=2048,
            )
        )
        
        sources = [{"text": chunk[:200], "page": i + 1} for i, chunk in enumerate(relevant_chunks[:3])]
        
        return {
            "answer": response.text,
            "sources": sources
        }
        
    except Exception as e:
        logger.error(f"RAG chat failed: {e}")
        raise
