from pydantic import BaseModel
from typing import List, Optional


class DateInfo(BaseModel):
    date: str
    context: str


class PartyInfo(BaseModel):
    name: str
    role: str


class ObligationInfo(BaseModel):
    party: str
    obligation: str


class RiskAssessment(BaseModel):
    level: str  # low, medium, high, critical
    score: float
    details: List[str]


class SuspiciousClause(BaseModel):
    clause: str
    reason: str


class ClauseInfo(BaseModel):
    type: str
    content: str
    confidence: float
    startPosition: Optional[int] = 0
    endPosition: Optional[int] = 0


class CaseInfo(BaseModel):
    caseTitle: str = ""
    judges: List[str] = []
    petitioner: str = ""
    respondent: str = ""
    legalIssues: List[str] = []
    verdict: str = ""
    precedentSummary: str = ""


class AnalysisResponse(BaseModel):
    extracted_text: str
    executive_summary: str
    detailed_summary: str
    key_points: List[str]
    important_dates: List[DateInfo]
    parties_involved: List[PartyInfo]
    obligations: List[ObligationInfo]
    risk_assessment: RiskAssessment
    missing_clauses: List[str]
    suspicious_clauses: List[SuspiciousClause]
    clauses: List[ClauseInfo]
    case_info: CaseInfo
    document_type: str


class ChatRequest(BaseModel):
    question: str
    document_text: str
    document_id: str


class ChatResponse(BaseModel):
    answer: str
    sources: List[dict] = []
