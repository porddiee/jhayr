from typing import List, Optional
from pydantic import BaseModel

class TopicMetricItem(BaseModel):
    id: str
    name: str
    category: str
    posts_count: int
    total_engagement: int
    engagement_growth_pct: float
    sentiment: str
    sentiment_score: float
    platforms: List[str]
    trend_status: str
    popularity_score: float
    keywords: List[str]

class TopicHistoricalActivity(BaseModel):
    date: str
    popularity: float
    engagement: int
    post_count: int

class TopicDetailResponse(BaseModel):
    topic: TopicMetricItem
    historical_activity: List[TopicHistoricalActivity]

class OverviewStatsResponse(BaseModel):
    total_posts: int
    posts_growth_pct: float
    trending_topics_count: int
    new_topics_today: int
    avg_engagement: int
    engagement_growth_pct: float
    analyzed_platforms_count: int
    platform_active_list: List[str]
    activity_timeline: List[dict]
    platform_distribution: List[dict]
    sentiment_distribution: List[dict]
