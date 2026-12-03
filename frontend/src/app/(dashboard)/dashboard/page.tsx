"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Flame,
  TrendingUp,
  Share2,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  Star,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PageHeader, SampleDataBanner } from "@/components/layout/PageHeader";
import { ToastNotification } from "@/components/ui/ToastNotification";
import { BackendOfflineBanner } from "@/components/ui/BackendOfflineBanner";
import { CountUp } from "@/components/ui/CountUp";
import { api } from "@/services/api";
import {
  MOCK_OVERVIEW_STATS,
  MOCK_ACTIVITY_TIMELINE,
  MOCK_PLATFORM_DISTRIBUTION,
  MOCK_TOPICS,
} from "@/services/mockData";
import { TopicMetric } from "@/types";
import { formatNumber, getPlatformBadgeClass, cn } from "@/lib/utils";
import { useWatchlist } from "@/lib/watchlist";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function OverviewDashboardPage() {
  const [topics, setTopics] = useState<TopicMetric[]>(MOCK_TOPICS);
  const [stats, setStats] = useState(MOCK_OVERVIEW_STATS);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [isBackendOffline, setIsBackendOffline] = useState(false);
  const { pinnedIds, togglePin, isPinned } = useWatchlist();
  const [selectedPlatform, setSelectedPlatform] = useState<string>("all");
  const [visibleSeries, setVisibleSeries] = useState<{
    Facebook: boolean;
    TikTok: boolean;
    Instagram: boolean;
  }>({ Facebook: true, TikTok: true, Instagram: true });

  const toggleSeries = (key: "Facebook" | "TikTok" | "Instagram") => {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const loadData = async () => {
    try {
      const [health, fetchedTopics, fetchedStats] = await Promise.all([
        api.getHealth(),
        api.getTrendingTopics(),
        api.getOverviewStats(),
      ]);
      setIsBackendOffline(health?.status === "local_mock");
      if (fetchedTopics && fetchedTopics.length > 0) {
        setTopics(fetchedTopics);
      }
      if (fetchedStats) {
        setStats((prev) => ({
          ...prev,
          totalPosts: fetchedStats.total_posts || prev.totalPosts,
          trendingTopicsCount:
            fetchedStats.trending_topics_count ||
            fetchedTopics.length ||
            prev.trendingTopicsCount,
          avgEngagement: fetchedStats.avg_engagement || prev.avgEngagement,
        }));
      }
    } catch (e) {
      console.warn("Could not load overview dynamic data, using cached:", e);
      setIsBackendOffline(true);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSync = async () => {
    setIsSyncing(true);
    setSyncNotice(null);
    try {
      const res = await api.syncLiveTrends();
      if (res && res.topics && res.topics.length > 0) {
        setTopics(res.topics);
        setStats((prev) => ({
          ...prev,
          trendingTopicsCount: res.count,
        }));
        setSyncNotice(
          `🟢 Overview refreshed with ${res.count} live Philippine trends! (${res.synced_at})`
        );
      }
    } catch (e) {
      console.error("Failed to sync live feeds in overview:", e);
    } finally {
      setIsSyncing(false);
    }
  };

  const platformFilteredTopics = (
    selectedPlatform === "all"
      ? topics
      : topics.filter((t) =>
          t.platforms.some((p) => p.toLowerCase() === selectedPlatform.toLowerCase())
        )
  ).sort(
    (a, b) => (pinnedIds.includes(b.id) ? 1 : 0) - (pinnedIds.includes(a.id) ? 1 : 0)
  );

  const emergingTopics = platformFilteredTopics
    .filter((t) => t.trend_status === "emerging" || t.trend_status === "growing")
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Philippine Trend Intelligence Dashboard"
        description="Monitor what is currently trending across Facebook, TikTok, and Instagram in the Philippines with live engagement rankings and machine learning forecasts."
        badge={`${topics.length} Live PH Trends`}
      >
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSync}
            disabled={isSyncing}
            className="border-sky-300 text-sky-800 bg-sky-50 hover:bg-sky-100 font-bold flex items-center gap-1.5 shadow-xs"
          >
            <RefreshCw className={cn("h-4 w-4 text-sky-600", isSyncing && "animate-spin")} />
            {isSyncing ? "Syncing..." : "🔄 Sync Live Feeds"}
          </Button>
          <Link href="/trends">
            <Button variant="outline" size="sm" className="font-semibold">
              <Flame className="h-4 w-4 text-sky-600" />
              Browse All Trends
            </Button>
          </Link>
          <Link href="/predictions">
            <Button size="sm" className="font-bold">
              <TrendingUp className="h-4 w-4" />
              ML Predictions
            </Button>
          </Link>
        </div>
      </PageHeader>

      <ToastNotification
        title="Overview Synced"
        message={syncNotice}
        onClose={() => setSyncNotice(null)}
      />

      <BackendOfflineBanner
        visible={isBackendOffline}
        retrying={isSyncing}
        onRetry={loadData}
      />

      <SampleDataBanner message="🇵🇭 Philippine Social Media Intelligence: Unified monitoring across Facebook, TikTok, and Instagram. Standardized popularity scoring normalized for Philippine creator engagement." />

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total PH Social Posts"
          value={<CountUp value={stats.totalPosts} compact />}
          change={stats.postsGrowthPct}
          changeLabel="monthly growth"
          icon={FileText}
        />
        <StatCard
          title="Active PH Trends"
          value={<CountUp value={topics.length || stats.trendingTopicsCount} />}
          badge={`+${stats.newTopicsToday} new today`}
          icon={Flame}
        />
        <StatCard
          title="Avg Engagement / Post"
          value={<CountUp value={stats.avgEngagement} compact />}
          change={stats.engagementGrowthPct}
          changeLabel="vs last week"
          icon={TrendingUp}
        />
        <StatCard
          title="Monitored PH Feeds"
          value={<CountUp value={stats.analyzedPlatformsCount} />}
          subtitle="Facebook, TikTok, Instagram"
          icon={Share2}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Over Time (2 Cols) */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900">
                Philippine Social Media Activity Over Time
              </CardTitle>
              <CardDescription>
                Daily post volume collected across Facebook, TikTok, and Instagram
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleSeries("Facebook")}
                className={cn(
                  "flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-md border transition-all",
                  visibleSeries.Facebook
                    ? "border-blue-200 bg-blue-50/70 text-slate-800"
                    : "border-slate-200 bg-slate-50 text-slate-400 line-through opacity-60"
                )}
                title="Click to toggle Facebook"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-[#1877f2]" /> Facebook
              </button>
              <button
                type="button"
                onClick={() => toggleSeries("TikTok")}
                className={cn(
                  "flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-md border transition-all",
                  visibleSeries.TikTok
                    ? "border-teal-200 bg-teal-50/70 text-slate-800"
                    : "border-slate-200 bg-slate-50 text-slate-400 line-through opacity-60"
                )}
                title="Click to toggle TikTok"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-[#008080]" /> TikTok
              </button>
              <button
                type="button"
                onClick={() => toggleSeries("Instagram")}
                className={cn(
                  "flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-md border transition-all",
                  visibleSeries.Instagram
                    ? "border-pink-200 bg-pink-50/70 text-slate-800"
                    : "border-slate-200 bg-slate-50 text-slate-400 line-through opacity-60"
                )}
                title="Click to toggle Instagram"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-[#e1306c]" /> Instagram
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={MOCK_ACTIVITY_TIMELINE}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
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
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  {visibleSeries.Facebook && (
                    <Area
                      type="monotone"
                      dataKey="Facebook"
                      stackId="1"
                      stroke="#1877f2"
                      fill="#1877f2"
                      fillOpacity={0.2}
                    />
                  )}
                  {visibleSeries.TikTok && (
                    <Area
                      type="monotone"
                      dataKey="TikTok"
                      stackId="1"
                      stroke="#008080"
                      fill="#008080"
                      fillOpacity={0.25}
                    />
                  )}
                  {visibleSeries.Instagram && (
                    <Area
                      type="monotone"
                      dataKey="Instagram"
                      stackId="1"
                      stroke="#e1306c"
                      fill="#e1306c"
                      fillOpacity={0.2}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Platform Share Donut (1 Col) */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">
              Platform Distribution
            </CardTitle>
            <CardDescription>Share of collected Philippine social volume</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={MOCK_PLATFORM_DISTRIBUTION}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {MOCK_PLATFORM_DISTRIBUTION.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      borderColor: "#e2e8f0",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#0f172a",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full space-y-1.5 pt-2">
              {MOCK_PLATFORM_DISTRIBUTION.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-700 font-semibold">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">
                      {formatNumber(item.value)}
                    </span>
                    <span className="text-[11px] text-slate-600 font-semibold w-8 text-right">
                      {item.share}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Second Row: Emerging Trends Grid & Top Topics Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Emerging Topics Spotlights (1 Col) */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2 text-slate-900 font-bold">
                <Sparkles className="h-4 w-4 text-sky-600" />
                Emerging & High-Growth PH Topics
              </CardTitle>
              <Badge variant="azure" className="text-[10px] font-bold">
                Fastest Rising
              </Badge>
            </div>
            <CardDescription>
              Rapid engagement spikes across Facebook, TikTok, & IG
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {emergingTopics.map((topic) => (
              <div
                key={topic.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2 hover:border-sky-300 hover:bg-sky-50/30 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                      {topic.name}
                    </h4>
                    <span className="text-[10px] text-slate-600 font-semibold">
                      {topic.category}
                    </span>
                  </div>
                  <Badge variant={topic.trend_status}>
                    {topic.trend_status.toUpperCase()}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200 text-slate-700 font-semibold">
                  <span className="flex items-center gap-0.5 text-emerald-700 font-bold text-xs">
                    <ArrowUpRight className="h-3 w-3" />+{topic.engagement_growth_pct}%
                  </span>
                  <Link
                    href={`/explorer?topic=${encodeURIComponent(topic.id)}`}
                    className="text-sky-700 hover:text-sky-800 font-bold flex items-center gap-0.5 text-[11px]"
                  >
                    Analyze <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Trending Topics Table (2 Cols) */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900">
                Top Philippine Trending Topics
              </CardTitle>
              <CardDescription>
                Ranked by multi-platform standardized popularity score
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {["all", "Facebook", "TikTok", "Instagram"].map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setSelectedPlatform(plat)}
                  className={cn(
                    "text-[11px] px-2.5 py-1 rounded-lg border font-bold transition-all",
                    selectedPlatform === plat
                      ? "bg-sky-600 text-white border-sky-600 shadow-xs"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                  )}
                >
                  {plat === "all" ? "All" : plat}
                </button>
              ))}
              <Link href="/trends" className="ml-1">
                <Button variant="outline" size="sm" className="h-7 text-xs font-semibold">
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 uppercase font-bold text-[11px]">
                    <th className="py-2.5 pl-3">Philippine Topic</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5">Post Count</th>
                    <th className="py-2.5">Growth</th>
                    <th className="py-2.5">Sentiment</th>
                    <th className="py-2.5 text-right pr-3">Popularity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                  {platformFilteredTopics.slice(0, 6).map((topic) => (
                    <tr key={topic.id} className="hover:bg-sky-50/40 transition-colors">
                      <td className="py-3 pl-3">
                        <div className="flex items-start gap-2">
                          <button
                            type="button"
                            onClick={() => togglePin(topic.id)}
                            title={isPinned(topic.id) ? "Unpin from Watchlist" : "Pin to Watchlist"}
                            className={cn(
                              "mt-0.5 p-1 rounded transition-colors shrink-0",
                              isPinned(topic.id)
                                ? "text-amber-500 bg-amber-50 hover:bg-amber-100"
                                : "text-slate-300 hover:text-amber-500 hover:bg-slate-100"
                            )}
                          >
                            <Star
                              className={cn(
                                "h-3.5 w-3.5",
                                isPinned(topic.id) && "fill-amber-400"
                              )}
                            />
                          </button>
                          <div>
                            <Link
                              href={`/explorer?topic=${encodeURIComponent(topic.id)}`}
                              className="font-bold text-slate-900 hover:text-sky-600 transition-colors block"
                            >
                              {topic.name}
                            </Link>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {topic.platforms.map((p) => (
                                <span
                                  key={p}
                                  className={`text-[10px] px-1.5 py-0.2 rounded font-semibold border ${getPlatformBadgeClass(p)}`}
                                >
                                  {p}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <Badge variant={topic.trend_status}>{topic.trend_status}</Badge>
                      </td>
                      <td className="py-3 text-slate-700 font-semibold tabular-nums">
                        {formatNumber(topic.posts_count)}
                      </td>
                      <td className="py-3 font-bold tabular-nums">
                        <span
                          className={
                            topic.engagement_growth_pct >= 0
                              ? "text-emerald-700"
                              : "text-rose-700"
                          }
                        >
                          {topic.engagement_growth_pct > 0 ? "+" : ""}
                          {topic.engagement_growth_pct}%
                        </span>
                      </td>
                      <td className="py-3">
                        <Badge variant={topic.sentiment}>{topic.sentiment}</Badge>
                      </td>
                      <td className="py-3 text-right pr-3 font-mono font-bold tabular-nums">
                        <Badge variant="azure" className="tabular-nums">
                          {topic.popularity_score} / 100
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
