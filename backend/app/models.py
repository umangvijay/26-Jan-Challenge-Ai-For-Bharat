"""
Pydantic models for request/response validation
"""

from pydantic import BaseModel, Field
from typing import Dict
from datetime import datetime


class NegotiateRequest(BaseModel):
    """Request model for /negotiate endpoint"""

    text: str = Field(..., min_length=1, max_length=1000)
    source_lang: str = Field(..., pattern="^(hi|en|ta|mr|bn)$")
    target_lang: str = Field(..., pattern="^(hi|en|ta|mr|bn)$")


class NegotiateResponse(BaseModel):
    """Response model for /negotiate endpoint"""

    translated_text: str
    sentiment_score: float = Field(..., ge=-1.0, le=1.0)
    celebration_flag: bool


class MarketRatesResponse(BaseModel):
    """Response model for /market-rates endpoint"""

    rates: Dict[str, float]
    timestamp: datetime
