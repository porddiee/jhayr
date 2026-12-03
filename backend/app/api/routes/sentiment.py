import os
import sys
from pathlib import Path
from typing import List
from fastapi import APIRouter, HTTPException

WORKSPACE_ROOT = Path(__file__).resolve().parents[4]
if str(WORKSPACE_ROOT) not in sys.path:
    sys.path.insert(0, str(WORKSPACE_ROOT))

import importlib.util
analyzer_path = WORKSPACE_ROOT / "machine-learning" / "models" / "sentiment_analyzer.py"
spec = importlib.util.spec_from_file_location("sentiment_analyzer", str(analyzer_path))
sentiment_analyzer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sentiment_analyzer)
run_sentiment_analysis = sentiment_analyzer.run_sentiment_analysis
TaglishSentimentAnalyzer = sentiment_analyzer.TaglishSentimentAnalyzer

from backend.app.schemas.sentiment import (
    SentimentSummaryResponse,
    SingleTextAnalysisRequest,
    SingleTextAnalysisResponse
)

router = APIRouter()

# In-memory cache for sentiment summary
LATEST_SENTIMENT_CACHE = None

MOCK_FALLBACK_SENTIMENT = {
    "overall": {
        "positive_pct": 52.0,
        "negative_pct": 18.0,
        "neutral_pct": 30.0,
        "total_analyzed": 185100,
        "sentiment_index": 34.0
    },
    "by_platform": [
        {"platform": "Facebook", "positive": 45.0, "negative": 23.0, "neutral": 32.0},
        {"platform": "TikTok", "positive": 58.0, "negative": 13.0, "neutral": 29.0},
        {"platform": "Instagram", "positive": 61.0, "negative": 11.0, "neutral": 28.0},
    ],
    "by_topic": [
        {"topic": "P-Pop Global Wave (BINI & SB19)", "positive": 79.0, "negative": 5.0, "neutral": 16.0, "score": 0.88},
        {"topic": "Siargao & Palawan Tourism", "positive": 72.0, "negative": 6.0, "neutral": 22.0, "score": 0.81},
        {"topic": "TikTok Live Selling 'Budol'", "positive": 65.0, "negative": 12.0, "neutral": 23.0, "score": 0.74},
        {"topic": "Specialty Cafe & Local Coffee", "positive": 64.0, "negative": 8.0, "neutral": 28.0, "score": 0.72},
        {"topic": "Cashless Ecosystem (QRPh)", "positive": 56.0, "negative": 14.0, "neutral": 30.0, "score": 0.62},
        {"topic": "AI Reskilling in PH BPO", "positive": 38.0, "negative": 28.0, "neutral": 34.0, "score": 0.18},
        {"topic": "Metro Commute & Rail Infrastructure", "positive": 22.0, "negative": 52.0, "neutral": 26.0, "score": -0.38},
        {"topic": "Online Smishing & Deepfake Scam Alerts", "positive": 11.0, "negative": 72.0, "neutral": 17.0, "score": -0.68},
    ],
    "sentiment_over_time": [
        {"date": "Wk 1", "positive": 46, "negative": 20, "neutral": 34},
        {"date": "Wk 2", "positive": 49, "negative": 19, "neutral": 32},
        {"date": "Wk 3", "positive": 51, "negative": 18, "neutral": 31},
        {"date": "Wk 4", "positive": 54, "negative": 17, "neutral": 29},
    ],
    "most_positive": [
        {"topic": "P-Pop Global Wave (BINI & SB19)", "score": 0.88, "dominant_keywords": ["proudpinoy", "ang galing", "bop", "stan", "lss"]},
        {"topic": "Siargao & Palawan Tourism", "score": 0.81, "dominant_keywords": ["ganda", "bucketlist", "healing", "solid", "presko"]},
        {"topic": "TikTok Live Selling 'Budol'", "score": 0.74, "dominant_keywords": ["sulit", "mura", "checkout", "worthit", "legit"]},
    ],
    "most_negative": [
        {"topic": "Online Smishing & Deepfake Scam Alerts", "score": -0.68, "dominant_keywords": ["scam", "modus", "ingat", "biktima", "nakaw"]},
        {"topic": "Metro Commute & Rail Debates", "score": -0.38, "dominant_keywords": ["hassle", "siksikan", "trapik", "late", "pagod"]},
    ]
}


@router.get("/summary", response_model=SentimentSummaryResponse)
async def get_sentiment_summary():
    """
    Get aggregated sentiment polarity metrics across topics, platforms, and timeline.
    """
    global LATEST_SENTIMENT_CACHE
    if LATEST_SENTIMENT_CACHE is not None:
        return LATEST_SENTIMENT_CACHE

    try:
        corpus_path = WORKSPACE_ROOT / "machine-learning" / "datasets" / "processed" / "master_philippine_social_corpus.csv"
        if corpus_path.exists():
            summary = run_sentiment_analysis(csv_path=str(corpus_path))
            if summary and "overall" in summary and summary["overall"].get("total_analyzed", 0) > 0:
                LATEST_SENTIMENT_CACHE = SentimentSummaryResponse(**summary)
                return LATEST_SENTIMENT_CACHE
    except Exception as e:
        print(f"[Warning] Failed to run dynamic sentiment analysis on GET: {e}")

    return SentimentSummaryResponse(**MOCK_FALLBACK_SENTIMENT)


@router.post("/analyze", response_model=SingleTextAnalysisResponse)
async def analyze_single_text(req: SingleTextAnalysisRequest):
    """
    Classify a single social post caption/comment using the Taglish sentiment model.
    """
    try:
        analyzer = TaglishSentimentAnalyzer()
        res = analyzer.analyze_text(req.text)
        return SingleTextAnalysisResponse(
            text=req.text,
            score=res["score"],
            label=res["label"],
            positive_words=res["positive_words"],
            negative_words=res["negative_words"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Sentiment classification failed: {str(e)}")
