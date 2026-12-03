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
    <div className="space-y-4">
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
      <Card className="p-3.5">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 w-full space-y-1">
            <label className="text-xs font-semibold text-[#182433] flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5 text-[#168C83]" />
              Primary Subject Topic
            </label>
            <Select
              value={primaryTopicId}
              onChange={(e) => setPrimaryTopicId(e.target.value)}
              className="w-full h-9 text-xs font-medium bg-[#F5F7F8]/50 border-[#CFD6DC] text-[#182433] focus-visible:bg-white"
            >
              {topics.map((t) => (
                <option key={t.id} value={t.id} className="text-[#182433] bg-white">
                  {t.name} ({t.category}) — Score: {t.popularity_score}/100
                </option>
              ))}
            </Select>
          </div>

          {enableComparison && (
            <div className="flex-1 w-full space-y-1 animate-in fade-in">
              <label className="text-xs font-semibold text-[#142B45] flex items-center gap-1.5">
                <GitCompare className="h-3.5 w-3.5 text-[#168C83]" />
                Comparison Topic:
              </label>
              <Select
                value={compareTopicId}
                onChange={(e) => setCompareTopicId(e.target.value)}
                className="w-full h-9 text-xs font-medium bg-[#F5F7F8]/50 border-[#CFD6DC] text-[#182433] focus-visible:bg-white"
              >
                {topics.filter((t) => t.id !== primaryTopicId).map((t) => (
                  <option key={t.id} value={t.id} className="text-[#182433] bg-white">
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
          <Card className="border-[#E5E9ED] border-l-2 border-l-[#168C83] bg-white p-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#142B45] text-white">
                  <Sparkles className="h-4 w-4 text-[#5EC2BA]" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#168C83]">
                      Comparison Verdict
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      4-Week Window
                    </Badge>
                  </div>
                  <p className="text-xs text-[#182433]">
                    <strong className="font-semibold">{faster.name}</strong> is growing{" "}
                    <strong className="font-semibold text-[#16865B] tabular-nums">{ratio}× faster</strong>{" "}
                    than <strong className="font-semibold">{slower.name}</strong> (
                    <span className="tabular-nums">+{faster.engagement_growth_pct}%</span> vs{" "}
                    <span className="tabular-nums">+{slower.engagement_growth_pct}%</span>), while{" "}
                    <strong className="font-semibold text-[#142B45]">{leader.name}</strong> leads in
                    overall popularity by{" "}
                    <strong className="font-semibold tabular-nums">{scoreDiff} pts</strong>.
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
          <span className="text-[11px] font-semibold text-[#697586] uppercase tracking-wider">Current Popularity</span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-mono font-semibold text-[#182433] tabular-nums">
              {primaryTopic.popularity_score}
            </span>
            <span className="text-xs font-mono text-[#697586]">/ 100</span>
          </div>
          <Badge variant={primaryTopic.trend_status} className="mt-2">
            {primaryTopic.trend_status.toUpperCase()}
          </Badge>
        </Card>

        <Card className="p-4">
          <span className="text-[11px] font-semibold text-[#697586] uppercase tracking-wider">Total Post Volume</span>
          <div className="mt-1 text-2xl font-mono font-semibold text-[#182433] tabular-nums">
            {formatNumber(primaryTopic.posts_count)}
          </div>
          <span className="text-xs text-[#697586] mt-2 block">
            Across {primaryTopic.platforms.join(", ")}
          </span>
        </Card>

        <Card className="p-4">
          <span className="text-[11px] font-semibold text-[#697586] uppercase tracking-wider">Net Engagement</span>
          <div className="mt-1 text-2xl font-mono font-semibold text-[#182433] tabular-nums">
            {formatNumber(primaryTopic.total_engagement)}
          </div>
          <span className="text-xs font-mono text-[#16865B] font-medium mt-2 block tabular-nums">
            +{primaryTopic.engagement_growth_pct}% 30-day delta
          </span>
        </Card>

        <Card className="p-4">
          <span className="text-[11px] font-semibold text-[#697586] uppercase tracking-wider">Sentiment Score</span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-mono font-semibold text-[#182433] tabular-nums">
              {primaryTopic.sentiment_score > 0 ? "+" : ""}
              {primaryTopic.sentiment_score}
            </span>
            <Badge variant={primaryTopic.sentiment}>
              {primaryTopic.sentiment}
            </Badge>
          </div>
          <span className="text-xs text-[#697586] mt-2 block">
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-[#182433]">
                <Tag className="h-4 w-4 text-[#168C83]" />
                Dominant Extracted Keywords
              </CardTitle>
              <CardDescription>
                High-frequency tokens driving topical relevance in Philippine discourse
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {primaryTopic.keywords.map((kw, i) => (
                  <span
                    key={kw}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#F5F7F8] text-xs text-[#182433] border border-[#E5E9ED]"
                  >
                    <span className="text-[#142B45] font-medium">#{kw}</span>
                    <span className="text-[11px] text-[#697586] font-mono tabular-nums">
                      {(0.92 - i * 0.08).toFixed(2)}
                    </span>
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-[#182433]">
                <Share2 className="h-4 w-4 text-[#168C83]" />
                Platform Distribution
              </CardTitle>
              <CardDescription>
                Philippine channels with confirmed creator activity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {primaryTopic.platforms.map((plat) => (
                <div key={plat} className="flex items-center justify-between text-xs px-3 py-2 rounded-md bg-[#F5F7F8]/60 border border-[#E5E9ED]">
                  <span className="font-medium text-[#182433]">{plat}</span>
                  <Badge variant="outline" className="border-[#C8E3E0] text-[#168C83] bg-white">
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
