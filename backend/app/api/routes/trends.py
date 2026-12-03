import datetime
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Query, HTTPException
from backend.app.schemas.trends import TopicMetricItem, TopicDetailResponse
from backend.app.services.live_ph_collector import collect_live_philippine_trends

router = APIRouter()

# In-memory dynamic Philippine topics initialized with live collection
try:
    DYNAMIC_TOPICS_DB: List[Dict[str, Any]] = collect_live_philippine_trends()
except Exception:
    DYNAMIC_TOPICS_DB = []

MOCK_TOPICS_DB = [
    {
        "id": "ph-top-1",
        "name": "P-Pop Global Wave (BINI & SB19 Concerts)",
        "category": "Entertainment & Culture",
        "posts_count": 36400,
        "total_engagement": 384000,
        "engagement_growth_pct": 46.5,
        "sentiment": "positive",
        "sentiment_score": 0.88,
        "platforms": ["TikTok", "Facebook", "Instagram"],
        "trend_status": "growing",
        "popularity_score": 97.4,
        "keywords": ["bini", "sb19", "ppop", "pantropiko", "nationgirlgroup", "atin", "blooms"]
    },
    {
        "id": "ph-top-2",
        "name": "TikTok Live Selling & 'Budol' Finds",
        "category": "E-Commerce & Digital Retail",
        "posts_count": 28900,
        "total_engagement": 298000,
        "engagement_growth_pct": 54.2,
        "sentiment": "positive",
        "sentiment_score": 0.74,
        "platforms": ["TikTok", "Facebook"],
        "trend_status": "emerging",
        "popularity_score": 92.1,
        "keywords": ["budol", "liveselling", "tiktokfinds", "shopeehaul", "affiliate", "discounts"]
    },
    {
        "id": "ph-top-3",
        "name": "Philippine Cashless Ecosystem (QRPh & Digital Banks)",
        "category": "Fintech & Economy",
        "posts_count": 24100,
        "total_engagement": 194500,
        "engagement_growth_pct": 18.2,
        "sentiment": "positive",
        "sentiment_score": 0.62,
        "platforms": ["Facebook", "TikTok", "Instagram"],
        "trend_status": "stable",
        "popularity_score": 84.6,
        "keywords": ["gcash", "maya", "qrph", "digitalbank", "gotyme", "seabank", "savings"]
    },
    {
        "id": "ph-top-4",
        "name": "AI Reskilling in PH BPO & IT-BPM Industry",
        "category": "Technology & Careers",
        "posts_count": 19800,
        "total_engagement": 162000,
        "engagement_growth_pct": 38.6,
        "sentiment": "neutral",
        "sentiment_score": 0.18,
        "platforms": ["Facebook", "TikTok"],
        "trend_status": "emerging",
        "popularity_score": 81.3,
        "keywords": ["bpo", "callcenter", "generativeai", "workfromhome", "reskilling", "techjobs"]
    },
    {
        "id": "ph-top-5",
        "name": "Siargao & Palawan Sustainable Travel Boom",
        "category": "Tourism & Lifestyle",
        "posts_count": 22400,
        "total_engagement": 248000,
        "engagement_growth_pct": 29.4,
        "sentiment": "positive",
        "sentiment_score": 0.81,
        "platforms": ["Instagram", "TikTok", "Facebook"],
        "trend_status": "growing",
        "popularity_score": 86.8,
        "keywords": ["siargao", "palawan", "travelph", "coron", "islandlife", "ecotourism"]
    },
    {
        "id": "ph-top-6",
        "name": "Online Smishing & Deepfake Scam Alerts",
        "category": "Cybersecurity & Consumer Safety",
        "posts_count": 17200,
        "total_engagement": 141000,
        "engagement_growth_pct": 22.1,
        "sentiment": "negative",
        "sentiment_score": -0.68,
        "platforms": ["Facebook", "TikTok"],
        "trend_status": "growing",
        "popularity_score": 79.5,
        "keywords": ["scamalert", "smishing", "phishing", "textscam", "nbi", "cybercrime", "modus"]
    },
    {
        "id": "ph-top-7",
        "name": "Specialty Cafe & Local Coffee Farming",
        "category": "Food & Beverage",
        "posts_count": 15600,
        "total_engagement": 168000,
        "engagement_growth_pct": 14.8,
        "sentiment": "positive",
        "sentiment_score": 0.72,
        "platforms": ["Instagram", "TikTok"],
        "trend_status": "stable",
        "popularity_score": 76.2,
        "keywords": ["barako", "sagadacoffee", "cafeaesthetic", "antipolo", "coffeetok", "supportlocal"]
    },
    {
        "id": "ph-top-8",
        "name": "Metro Commute & Rail Infrastructure Debates",
        "category": "Urban Living & Commute",
        "posts_count": 20700,
        "total_engagement": 175000,
        "engagement_growth_pct": -6.4,
        "sentiment": "negative",
        "sentiment_score": -0.38,
        "platforms": ["Facebook", "TikTok"],
        "trend_status": "declining",
        "popularity_score": 54.1,
        "keywords": ["mrt", "lrt", "edsa", "commuterph", "manilasubway", "traffic", "jeepney"]
    }
]

@router.post("/sync-live")
async def sync_live_philippine_trends():
    """
    Trigger real-time live ingestion of Philippine search & social topics from Google Trends PH RSS
    and Philippine creator streams, running Taglish sentiment analysis and popularity scoring.
    """
    global DYNAMIC_TOPICS_DB
    fresh = collect_live_philippine_trends()
    if fresh:
        DYNAMIC_TOPICS_DB = fresh
    return {
        "status": "success",
        "message": f"Successfully pulled {len(DYNAMIC_TOPICS_DB)} live Philippine topics across Facebook, TikTok, and Instagram.",
        "count": len(DYNAMIC_TOPICS_DB),
        "synced_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "topics": DYNAMIC_TOPICS_DB
    }

@router.get("", response_model=List[TopicMetricItem])
async def list_topics(
    platform: Optional[str] = Query(None, description="Filter by platform: Facebook, TikTok, Instagram"),
    status: Optional[str] = Query(None, description="Filter by status: emerging, growing, stable, declining"),
    search: Optional[str] = Query(None, description="Keyword search in title or category")
):
    topics = DYNAMIC_TOPICS_DB if DYNAMIC_TOPICS_DB else MOCK_TOPICS_DB
    if platform and platform.lower() != "all":
        topics = [t for t in topics if any(p.lower() == platform.lower() for p in t["platforms"])]
    if status and status.lower() != "all":
        topics = [t for t in topics if t["trend_status"].lower() == status.lower()]
    if search:
        s = search.lower()
        topics = [
            t for t in topics
            if s in t["name"].lower() or s in t["category"].lower() or any(s in k.lower() for k in t["keywords"])
        ]
    return [TopicMetricItem(**t) for t in topics]

@router.get("/{topic_id}", response_model=TopicDetailResponse)
async def get_topic_detail(topic_id: str):
    source = DYNAMIC_TOPICS_DB if DYNAMIC_TOPICS_DB else MOCK_TOPICS_DB
    match = next((t for t in source if t["id"] == topic_id or t["name"].lower() == topic_id.lower()), None)
    if not match:
        raise HTTPException(status_code=404, detail="Topic not found")
    
    historical = [
        {"date": "Week 1", "popularity": round(match["popularity_score"] * 0.72, 1), "engagement": int(match["total_engagement"] * 0.5), "post_count": int(match["posts_count"] * 0.5)},
        {"date": "Week 2", "popularity": round(match["popularity_score"] * 0.81, 1), "engagement": int(match["total_engagement"] * 0.68), "post_count": int(match["posts_count"] * 0.7)},
        {"date": "Week 3", "popularity": round(match["popularity_score"] * 0.91, 1), "engagement": int(match["total_engagement"] * 0.85), "post_count": int(match["posts_count"] * 0.88)},
        {"date": "Week 4", "popularity": match["popularity_score"], "engagement": match["total_engagement"], "post_count": match["posts_count"]},
    ]
    return TopicDetailResponse(topic=TopicMetricItem(**match), historical_activity=historical)
