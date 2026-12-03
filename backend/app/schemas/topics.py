from typing import List, Dict
from pydantic import BaseModel

class KeywordWeight(BaseModel):
    term: str
    tfidf_score: float

class SamplePostItem(BaseModel):
    text: str
    platform: str
    engagement: int

class TopicClusterItem(BaseModel):
    cluster_id: int
    cluster_name: str = ""
    posts_count: int
    avg_engagement: int
    percentage: float
    top_keywords: List[KeywordWeight]
    sample_posts: List[SamplePostItem]

class DiscoveryRequest(BaseModel):
    k_clusters: int = 4
    max_features: int = 3000
    sublinear_tf: bool = True

class TopicDiscoveryResponse(BaseModel):
    status: str
    message: str
    total_documents: int
    k_clusters: int
    clusters: List[TopicClusterItem]
    limitations: Dict[str, str] = {}
