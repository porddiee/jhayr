export type PlatformType = 'Facebook' | 'Instagram' | 'TikTok';

export type TrendStatus = 'emerging' | 'growing' | 'stable' | 'declining';

export type SentimentType = 'positive' | 'negative' | 'neutral';

export type PotentialLevel = 'High' | 'Moderate' | 'Low';

export interface SocialPost {
  post_id: string;
  platform: PlatformType;
  content: string;
  published_at: string;
  topic: string;
  likes: number;
  comments: number;
  shares: number;
  views: number;
  engagement: number;
  sentiment: SentimentType;
  sentiment_score: number; // -1.0 to 1.0
  region?: string; // e.g., 'NCR', 'Cebu', 'Davao', 'Philippines'
  language?: 'Tagalog' | 'English' | 'Taglish';
  author?: string;
}

export interface TopicMetric {
  id: string;
  name: string;
  category: string;
  posts_count: number;
  total_engagement: number;
  engagement_growth_pct: number;
  sentiment: SentimentType;
  sentiment_score: number;
  platforms: PlatformType[];
  trend_status: TrendStatus;
  popularity_score: number; // 0 to 100
  keywords: string[];
  historical_activity: {
    date: string;
    popularity: number;
    engagement: number;
    post_count: number;
  }[];
}

export interface PredictionMetric {
  topic_id: string;
  topic_name: string;
  horizon_7d_score: number;
  horizon_30d_score: number;
  expected_growth_pct: number;
  predicted_engagement: number;
  trend_classification: PotentialLevel;
  confidence_interval: {
    lower_pct: number;
    upper_pct: number;
  };
  model_evaluation: {
    model_name: string;
    mae: number;
    rmse: number;
    mape: number;
    baseline_mae: number;
    training_sample_size: number;
    evaluation_split: string;
  };
  time_series: {
    date: string;
    actual?: number;
    forecast?: number;
    confidence_lower?: number;
    confidence_upper?: number;
  }[];
}

export interface SentimentAnalysisResult {
  overall: {
    positive_pct: number;
    negative_pct: number;
    neutral_pct: number;
    total_analyzed: number;
    sentiment_index: number; // -100 to +100
  };
  by_platform: {
    platform: PlatformType;
    positive: number;
    negative: number;
    neutral: number;
  }[];
  by_topic: {
    topic: string;
    positive: number;
    negative: number;
    neutral: number;
    score: number;
  }[];
  sentiment_over_time: {
    date: string;
    positive: number;
    negative: number;
    neutral: number;
  }[];
  most_positive: {
    topic: string;
    score: number;
    dominant_keywords: string[];
  }[];
  most_negative: {
    topic: string;
    score: number;
    dominant_keywords: string[];
  }[];
}

export interface TopicCluster {
  cluster_id: number;
  cluster_name: string;
  posts_count: number;
  avg_engagement: number;
  percentage: number;
  top_keywords: {
    term: string;
    tfidf_score: number;
  }[];
  sample_posts: {
    text: string;
    platform: PlatformType;
    engagement: number;
  }[];
}

export interface PlatformAnalytics {
  platform: PlatformType;
  post_volume: number;
  total_engagement: number;
  avg_engagement_rate: number;
  sentiment_distribution: {
    positive: number;
    negative: number;
    neutral: number;
  };
  top_topics: {
    topic: string;
    volume: number;
    engagement: number;
  }[];
  growth_rate_pct: number;
  status: 'active' | 'configured' | 'pending';
}

export interface DataSource {
  id: string;
  name: string;
  type: 'Facebook' | 'Instagram' | 'TikTok' | 'CSV';
  status: 'connected' | 'syncing' | 'idle' | 'rate_limited';
  total_records: number;
  last_sync: string;
  rate_limit_info: string;
  description: string;
}

export interface ImportHistory {
  id: string;
  filename: string;
  imported_at: string;
  total_rows: number;
  valid_rows: number;
  duplicates_detected: number;
  missing_values_handled: number;
  status: 'Completed' | 'Processing' | 'Failed';
}

export interface ReportItem {
  id: string;
  title: string;
  type: 'Trend Analysis' | 'Predictions' | 'Sentiment' | 'Platform Comparison';
  generated_at: string;
  format: 'PDF' | 'CSV';
  size: string;
  records_analyzed: number;
}
