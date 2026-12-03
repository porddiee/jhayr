from fastapi import APIRouter
from backend.app.schemas.trends import OverviewStatsResponse

router = APIRouter()

@router.get("/stats", response_model=OverviewStatsResponse)
async def get_overview_stats():
    from backend.app.api.routes.trends import DYNAMIC_TOPICS_DB, MOCK_TOPICS_DB
    topics = DYNAMIC_TOPICS_DB if DYNAMIC_TOPICS_DB else MOCK_TOPICS_DB

    total_posts = sum(t.get("posts_count", 0) for t in topics) or 185100
    total_eng = sum(t.get("total_engagement", 0) for t in topics) or 1340000
    avg_eng = int(total_eng / len(topics)) if topics else 7240

    pos_count = sum(1 for t in topics if t.get("sentiment") == "positive")
    neg_count = sum(1 for t in topics if t.get("sentiment") == "negative")
    total_cnt = max(1, len(topics))

    pos_pct = round((pos_count / total_cnt) * 100, 1)
    neg_pct = round((neg_count / total_cnt) * 100, 1)
    neu_pct = round(100.0 - pos_pct - neg_pct, 1)

    return OverviewStatsResponse(
        total_posts=total_posts,
        posts_growth_pct=26.4,
        trending_topics_count=len(topics),
        new_topics_today=min(len(topics), 8),
        avg_engagement=avg_eng,
        engagement_growth_pct=18.5,
        analyzed_platforms_count=3,
        platform_active_list=["Facebook", "TikTok", "Instagram"],
        activity_timeline=[
            {"date": "Day 1", "Facebook": 4200, "TikTok": 3100, "Instagram": 1900, "total": 9200},
            {"date": "Day 5", "Facebook": 4850, "TikTok": 3980, "Instagram": 2150, "total": 10980},
            {"date": "Day 10", "Facebook": 5420, "TikTok": 4890, "Instagram": 2420, "total": 12730},
            {"date": "Day 15", "Facebook": 6290, "TikTok": 5780, "Instagram": 2810, "total": 14880},
            {"date": "Day 20", "Facebook": 7140, "TikTok": 6910, "Instagram": 3200, "total": 17250},
            {"date": "Day 25", "Facebook": 8320, "TikTok": 8290, "Instagram": 3750, "total": 20360},
            {"date": "Day 30", "Facebook": 9640, "TikTok": 9820, "Instagram": 4440, "total": 23900},
        ],
        platform_distribution=[
            {"name": "Facebook", "value": int(total_posts * 0.44), "color": "#1877f2", "share": "44%"},
            {"name": "TikTok", "value": int(total_posts * 0.36), "color": "#008080", "share": "36%"},
            {"name": "Instagram", "value": int(total_posts * 0.20), "color": "#e1306c", "share": "20%"},
        ],
        sentiment_distribution=[
            {"name": "Positive (Natutuwa)", "value": int(total_posts * (pos_pct / 100)), "percentage": pos_pct, "color": "#10b981"},
            {"name": "Neutral (Impormasyon)", "value": int(total_posts * (neu_pct / 100)), "percentage": neu_pct, "color": "#64748b"},
            {"name": "Negative (Dismaya)", "value": int(total_posts * (neg_pct / 100)), "percentage": neg_pct, "color": "#f43f5e"},
        ]
    )
