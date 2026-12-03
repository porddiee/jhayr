from typing import List, Dict, Any
from pydantic import BaseModel

class SentimentOverall(BaseModel):
    positive_pct: float
    negative_pct: float
    neutral_pct: float
    total_analyzed: int
    sentiment_index: float

class SentimentPlatformItem(BaseModel):
    platform: str
    positive: float
    negative: float
    neutral: float

class SentimentTopicItem(BaseModel):
    topic: str
    positive: float
    negative: float
    neutral: float
    score: float

class RankedSentimentTopic(BaseModel):
    topic: str
    score: float
    dominant_keywords: List[str]

class SentimentSummaryResponse(BaseModel):
    overall: SentimentOverall
    by_platform: List[SentimentPlatformItem]
    by_topic: List[SentimentTopicItem]
    sentiment_over_time: List[dict]
    most_positive: List[RankedSentimentTopic]
    most_negative: List[RankedSentimentTopic]

class SingleTextAnalysisRequest(BaseModel):
    text: str

class SingleTextAnalysisResponse(BaseModel):
    text: str
    score: float
    label: str
    positive_words: List[str]
    negative_words: List[str]
