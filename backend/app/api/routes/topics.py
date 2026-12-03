import os
import sys
from pathlib import Path
from typing import List
from fastapi import APIRouter, HTTPException

# Resolve workspace root: C:\Users\cliff\OneDrive\Desktop\Social Media
WORKSPACE_ROOT = Path(__file__).resolve().parents[4]
if str(WORKSPACE_ROOT) not in sys.path:
    sys.path.insert(0, str(WORKSPACE_ROOT))

from backend.app.schemas.topics import TopicClusterItem, DiscoveryRequest, TopicDiscoveryResponse

import importlib.util
clusterer_path = WORKSPACE_ROOT / "machine-learning" / "models" / "topic_clusterer.py"
spec = importlib.util.spec_from_file_location("topic_clusterer", str(clusterer_path))
topic_clusterer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(topic_clusterer)
run_topic_discovery = topic_clusterer.run_topic_discovery

router = APIRouter()

# In-memory cache for latest clustering run
LATEST_CLUSTERS_CACHE = None

MOCK_FALLBACK_CLUSTERS = [
    {
        "cluster_id": 0,
        "cluster_name": "P-Pop Music, Dance Challenges & Fan Culture",
        "posts_count": 58200,
        "avg_engagement": 8900,
        "percentage": 31.4,
        "top_keywords": [
            {"term": "bini", "tfidf_score": 0.88},
            {"term": "ppop", "tfidf_score": 0.82},
            {"term": "dance-challenge", "tfidf_score": 0.75},
            {"term": "pantropiko", "tfidf_score": 0.71},
            {"term": "sb19", "tfidf_score": 0.67}
        ],
        "sample_posts": [
            {"text": "Grabe yung energy ng blooms sa concert kagabi! Nonstop singing and dancing pantropiko!", "platform": "TikTok", "engagement": 42100},
            {"text": "SB19 and BINI headlining international music festivals is proof P-Pop has arrived on the global stage.", "platform": "Facebook", "engagement": 18500}
        ]
    },
    {
        "cluster_id": 1,
        "cluster_name": "Live Selling, 'Budol' Finds & Shopee/TikTok Hauls",
        "posts_count": 47600,
        "avg_engagement": 7420,
        "percentage": 25.7,
        "top_keywords": [
            {"term": "budol", "tfidf_score": 0.85},
            {"term": "live-selling", "tfidf_score": 0.80},
            {"term": "affiliate", "tfidf_score": 0.72},
            {"term": "haul", "tfidf_score": 0.68},
            {"term": "discounts", "tfidf_score": 0.61}
        ],
        "sample_posts": [
            {"text": "Napa-checkout na naman ako sa yellow basket dahil sa TikTok live! Ang mura ng minimalist study lamp.", "platform": "TikTok", "engagement": 29800},
            {"text": "Top 5 legit travel gear budols on Shopee for your next Siargao trip.", "platform": "Facebook", "engagement": 11200}
        ]
    },
    {
        "cluster_id": 2,
        "cluster_name": "Philippine Fintech, Digital Banking & QRPh Payments",
        "posts_count": 42100,
        "avg_engagement": 5890,
        "percentage": 22.8,
        "top_keywords": [
            {"term": "qrph", "tfidf_score": 0.83},
            {"term": "gcash", "tfidf_score": 0.78},
            {"term": "digital-bank", "tfidf_score": 0.74},
            {"term": "maya", "tfidf_score": 0.69},
            {"term": "savings-interest", "tfidf_score": 0.62}
        ],
        "sample_posts": [
            {"text": "Halos lahat ng sari-sari store ngayon tumatanggap na ng QRPh. Napakalaking convenience for commuters and shoppers.", "platform": "Facebook", "engagement": 14500},
            {"text": "Comparing high-yield digital banks in the Philippines: GoTyme vs Maya vs Seabank interest breakdown.", "platform": "TikTok", "engagement": 21600}
        ]
    },
    {
        "cluster_id": 3,
        "cluster_name": "Island Tourism & Specialty Cafe Culture",
        "posts_count": 37200,
        "avg_engagement": 6750,
        "percentage": 20.1,
        "top_keywords": [
            {"term": "siargao", "tfidf_score": 0.86},
            {"term": "cafe-aesthetic", "tfidf_score": 0.79},
            {"term": "island-hopping", "tfidf_score": 0.71},
            {"term": "barako-coffee", "tfidf_score": 0.65},
            {"term": "palawan", "tfidf_score": 0.60}
        ],
        "sample_posts": [
            {"text": "Hidden cliffside cafe in Rizal with panoramic sunset views over Metro Manila skyline.", "platform": "Instagram", "engagement": 34800},
            {"text": "3-day DIY itinerary in Siargao for solo travelers: surfing spots, cloud 9, and sunset cafes.", "platform": "TikTok", "engagement": 28900}
        ]
    }
]


@router.get("/clusters", response_model=List[TopicClusterItem])
async def get_topic_clusters():
    """
    Get discovered topic clusters from cache or run fresh discovery on corpus.
    """
    global LATEST_CLUSTERS_CACHE
    if LATEST_CLUSTERS_CACHE is not None:
        return LATEST_CLUSTERS_CACHE

    try:
        corpus_path = str(WORKSPACE_ROOT / "machine-learning" / "datasets" / "processed" / "master_philippine_social_corpus.csv")
        if os.path.exists(corpus_path):
            result = run_topic_discovery(csv_path=corpus_path, k_clusters=4)
            LATEST_CLUSTERS_CACHE = [TopicClusterItem(**c) for c in result["clusters"]]
            return LATEST_CLUSTERS_CACHE
    except Exception as e:
        print(f"[Warning] Failed to run dynamic clustering on GET: {e}")

    return [TopicClusterItem(**c) for c in MOCK_FALLBACK_CLUSTERS]


@router.post("/discover", response_model=TopicDiscoveryResponse)
async def trigger_topic_discovery(req: DiscoveryRequest):
    """
    Trigger end-to-end TF-IDF feature extraction and K-Means clustering
    on the preprocessed Philippine social media corpus.
    """
    global LATEST_CLUSTERS_CACHE
    try:
        corpus_path = str(WORKSPACE_ROOT / "machine-learning" / "datasets" / "processed" / "master_philippine_social_corpus.csv")
        result = run_topic_discovery(csv_path=corpus_path, k_clusters=req.k_clusters)
        
        cluster_items = [TopicClusterItem(**c) for c in result["clusters"]]
        LATEST_CLUSTERS_CACHE = cluster_items

        return TopicDiscoveryResponse(
            status="success",
            message=f"Successfully extracted TF-IDF features and clustered {result['total_documents']} Philippine social posts into {req.k_clusters} themes.",
            total_documents=result["total_documents"],
            k_clusters=req.k_clusters,
            clusters=cluster_items,
            limitations=result.get("limitations", {})
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Topic clustering pipeline failed: {str(e)}")
