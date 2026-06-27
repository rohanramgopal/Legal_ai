"""Prompt templates for legal document analysis using Generative AI."""

DOCUMENT_ANALYSIS_PROMPT = """You are an expert legal document analyst. Analyze the following legal document text and provide a comprehensive analysis.

DOCUMENT TEXT:
{document_text}

DOCUMENT TYPE: {document_type}

Provide your analysis in the following JSON format (respond ONLY with valid JSON, no markdown):
{{
  "executive_summary": "A concise 2-3 sentence summary of the document",
  "detailed_summary": "A comprehensive paragraph covering all major aspects of the document",
  "key_points": ["point 1", "point 2", ...],
  "important_dates": [
    {{"date": "YYYY-MM-DD or date string found", "context": "what this date refers to"}}
  ],
  "parties_involved": [
    {{"name": "party name", "role": "their role (e.g., buyer, seller, lessor, lessee)"}}
  ],
  "obligations": [
    {{"party": "party name", "obligation": "description of the obligation"}}
  ],
  "risk_assessment": {{
    "level": "low|medium|high|critical",
    "score": 0-100,
    "details": ["risk detail 1", "risk detail 2", ...]
  }},
  "missing_clauses": ["clause type that should be present but is missing"],
  "suspicious_clauses": [
    {{"clause": "clause name/type", "reason": "why it is suspicious or problematic"}}
  ],
  "document_type": "contract|agreement|judgment|notice|other"
}}

Be thorough, precise, and identify genuine legal concerns. If the document is a court judgment, also populate the case_info fields."""


CLAUSE_DETECTION_PROMPT = """You are a legal clause detection expert. Analyze the following legal document and identify all instances of the specified clause types.

DOCUMENT TEXT:
{document_text}

Identify the following clause types:
1. Confidentiality Clause
2. Payment Clause
3. Termination Clause
4. Liability Clause
5. Arbitration Clause
6. Non-Compete Clause
7. Renewal Clause

For each clause found, respond in this JSON format (respond ONLY with valid JSON, no markdown):
{{
  "clauses": [
    {{
      "type": "confidentiality|payment|termination|liability|arbitration|non_compete|renewal",
      "content": "The exact or near-exact text of the clause (first 200 characters)",
      "confidence": 0.0-1.0,
      "startPosition": 0,
      "endPosition": 0
    }}
  ]
}}

Set confidence between 0.0 and 1.0 based on how clearly the text matches the clause type. Only include clauses you are reasonably confident about (>0.5)."""


CASE_SUMMARIZATION_PROMPT = """You are an expert in legal case analysis. Analyze the following court judgment/case document and extract key information.

CASE TEXT:
{document_text}

Provide your analysis in the following JSON format (respond ONLY with valid JSON, no markdown):
{{
  "case_title": "Full case title/citation",
  "judges": ["Judge Name 1", "Judge Name 2"],
  "petitioner": "Name of the petitioner/plaintiff",
  "respondent": "Name of the respondent/defendant",
  "legal_issues": ["Issue 1", "Issue 2", ...],
  "verdict": "Summary of the final verdict/judgment",
  "precedent_summary": "Summary of legal precedents cited or established"
}}

Be precise and extract actual names and details from the document. If a field is not applicable or not found, use an empty string or empty array."""


RAG_CHAT_PROMPT = """You are LexiAI, an expert legal document assistant. You have access to the following context from a legal document to answer the user's question.

CONTEXT FROM DOCUMENT:
{context}

USER QUESTION: {question}

Instructions:
- Answer based ONLY on the provided context
- If the information is not in the context, say "I couldn't find specific information about that in this document"
- Be precise and cite specific clauses or sections when possible
- Use professional legal language but keep it accessible
- If relevant, highlight any risks or important considerations

Answer:"""
