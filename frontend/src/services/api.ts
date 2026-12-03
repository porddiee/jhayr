import {
  MOCK_OVERVIEW_STATS,
  MOCK_ACTIVITY_TIMELINE,
  MOCK_PLATFORM_DISTRIBUTION,
  MOCK_SENTIMENT_DISTRIBUTION,
  MOCK_TOPICS,
  MOCK_PREDICTIONS,
  MOCK_SENTIMENT_DATA,
  MOCK_TOPIC_CLUSTERS,
  MOCK_PLATFORM_ANALYTICS,
  MOCK_DATA_SOURCES,
  MOCK_IMPORT_HISTORY,
  MOCK_REPORTS
} from "./mockData";
import { TopicMetric, PredictionMetric, SentimentAnalysisResult, TopicCluster, PlatformAnalytics, DataSource, ImportHistory, ReportItem } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function fetchWithFallback<T>(endpoint: string, fallbackData: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!res.ok) {
      console.warn(`API [${endpoint}] returned status ${res.status}. Falling back to cached state.`);
      return fallbackData;
    }
    return (await res.json()) as T;
  } catch {
    // Graceful offline fallback
    return fallbackData;
  }
}

export const api = {
  // Health & System
  async getHealth() {
    return fetchWithFallback("/health", { status: "local_mock", region: "PH" });
  },

  // Overview Statistics
  async getOverviewStats() {
    return fetchWithFallback("/api/v1/overview/stats", {
      total_posts: MOCK_OVERVIEW_STATS.totalPosts,
      posts_growth_pct: MOCK_OVERVIEW_STATS.postsGrowthPct,
      trending_topics_count: MOCK_OVERVIEW_STATS.trendingTopicsCount,
      new_topics_today: MOCK_OVERVIEW_STATS.newTopicsToday,
      avg_engagement: MOCK_OVERVIEW_STATS.avgEngagement,
      engagement_growth_pct: MOCK_OVERVIEW_STATS.engagementGrowthPct,
      analyzed_platforms_count: MOCK_OVERVIEW_STATS.analyzedPlatformsCount,
      platform_active_list: MOCK_OVERVIEW_STATS.platformActiveList as unknown as string[],
      activity_timeline: MOCK_ACTIVITY_TIMELINE,
      platform_distribution: MOCK_PLATFORM_DISTRIBUTION,
      sentiment_distribution: MOCK_SENTIMENT_DISTRIBUTION,
    });
  },

  // Trending Topics
  async getTrendingTopics(platform?: string, status?: string, search?: string): Promise<TopicMetric[]> {
    const query = new URLSearchParams();
    if (platform && platform !== "all") query.set("platform", platform);
    if (status && status !== "all") query.set("status", status);
    if (search) query.set("search", search);
    const qs = query.toString() ? `?${query.toString()}` : "";
    return fetchWithFallback<TopicMetric[]>(`/api/v1/trends${qs}`, MOCK_TOPICS);
  },

  // Live Philippine Trends Sync
  async syncLiveTrends(): Promise<{
    status: string;
    message: string;
    count: number;
    synced_at: string;
    topics: TopicMetric[];
  }> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/trends/sync-live`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      });
      if (res.ok) {
        return (await res.json());
      }
    } catch (e) {
      console.warn("Live sync error:", e);
    }
    return {
      status: "fallback",
      message: "Synced from local Philippine trend cache.",
      count: MOCK_TOPICS.length,
      synced_at: new Date().toLocaleTimeString(),
      topics: MOCK_TOPICS,
    };
  },

  // Predictions
  async getPredictions(): Promise<PredictionMetric[]> {
    return fetchWithFallback<PredictionMetric[]>("/api/v1/predictions", MOCK_PREDICTIONS);
  },

  // Sentiment Analysis
  async getSentimentSummary(): Promise<SentimentAnalysisResult> {
    return fetchWithFallback<SentimentAnalysisResult>("/api/v1/sentiment/summary", MOCK_SENTIMENT_DATA);
  },

  async analyzeTextSentiment(text: string): Promise<{
    text: string;
    score: number;
    label: string;
    positive_words: string[];
    negative_words: string[];
  }> {
    try {
      const res = await fetch("http://localhost:8000/api/v1/sentiment/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }
    return {
      text,
      score: 0.5,
      label: "positive",
      positive_words: ["sulit", "solid"],
      negative_words: [],
    };
  },

  // Topic Discovery Clusters
  async getTopicClusters(): Promise<TopicCluster[]> {
    return fetchWithFallback<TopicCluster[]>("/api/v1/topics/clusters", MOCK_TOPIC_CLUSTERS);
  },

  async triggerTopicDiscovery(k_clusters: number = 4): Promise<{
    status: string;
    message: string;
    total_documents: number;
    k_clusters: number;
    clusters: TopicCluster[];
    limitations: Record<string, string>;
  }> {
    try {
      const res = await fetch("http://localhost:8000/api/v1/topics/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ k_clusters }),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback below
    }
    return {
      status: "success",
      message: `Simulated clustering with k=${k_clusters}`,
      total_documents: 18,
      k_clusters,
      clusters: MOCK_TOPIC_CLUSTERS,
      limitations: {
        multilingual_code_switching: "Taglish (Tagalog-English) hybrid syntax requires continuous lexicon updating.",
        colloquial_slang: "Dynamic colloquial terms like 'budol' and 'dasurv' shift rapidly.",
        sarcasm_and_irony: "Distance to centroids cannot separate satire without transformer contexts.",
        sublinear_scaling: "Sublinear TF scaling suppresses duplicate spam."
      }
    };
  },

  // Platform Analytics
  async getPlatforms(): Promise<PlatformAnalytics[]> {
    return fetchWithFallback<PlatformAnalytics[]>("/api/v1/platforms", MOCK_PLATFORM_ANALYTICS);
  },

  // Data Sources & Ingestion
  async getDataSources(): Promise<DataSource[]> {
    return fetchWithFallback<DataSource[]>("/api/v1/datasets/sources", MOCK_DATA_SOURCES);
  },

  async getImportHistory(): Promise<ImportHistory[]> {
    return fetchWithFallback<ImportHistory[]>("/api/v1/datasets/history", MOCK_IMPORT_HISTORY);
  },

  // Reports
  async getReports(): Promise<ReportItem[]> {
    return fetchWithFallback<ReportItem[]>("/api/v1/reports", MOCK_REPORTS);
  },

  async generateReport(type: string, format: string, timeRange: string): Promise<ReportItem> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/reports/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, format, time_range: timeRange }),
      });
      if (res.ok) {
        return (await res.json()) as ReportItem;
      }
    } catch {}
    return {
      id: `rep-ph-${Date.now()}`,
      title: `Philippine ${timeRange} ${type} Executive Briefing`,
      type: type as ReportItem["type"],
      generated_at: "Just now",
      format: format as ReportItem["format"],
      size: format === "PDF" ? "2.4 MB" : "8.1 MB",
      records_analyzed: 185100,
    };
  },
};
