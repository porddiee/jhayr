# Social Media Trend Predictor 🚀

A full-stack web-based analytics and predictive machine learning platform that collects, analyzes, and monitors social media data from multiple platforms to identify trending topics, understand audience sentiment, analyze engagement, discover emerging topics, and predict popularity using machine learning.

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS, Lucide React, Recharts
- **Backend**: Python 3.13, FastAPI, Pydantic, REST APIs
- **Machine Learning**: Scikit-Learn, Pandas, NumPy, TF-IDF, K-Means Clustering, Sentiment Analysis, ARIMA/Prophet, Random Forest / XGBoost
- **Database & Auth**: Supabase PostgreSQL with Row Level Security (RLS)
- **Data Sources**: Reddit API, YouTube Data API, Kaggle Datasets & CSV Uploads

## Project Structure

```text
social-media-trend-predictor/
├── frontend/             # Next.js App Router frontend
├── backend/              # FastAPI application server
├── machine-learning/     # Preprocessing, ML models, clustering & prediction pipelines
├── database/             # Supabase / PostgreSQL schema, migrations, seed data
└── docs/                 # Architecture, DB schema, and API specifications
```

## Current Status: Phase 1 (Frontend & Architecture)
- Next.js 14+ App Router dashboard with dark SaaS aesthetic (navy/charcoal + violet accents).
- High-fidelity interactive views: Overview, Trending Topics, Trend Explorer, Predictions, Sentiment Analysis, Topic Discovery, Platform Analytics, Data Sources, Reports, and Settings.
- Ready for Phase 2: FastAPI Backend & Supabase Database integration.
