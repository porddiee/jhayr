# Database Design: Social Media Trend Predictor

## 1. Relational Entity Schema

The database is built on **Supabase PostgreSQL** utilizing Row Level Security (RLS) and standardized foreign keys.

```
                    +-------------------+
                    |     profiles      |
                    +---------+---------+
                              | 1
                              |
                              | N
                    +---------v---------+
                    |   data_sources    |
                    +---------+---------+
                              | 1
                              |
                              | N
                    +---------v---------+
                    |     datasets      |
                    +---------+---------+
                              | 1
                              |
                              | N
                    +---------v---------+          +-------------------+
                    |   social_posts    +---------->      topics       |
                    +---------+---------+   N:1    +---------+---------+
                              | 1                            | 1
                              |                              |
                              | 1                            | N
                    +---------v---------+          +---------v---------+
                    | sentiment_results |          |   topic_metrics   |
                    +-------------------+          +---------+---------+
                                                             | 1
                                                             |
                                                             | N
                                                   +---------v---------+
                                                   |    predictions    |
                                                   +---------+---------+
                                                             | N
                                                             |
                                                             | 1
                                                   +---------v---------+
                                                   |    model_runs     |
                                                   +---------+---------+
                                                             | 1
                                                             |
                                                             | N
                                                   +---------v---------+
                                                   |   model_metrics   |
                                                   +-------------------+
```

## 2. Table Specifications

### 2.1 `profiles`
- `id` (UUID, PK, references `auth.users`)
- `full_name` (TEXT)
- `email` (TEXT UNIQUE)
- `institution` (TEXT)
- `role` (TEXT)
- `created_at` (TIMESTAMPTZ)
- `updated_at` (TIMESTAMPTZ)

### 2.2 `data_sources`
- `id` (UUID, PK)
- `user_id` (UUID, FK -> `profiles.id`)
- `name` (TEXT)
- `platform` (TEXT: 'Reddit' | 'YouTube' | 'CSV')
- `status` (TEXT: 'connected' | 'idle' | 'syncing' | 'rate_limited')
- `rate_limit_info` (JSONB)
- `credentials_vault_ref` (TEXT)
- `created_at` (TIMESTAMPTZ)

### 2.3 `datasets`
- `id` (UUID, PK)
- `source_id` (UUID, FK -> `data_sources.id`)
- `filename` (TEXT)
- `file_size` (BIGINT)
- `total_rows` (INTEGER)
- `valid_rows` (INTEGER)
- `duplicates_detected` (INTEGER)
- `missing_values_handled` (INTEGER)
- `created_at` (TIMESTAMPTZ)

### 2.4 `social_posts`
- `id` (UUID, PK)
- `dataset_id` (UUID, FK -> `datasets.id`)
- `topic_id` (UUID, FK -> `topics.id`, NULLABLE)
- `platform` (TEXT)
- `post_id_external` (TEXT)
- `content` (TEXT)
- `content_hash` (TEXT INDEX)
- `published_at` (TIMESTAMPTZ INDEX)
- `likes` (INTEGER DEFAULT 0)
- `comments` (INTEGER DEFAULT 0)
- `shares` (INTEGER DEFAULT 0)
- `views` (INTEGER DEFAULT 0)
- `engagement_score` (NUMERIC)
- `author_pseudonym` (TEXT NULLABLE)
- `created_at` (TIMESTAMPTZ)

### 2.5 `topics`
- `id` (UUID, PK)
- `name` (TEXT UNIQUE)
- `category` (TEXT)
- `cluster_id` (INTEGER)
- `keywords` (TEXT[])
- `created_at` (TIMESTAMPTZ)

### 2.6 `topic_metrics`
- `id` (UUID, PK)
- `topic_id` (UUID, FK -> `topics.id`)
- `snapshot_date` (DATE INDEX)
- `post_volume` (INTEGER)
- `total_engagement` (BIGINT)
- `growth_rate_pct` (NUMERIC)
- `popularity_score` (NUMERIC)
- `trend_status` (TEXT: 'emerging' | 'growing' | 'stable' | 'declining')

### 2.7 `sentiment_results`
- `id` (UUID, PK)
- `post_id` (UUID, FK -> `social_posts.id`)
- `polarity` (TEXT: 'positive' | 'negative' | 'neutral')
- `sentiment_score` (NUMERIC: -1.0 to 1.0)
- `keywords_extracted` (TEXT[])
- `confidence` (NUMERIC)
- `analyzed_at` (TIMESTAMPTZ)

### 2.8 `predictions`
- `id` (UUID, PK)
- `topic_id` (UUID, FK -> `topics.id`)
- `model_run_id` (UUID, FK -> `model_runs.id`)
- `target_date` (DATE)
- `horizon_days` (INTEGER: 7 | 30)
- `predicted_popularity` (NUMERIC)
- `confidence_lower` (NUMERIC)
- `confidence_upper` (NUMERIC)
- `classification` (TEXT: 'High' | 'Moderate' | 'Low')

### 2.9 `model_runs` & `model_metrics`
- Tracks training timestamps, model algorithm (`RandomForest`, `Prophet`, `ARIMA`), hyperparameters, and out-of-sample evaluation metrics (`mae`, `rmse`, `mape`, `baseline_mae`).
