import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.core.config import settings

# Import API routes
from backend.app.api.routes import (
    auth,
    overview,
    trends,
    predictions,
    sentiment,
    topics,
    platforms,
    datasets,
    reports
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("trendpredict.api")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Full-stack FastAPI backend for the Philippine Social Media Trend Predictor (Facebook, TikTok, Instagram)."
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication"])
app.include_router(overview.router, prefix=f"{settings.API_V1_STR}/overview", tags=["Overview"])
app.include_router(trends.router, prefix=f"{settings.API_V1_STR}/trends", tags=["Trending Topics"])
app.include_router(predictions.router, prefix=f"{settings.API_V1_STR}/predictions", tags=["Predictions & ML"])
app.include_router(sentiment.router, prefix=f"{settings.API_V1_STR}/sentiment", tags=["Sentiment Analysis"])
app.include_router(topics.router, prefix=f"{settings.API_V1_STR}/topics", tags=["Topic Discovery"])
app.include_router(platforms.router, prefix=f"{settings.API_V1_STR}/platforms", tags=["Platform Analytics"])
app.include_router(datasets.router, prefix=f"{settings.API_V1_STR}/datasets", tags=["Data Ingestion"])
app.include_router(reports.router, prefix=f"{settings.API_V1_STR}/reports", tags=["Reports"])

@app.get("/")
async def root():
    return {
        "project": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "online",
        "docs_url": "/docs",
        "scope": "Philippines (Facebook, TikTok, Instagram)"
    }

@app.get("/health")
@app.get(f"{settings.API_V1_STR}/health")
async def health_check():
    return {
        "status": "healthy",
        "database": "ready",
        "region": "PH",
        "version": settings.VERSION
    }
