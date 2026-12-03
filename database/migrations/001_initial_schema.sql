-- ====================================================================
-- PHILIPPINE SOCIAL MEDIA TREND PREDICTOR: SUPABASE POSTGRESQL SCHEMA
-- Migration: 001_initial_schema.sql
-- ====================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE (Linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    institution TEXT DEFAULT 'Department of Computer Engineering',
    role TEXT DEFAULT 'Researcher',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. DATA SOURCES TABLE
CREATE TABLE IF NOT EXISTS public.data_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('Facebook', 'TikTok', 'Instagram', 'CSV')),
    status TEXT NOT NULL DEFAULT 'connected' CHECK (status IN ('connected', 'syncing', 'idle', 'rate_limited', 'error')),
    rate_limit_info TEXT,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. DATASETS TABLE
CREATE TABLE IF NOT EXISTS public.datasets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID REFERENCES public.data_sources(id) ON DELETE SET NULL,
    filename TEXT NOT NULL,
    file_size_bytes BIGINT DEFAULT 0,
    total_rows INTEGER DEFAULT 0,
    valid_rows INTEGER DEFAULT 0,
    duplicates_detected INTEGER DEFAULT 0,
    missing_values_handled INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Completed' CHECK (status IN ('Completed', 'Processing', 'Failed')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TOPICS TABLE
CREATE TABLE IF NOT EXISTS public.topics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    cluster_id INTEGER DEFAULT 0,
    keywords TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. SOCIAL POSTS TABLE (Normalized Across Facebook, TikTok, Instagram)
CREATE TABLE IF NOT EXISTS public.social_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dataset_id UUID REFERENCES public.datasets(id) ON DELETE SET NULL,
    topic_id UUID REFERENCES public.topics(id) ON DELETE SET NULL,
    platform TEXT NOT NULL CHECK (platform IN ('Facebook', 'TikTok', 'Instagram', 'CSV')),
    post_id_external TEXT NOT NULL,
    content TEXT NOT NULL,
    content_hash TEXT NOT NULL,
    published_at TIMESTAMPTZ NOT NULL,
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    shares INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0,
    engagement_score NUMERIC DEFAULT 0,
    region TEXT DEFAULT 'Philippines',
    language TEXT DEFAULT 'Taglish',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TOPIC METRICS TABLE (Historical Trajectory & Velocity)
CREATE TABLE IF NOT EXISTS public.topic_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    topic_id UUID REFERENCES public.topics(id) ON DELETE CASCADE,
    snapshot_date DATE NOT NULL,
    post_volume INTEGER DEFAULT 0,
    total_engagement BIGINT DEFAULT 0,
    engagement_growth_pct NUMERIC DEFAULT 0,
    sentiment_score NUMERIC DEFAULT 0,
    popularity_score NUMERIC DEFAULT 0 CHECK (popularity_score >= 0 AND popularity_score <= 100),
    trend_status TEXT DEFAULT 'emerging' CHECK (trend_status IN ('emerging', 'growing', 'stable', 'declining')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. SENTIMENT RESULTS TABLE
CREATE TABLE IF NOT EXISTS public.sentiment_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES public.social_posts(id) ON DELETE CASCADE,
    polarity TEXT NOT NULL CHECK (polarity IN ('positive', 'negative', 'neutral')),
    sentiment_score NUMERIC NOT NULL CHECK (sentiment_score >= -1.0 AND sentiment_score <= 1.0),
    keywords_extracted TEXT[] DEFAULT '{}',
    confidence NUMERIC DEFAULT 1.0,
    analyzed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. MODEL RUNS TABLE
CREATE TABLE IF NOT EXISTS public.model_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_name TEXT NOT NULL,
    model_type TEXT NOT NULL, -- e.g., 'RandomForest', 'Prophet', 'ARIMA', 'KMeans'
    hyperparameters JSONB DEFAULT '{}',
    training_sample_size INTEGER DEFAULT 0,
    evaluation_split TEXT DEFAULT 'Chronological 80/20 train/test split',
    trained_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. MODEL METRICS TABLE
CREATE TABLE IF NOT EXISTS public.model_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_run_id UUID REFERENCES public.model_runs(id) ON DELETE CASCADE,
    mae NUMERIC NOT NULL,
    rmse NUMERIC NOT NULL,
    mape NUMERIC NOT NULL,
    baseline_mae NUMERIC NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. PREDICTIONS TABLE
CREATE TABLE IF NOT EXISTS public.predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    topic_id UUID REFERENCES public.topics(id) ON DELETE CASCADE,
    model_run_id UUID REFERENCES public.model_runs(id) ON DELETE SET NULL,
    target_date DATE NOT NULL,
    horizon_days INTEGER NOT NULL CHECK (horizon_days IN (7, 30)),
    predicted_popularity NUMERIC NOT NULL,
    confidence_lower NUMERIC NOT NULL,
    confidence_upper NUMERIC NOT NULL,
    predicted_engagement BIGINT DEFAULT 0,
    expected_growth_pct NUMERIC DEFAULT 0,
    classification TEXT NOT NULL CHECK (classification IN ('High', 'Moderate', 'Low')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. IMPORT HISTORY TABLE
CREATE TABLE IF NOT EXISTS public.import_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    filename TEXT NOT NULL,
    imported_at TIMESTAMPTZ DEFAULT NOW(),
    total_rows INTEGER DEFAULT 0,
    valid_rows INTEGER DEFAULT 0,
    duplicates_detected INTEGER DEFAULT 0,
    missing_values_handled INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Completed' CHECK (status IN ('Completed', 'Processing', 'Failed'))
);

-- ====================================================================
-- PERFORMANCE INDEXES
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_social_posts_published_at ON public.social_posts (published_at DESC);
CREATE INDEX IF NOT EXISTS idx_social_posts_platform ON public.social_posts (platform);
CREATE INDEX IF NOT EXISTS idx_social_posts_content_hash ON public.social_posts (content_hash);
CREATE INDEX IF NOT EXISTS idx_social_posts_topic_id ON public.social_posts (topic_id);
CREATE INDEX IF NOT EXISTS idx_topic_metrics_date ON public.topic_metrics (snapshot_date DESC);
CREATE INDEX IF NOT EXISTS idx_topic_metrics_topic_id ON public.topic_metrics (topic_id);
CREATE INDEX IF NOT EXISTS idx_predictions_topic_date ON public.predictions (topic_id, target_date);
CREATE INDEX IF NOT EXISTS idx_sentiment_results_post_id ON public.sentiment_results (post_id);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topic_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sentiment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.model_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.model_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_history ENABLE ROW LEVEL SECURITY;

-- 1. Profiles: Users can view and edit their own profile
CREATE POLICY "Users can manage their own profile"
    ON public.profiles
    FOR ALL
    USING (auth.uid() = id);

-- 2. Data Sources: Users can manage their own data sources
CREATE POLICY "Users can manage own data sources"
    ON public.data_sources
    FOR ALL
    USING (auth.uid() = user_id);

-- 3. Public read policies for analytics & trends tables
CREATE POLICY "Public read for topics"
    ON public.topics FOR SELECT USING (true);

CREATE POLICY "Public read for topic_metrics"
    ON public.topic_metrics FOR SELECT USING (true);

CREATE POLICY "Public read for predictions"
    ON public.predictions FOR SELECT USING (true);

CREATE POLICY "Public read for model evaluation"
    ON public.model_metrics FOR SELECT USING (true);

CREATE POLICY "Public read for social posts"
    ON public.social_posts FOR SELECT USING (true);

CREATE POLICY "Public read for sentiment results"
    ON public.sentiment_results FOR SELECT USING (true);

CREATE POLICY "Public read for import history"
    ON public.import_history FOR SELECT USING (true);
