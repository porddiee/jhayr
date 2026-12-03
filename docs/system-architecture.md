# System Architecture: Philippine Social Media Trend Predictor

## 1. High-Level Architecture Overview

The **Philippine Social Media Trend Predictor** is a predictive analytics and machine learning platform tailored for **Facebook**, **Instagram**, and **TikTok** within the Philippine cultural and linguistic sphere (Taglish, Filipino, and English).

```
                      +-----------------------------------+
                      |      PH Social Ingestion          |
                      |  - Meta Graph API (Facebook)      |
                      |  - Instagram Graph API            |
                      |  - TikTok Research API (PH)       |
                      |  - Local Taglish CSV Archives     |
                      +-----------------+-----------------+
                                        |
                                        v
                      +-----------------------------------+
                      |   Taglish Preprocessing & NLP     |
                      |  - Content deduplication & hashes |
                      |  - Tagalog & English tokenization |
                      |  - Standardized metrics schema    |
                      +-----------------+-----------------+
                                        |
                 +----------------------+----------------------+
                 |                                             |
                 v                                             v
+---------------------------------+           +---------------------------------+
|   Philippine Topic Discovery    |           |    Taglish Sentiment Analysis   |
|  - TF-IDF Vectorizer (EN + TL)  |           |  - Taglish Colloquial Lexicon   |
|  - K-Means Cluster Quantization |           |  - Positive / Negative / Neutral|
+----------------+----------------+           +----------------+----------------+
                 |                                             |
                 +----------------------+----------------------+
                                        |
                                        v
                      +-----------------------------------+
                      |    Predictive Machine Learning    |
                      |  - Chronological 80/20 train/test |
                      |  - Payday / Holiday Seasonality   |
                      |  - Random Forest & Prophet        |
                      |  - Residual-based confidence bands|
                      +-----------------+-----------------+
                                        |
                                        v
                      +-----------------------------------+
                      |       Supabase PostgreSQL DB      |
                      |  - Row Level Security (RLS)       |
                      |  - Historical metrics & forecasts |
                      +-----------------+-----------------+
                                        |
                                        v
                      +-----------------------------------+
                      |         FastAPI Backend           |
                      |  - REST endpoints                 |
                      |  - Pydantic validation            |
                      +-----------------+-----------------+
                                        |
                                        v
                      +-----------------------------------+
                      |       Next.js 14 Frontend         |
                      |  - App Router & TypeScript        |
                      |  - Tailwind CSS & Dark SaaS Theme |
                      |  - Recharts Visualizations        |
                      +-----------------------------------+
```

## 2. Platforms & Focus
- **Facebook**: News publishers, community discussion groups, public page engagement.
- **TikTok**: Viral sounds, creator challenges, live selling ("budol"), youth trends.
- **Instagram**: Travel reels, cafe aesthetic, lifestyle, celebrity culture.
- **Regional Focus**: Strictly filtered to Philippines (`country=PH`, `lang=tl,en`).
