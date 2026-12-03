# REST API Documentation: Social Media Trend Predictor

## 1. Base URL & Protocol
- **Base URL**: `http://localhost:8000/api/v1`
- **Data Format**: `application/json`
- **Authentication**: Bearer JWT (Supabase Auth token)

## 2. API Endpoints

### 2.1 Overview & Trends
- `GET /api/v1/overview/stats`
  - Returns global post counts, active topics, platform distributions, and 30-day activity timeline.
- `GET /api/v1/trends`
  - Parameters: `platform` (optional), `status` (optional), `sort_by` (optional), `search` (optional).
  - Returns list of detected trending topics with popularity scores and growth rates.
- `GET /api/v1/trends/{topic_id}`
  - Returns detailed single-topic historical trajectory and associated keywords.

### 2.2 Topic Discovery (TF-IDF & K-Means)
- `POST /api/v1/topics/discover`
  - Body: `{ "k_clusters": 4, "max_features": 5000, "ngram_range": [1, 2] }`
  - Runs clustering pipeline on unassigned post vectors and returns cluster assignments.
- `GET /api/v1/topics/clusters`
  - Returns cluster centroids, top TF-IDF keywords, and representative sample posts.

### 2.3 Sentiment Analysis
- `GET /api/v1/sentiment/summary`
  - Returns overall polarity distribution (positive, neutral, negative percentages).
- `GET /api/v1/sentiment/by-platform`
  - Returns sentiment percentages grouped by platform.
- `GET /api/v1/sentiment/by-topic`
  - Returns positive/negative polarity rankings.

### 2.4 Predictions & Forecasting
- `GET /api/v1/predictions/{topic_id}`
  - Parameters: `horizon` (7 or 30).
  - Returns forecasted score, classification, 95% confidence intervals, and evaluation metrics (MAE, RMSE, MAPE).
- `POST /api/v1/predictions/train`
  - Triggers model retraining on newly imported data using chronological 80/20 train/test split.

### 2.5 Ingestion & Data Sources
- `POST /api/v1/datasets/upload`
  - Multipart form upload for CSV files.
  - Automatically runs duplicate detection, schema validation, and null imputation.
- `GET /api/v1/datasets/preview`
  - Returns top rows and detected column mappings.
- `GET /api/v1/data-sources/status`
  - Returns status of Reddit and YouTube API connectors and quota usage.

### 2.6 Reports
- `POST /api/v1/reports/generate`
  - Body: `{ "type": "trend" | "prediction" | "sentiment", "format": "pdf" | "csv", "time_range": "30d" }`
  - Returns compiled report artifact reference and download link.
