from typing import List
from fastapi import APIRouter

router = APIRouter()

MOCK_PLATFORMS_DB = [
    {
        "platform": "Facebook",
        "post_volume": 84200,
        "total_engagement": 546000,
        "avg_engagement_rate": 6.5,
        "growth_rate_pct": 18.5,
        "sentiment_distribution": {"positive": 45, "negative": 23, "neutral": 32},
        "top_topics": [
            {"topic": "P-Pop Global Wave (BINI & SB19)", "volume": 18200, "engagement": 142000},
            {"topic": "Philippine Cashless Ecosystem (QRPh)", "volume": 16100, "engagement": 112000},
            {"topic": "AI Reskilling in PH BPO", "volume": 14400, "engagement": 98000}
        ],
        "status": "active"
    },
    {
        "platform": "TikTok",
        "post_volume": 62500,
        "total_engagement": 684000,
        "avg_engagement_rate": 10.9,
        "growth_rate_pct": 32.4,
        "sentiment_distribution": {"positive": 58, "negative": 13, "neutral": 29},
        "top_topics": [
            {"topic": "TikTok Live Selling 'Budol' Finds", "volume": 22800, "engagement": 284000},
            {"topic": "P-Pop Global Wave (BINI & SB19)", "volume": 18400, "engagement": 242000},
            {"topic": "Siargao & Palawan Sustainable Travel", "volume": 12100, "engagement": 158000}
        ],
        "status": "active"
    },
    {
        "platform": "Instagram",
        "post_volume": 38400,
        "total_engagement": 382000,
        "avg_engagement_rate": 9.9,
        "growth_rate_pct": 21.0,
        "sentiment_distribution": {"positive": 61, "negative": 11, "neutral": 28},
        "top_topics": [
            {"topic": "Siargao & Palawan Sustainable Travel", "volume": 14800, "engagement": 172000},
            {"topic": "Specialty Cafe & Local Coffee Farming", "volume": 12600, "engagement": 134000},
            {"topic": "P-Pop Global Wave (BINI & SB19)", "volume": 11000, "engagement": 112000}
        ],
        "status": "active"
    }
]

@router.get("", response_model=List[dict])
async def list_platforms():
    return MOCK_PLATFORMS_DB
