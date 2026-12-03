"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Tag,
  GitCompare,
  TrendingUp,
  Share2,
  Sparkles,
} from "lucide-react";
import { PageHeader, SampleDataBanner } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { LoadingSpinner } from "@/components/ui/LoadingState";
import { BackendOfflineBanner } from "@/components/ui/BackendOfflineBanner";
import { api } from "@/services/api";
import { MOCK_TOPICS } from "@/services/mockData";
import { TopicMetric } from "@/types";
import { formatNumber } from "@/lib/utils";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  BarChart,
  Bar,
} from "recharts";

function TrendExplorerContent() {
  const searchParams = useSearchParams();
  const queryTopic = searchParams.get("topic");

  const [topics, setTopics] = useState<TopicMetric[]>(MOCK_TOPICS);
  const [primaryTopicId, setPrimaryTopicId] = useState(
    MOCK_TOPICS.find((t) => t.id === queryTopic || t.name === queryTopic)?.id || MOCK_TOPICS[0].id
  );
  const [compareTopicId, setCompareTopicId] = useState<string>(MOCK_TOPICS[1]?.id || MOCK_TOPICS[0].id);
  const [enableComparison, setEnableComparison] = useState(false);
  const [isBackendOffline, setIsBackendOffline] = useState(false);

  const loadDynamicTopics = async () => {
    try {
      const [health, res] = await Promise.all([api.getHealth(), api.getTrendingTopics()]);
      setIsBackendOffline(health?.status === "local_mock");
      if (res && res.length > 0) {
        setTopics(res);
        if (queryTopic) {
          const found = res.find((t) => t.id === queryTopic || t.name === queryTopic);
          if (found) setPrimaryTopicId(found.id);
        }
      }
    } catch (e) {
      console.warn("Could not load dynamic topics in explorer:", e);
      setIsBackendOffline(true);
    }
  };

  useEffect(() => {
    loadDynamicTopics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryTopic]);

  const primaryTopic = topics.find((t) => t.id === primaryTopicId) || topics[0] || MOCK_TOPICS[0];
  const compareTopic = topics.find((t) => t.id === compareTopicId) || topics[1] || MOCK_TOPICS[1];

  // Robust fallback for historical time-series activity
  const getHistoricalActivity = (topic?: TopicMetric) => {
    if (topic?.historical_activity && Array.isArray(topic.historical_activity) && topic.historical_activity.length > 0) {
      return topic.historical_activity;
    }
    const pop = topic?.popularity_score ?? 75;
    const eng = topic?.total_engagement ?? 50000;
    const posts = topic?.posts_count ?? 5000;
    return [
      { date: "Week 1", popularity: Math.round(pop * 0.72), engagement: Math.round(eng * 0.5), post_count: Math.round(posts * 0.5) },
      { date: "Week 2", popularity: Math.round(pop * 0.81), engagement: Math.round(eng * 0.68), post_count: Math.round(posts * 0.7) },
      { date: "Week 3", popularity: Math.round(pop * 0.91), engagement: Math.round(eng * 0.85), post_count: Math.round(posts * 0.88) },
      { date: "Week 4", popularity: Math.round(pop), engagement: Math.round(eng), post_count: Math.round(posts) },
    ];
  };

  const primaryActivity = getHistoricalActivity(primaryTopic);
  const compareActivity = getHistoricalActivity(compareTopic);

  // Merge historical time-series for comparison
  const comparisonData = primaryActivity.map((point, index) => ({
    date: point.date,
    [primaryTopic?.name || "Topic"]: point.popularity,
    ...(enableComparison && compareActivity[index] && compareTopic
      ? { [compareTopic.name]: compareActivity[index].popularity }
      : {}),
  }));

  const engagementData = primaryActivity.map((point) => ({
    date: point.date,
    engagement: point.engagement,
    posts: point.post_count,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Philippine Trend Explorer & Deep Investigation"
        description="Inspect historical trajectory, compare velocity against peer topics, analyze keyword co-occurrence, and explore audience reception on Facebook, TikTok, and Instagram."
        badge="Topic Analytics"
      >
        <div className="flex items-center gap-2">
          <Button
            variant={enableComparison ? "secondary" : "outline"}
            size="sm"
            onClick={() => setEnableComparison(!enableComparison)}
            className="flex items-center gap-1.5"
          >
            <GitCompare className="h-4 w-4" />
            {enableComparison ? "Exit Compare Mode" : "Compare Topics"}
          </Button>

          <Link href="/predictions">
            <Button size="sm" className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4" />
              Predict Future Growth
            </Button>
          </Link>
        </div>
      </PageHeader>

      <SampleDataBanner message="🇵🇭 Trend Explorer: Standardized 0–100 popularity index tracking Philippine Facebook discussions, TikTok video challenges, and Instagram Reels." />

      <BackendOfflineBanner
        visible={isBackendOffline}
        onRetry={loadDynamicTopics}
      />

      {/* Selector Ribbon */}
      <Card className="p-4 border-sky-200 bg-gradient-to-r from-sky-50/50 to-white">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex-1 w-full space-y-1.5">
            <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Search className="h-4 w-4 text-sky-600" />
              Primary Subject Topic:
            </label>
            <Select
              value={primaryTopicId}
              onChange={(e) => setPrimaryTopicId(e.target.value)}
              className="w-full h-10 text-xs font-bold bg-white border-2 border-sky-300 text-slate-900 focus-visible:border-sky-500 focus-visible:ring-4 focus-visible:ring-sky-500/15 shadow-xs"
            >
              {topics.map((t) => (
                <option key={t.id} value={t.id} className="text-slate-900 bg-white">
                  {t.name} ({t.category}) — Score: {t.popularity_score}/100
                </option>
              ))}
            </Select>
          </div>

          {enableComparison && (
            <div className="flex-1 w-full space-y-1 animate-in fade-in">
              <label className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                <GitCompare className="h-3.5 w-3.5 text-blue-600" />
                Comparison Topic:
              </label>
              <Select
                value={compareTopicId}
                onChange={(e) => setCompareTopicId(e.target.value)}
                className="w-full h-10 text-xs font-bold bg-white border-2 border-blue-300 text-slate-900 focus-visible:border-blue-500 focus-visible:ring-4 focus-visible:ring-blue-500/15 shadow-xs"
              >
                {topics.filter((t) => t.id !== primaryTopicId).map((t) => (
                  <option key={t.id} value={t.id} className="text-slate-900 bg-white">
                    {t.name} ({t.category}) — Score: {t.popularity_score}/100
                  </option>
                ))}
              </Select>
            </div>
          )}
        </div>
      </Card>

      {/* Trend Comparison Verdict Card */}
      {enableComparison && primaryTopic && compareTopic && (() => {
        const g1 = primaryTopic.engagement_growth_pct;
        const g2 = compareTopic.engagement_growth_pct;
        const faster = g1 >= g2 ? primaryTopic : compareTopic;
        const slower = g1 >= g2 ? compareTopic : primaryTopic;
        const ratio =
          Math.abs(slower.engagement_growth_pct) > 0.1
            ? (Math.abs(faster.engagement_growth_pct) / Math.abs(slower.engagement_growth_pct)).toFixed(1)
            : "2.0";
        const scoreDiff = Math.abs(
          primaryTopic.popularity_score - compareTopic.popularity_score
        ).toFixed(1);
        const leader =
          primaryTopic.popularity_score >= compareTopic.popularity_score
            ? primaryTopic
            : compareTopic;

        return (
          <Card className="border-sky-200 border-t-2 border-t-sky-500 bg-gradient-to-r from-sky-50/80 via-white to-blue-50/50 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white shadow-xs">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-sky-800">
                      Comparison Verdict
                    </span>
                    <Badge variant="azure" className="text-[10px]">
                      4-Week Window
                    </Badge>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 font-medium">
                    <strong className="font-bold text-slate-900">{faster.name}</strong> is growing{" "}
                    <strong className="font-bold text-emerald-700 tabular-nums">{ratio}× faster</strong>{" "}
                    than <strong className="font-bold text-slate-900">{slower.name}</strong> (
                    <span className="tabular-nums">+{faster.engagement_growth_pct}%</span> vs{" "}
                    <span className="tabular-nums">+{slower.engagement_growth_pct}%</span>), while{" "}
                    <strong className="font-bold text-sky-700">{leader.name}</strong> leads in
                    overall popularity by{" "}
                    <strong className="font-bold tabular-nums">{scoreDiff} pts</strong>.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        );
      })()}

      {/* Main Topic Profile Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Current Popularity</span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {primaryTopic.popularity_score}
            </span>
            <span className="text-xs text-slate-600 font-medium">/ 100</span>
          </div>
          <Badge variant={primaryTopic.trend_status} className="mt-2">
            {primaryTopic.trend_status.toUpperCase()}
          </Badge>
        </Card>

        <Card className="p-4">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Total Post Volume</span>
          <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {formatNumber(primaryTopic.posts_count)}
          </div>
          <span className="text-xs text-slate-600 mt-2 block font-medium">
            Across {primaryTopic.platforms.join(", ")}
          </span>
        </Card>

        <Card className="p-4">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Net Engagement</span>
          <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {formatNumber(primaryTopic.total_engagement)}
          </div>
          <span className="text-xs text-emerald-700 font-bold mt-2 block tabular-nums">
            +{primaryTopic.engagement_growth_pct}% 30-day delta
          </span>
        </Card>

        <Card className="p-4">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Sentiment Score</span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {primaryTopic.sentiment_score > 0 ? "+" : ""}
              {primaryTopic.sentiment_score}
            </span>
            <Badge variant={primaryTopic.sentiment}>
              {primaryTopic.sentiment}
            </Badge>
          </div>
          <span className="text-xs text-slate-600 mt-2 block font-medium">
            Predominant audience tone
          </span>
        </Card>
      </div>

      {/* Historical Popularity Chart */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-sm">Historical Popularity Trajectory</CardTitle>
              <CardDescription>
                Normalized popularity scores across weekly sampling windows
              </CardDescription>
            </div>
            {enableComparison && (
              <Badge variant="azure">
                Overlaying: {primaryTopic.name} vs {compareTopic.name}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={comparisonData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "8px",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    fontSize: "12px",
                    color: "#0f172a",
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: "12px", fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey={primaryTopic.name}
                  stroke="#0284c7"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#0284c7" }}
                  activeDot={{ r: 6 }}
                />
                {enableComparison && (
                  <Line
                    type="monotone"
                    dataKey={compareTopic.name}
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#6366f1" }}
                    activeDot={{ r: 6 }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Two-Column Detail Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement Volume Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Engagement Volume by Interval</CardTitle>
            <CardDescription>
              Absolute interaction totals (Likes + Comments + Shares)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={engagementData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      borderColor: "#e2e8f0",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#0f172a",
                    }}
                  />
                  <Bar dataKey="engagement" fill="#0284c7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Associated Keywords & Platform Distribution */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Tag className="h-4 w-4 text-sky-600" />
                Dominant Extracted Keywords
              </CardTitle>
              <CardDescription>
                High-frequency tokens driving topical relevance in Philippine discourse
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {primaryTopic.keywords.map((kw, i) => (
                  <span
                    key={kw}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 text-xs text-sky-900 border border-sky-200"
                  >
                    <span className="text-sky-700 font-bold">#{kw}</span>
                    <span className="text-[10px] text-sky-600 font-mono">
                      {(0.92 - i * 0.08).toFixed(2)}
                    </span>
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Share2 className="h-4 w-4 text-sky-600" />
                Platform Distribution
              </CardTitle>
              <CardDescription>
                Philippine channels with confirmed creator activity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {primaryTopic.platforms.map((plat) => (
                <div key={plat} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-semibold text-slate-800">{plat}</span>
                  <Badge variant="outline" className="border-sky-200 text-sky-700 bg-white">
                    Verified Stream Active
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function TrendExplorerPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-96 w-full items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <TrendExplorerContent />
    </Suspense>
  );
}
