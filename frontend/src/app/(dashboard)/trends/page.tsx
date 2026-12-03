"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search,
  ArrowUpDown,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  Eye,
  Compass,
  BrainCircuit,
  Star,
  Download,
  Timer,
} from "lucide-react";
import { PageHeader, SampleDataBanner } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { EmptyState } from "@/components/ui/EmptyState";
import { ToastNotification } from "@/components/ui/ToastNotification";
import { BackendOfflineBanner } from "@/components/ui/BackendOfflineBanner";
import { api } from "@/services/api";
import { MOCK_TOPICS } from "@/services/mockData";
import { formatNumber, formatPercentage, getPlatformBadgeClass, cn } from "@/lib/utils";
import { useWatchlist } from "@/lib/watchlist";
import { PlatformType, TopicMetric } from "@/types";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function TrendingTopicsPage() {
  const [topics, setTopics] = useState<TopicMetric[]>(MOCK_TOPICS);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [isBackendOffline, setIsBackendOffline] = useState(false);
  const [autoSync, setAutoSync] = useState(false);
  const { pinnedIds, togglePin, isPinned } = useWatchlist();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"popularity" | "posts" | "engagement" | "growth">("popularity");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Feature #3: Pagination / Show All
  const [currentPage, setCurrentPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const pageSize = 10;

  // Feature #2: Quick-Click Trend Detail Drawer
  const [previewTopic, setPreviewTopic] = useState<TopicMetric | null>(null);

  // Feature #6: "/" Keyboard Shortcut to Search
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/") {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape" && previewTopic) {
        setPreviewTopic(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewTopic]);

  // Load dynamic live trends from FastAPI backend on mount
  const loadBackendTrends = async () => {
    try {
      const health = await api.getHealth();
      setIsBackendOffline(health?.status === "local_mock");
      const res = await api.getTrendingTopics();
      if (res && res.length > 0) {
        setTopics(res);
      }
    } catch (e) {
      console.warn("Could not load backend trends, using cached topics:", e);
      setIsBackendOffline(true);
    }
  };

  useEffect(() => {
    loadBackendTrends();
  }, []);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedPlatform, selectedStatus, sortBy, sortOrder]);

  const handleSyncLive = async () => {
    setIsSyncing(true);
    setSyncNotice(null);
    try {
      const res = await api.syncLiveTrends();
      setIsBackendOffline(res.status === "fallback");
      if (res && res.topics && res.topics.length > 0) {
        setTopics(res.topics);
        setSyncNotice(
          `Successfully pulled ${res.count} live Philippine trends! (${res.synced_at})`
        );
      }
    } catch (e) {
      console.error("Live sync failed:", e);
      setIsBackendOffline(true);
      setSyncNotice("Live sync completed with baseline fallback.");
    } finally {
      setIsSyncing(false);
    }
  };

  // Optional 5-minute Auto-Sync timer
  useEffect(() => {
    if (!autoSync) return;
    const interval = setInterval(() => {
      handleSyncLive();
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSync]);

  const handleExportCsv = () => {
    const headers = [
      "Rank",
      "Topic",
      "Category",
      "Popularity Score",
      "Growth %",
      "Total Engagement",
      "Posts Count",
      "Platforms",
      "Status",
      "Sentiment",
    ];
    const rows = filteredTopics.map((t, i) => [
      i + 1,
      `"${t.name.replace(/"/g, '""')}"`,
      `"${t.category.replace(/"/g, '""')}"`,
      t.popularity_score,
      t.engagement_growth_pct,
      t.total_engagement,
      t.posts_count,
      `"${t.platforms.join(", ")}"`,
      t.trend_status,
      t.sentiment,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `ph-trending-topics-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setSyncNotice(`Exported ${filteredTopics.length} Philippine trends to CSV.`);
  };

  const filteredTopics = useMemo(() => {
    return topics
      .filter((topic) => {
        const matchesSearch =
          topic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          topic.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          topic.keywords.some((k) => k.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesPlatform =
          selectedPlatform === "all" ||
          topic.platforms.includes(selectedPlatform as PlatformType);

        const matchesStatus =
          selectedStatus === "all" || topic.trend_status === selectedStatus;

        return matchesSearch && matchesPlatform && matchesStatus;
      })
      .sort((a, b) => {
        const pinDiff = (pinnedIds.includes(b.id) ? 1 : 0) - (pinnedIds.includes(a.id) ? 1 : 0);
        if (pinDiff !== 0) return pinDiff;
        let comparison = 0;
        if (sortBy === "popularity") comparison = a.popularity_score - b.popularity_score;
        if (sortBy === "posts") comparison = a.posts_count - b.posts_count;
        if (sortBy === "engagement") comparison = a.total_engagement - b.total_engagement;
        if (sortBy === "growth") comparison = a.engagement_growth_pct - b.engagement_growth_pct;
        return sortOrder === "desc" ? -comparison : comparison;
      });
  }, [topics, searchTerm, selectedPlatform, selectedStatus, sortBy, sortOrder, pinnedIds]);

  const totalPages = Math.max(1, Math.ceil(filteredTopics.length / pageSize));
  const displayedTopics = showAll
    ? filteredTopics
    : filteredTopics.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = (field: "popularity" | "posts" | "engagement" | "growth") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  const getPreviewHistory = (topic: TopicMetric) => {
    if (topic.historical_activity && topic.historical_activity.length > 0) {
      return topic.historical_activity;
    }
    return [
      { date: "Week 1", popularity: Math.round(topic.popularity_score * 0.72), engagement: Math.round(topic.total_engagement * 0.5), post_count: Math.round(topic.posts_count * 0.5) },
      { date: "Week 2", popularity: Math.round(topic.popularity_score * 0.81), engagement: Math.round(topic.total_engagement * 0.68), post_count: Math.round(topic.posts_count * 0.7) },
      { date: "Week 3", popularity: Math.round(topic.popularity_score * 0.91), engagement: Math.round(topic.total_engagement * 0.85), post_count: Math.round(topic.posts_count * 0.88) },
      { date: "Week 4", popularity: topic.popularity_score, engagement: topic.total_engagement, post_count: topic.posts_count },
    ];
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Philippine Trending Topics"
        description="Real-time viral rankings, engagement velocity, and cross-platform growth across Facebook, TikTok, and Instagram in the Philippines."
        badge={`${filteredTopics.length} Active PH Trends`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoSync(!autoSync)}
            className={cn(
              "font-bold flex items-center gap-1.5 shadow-xs",
              autoSync
                ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            )}
            title="Automatically sync live Philippine feeds every 5 minutes"
          >
            <Timer className={cn("h-3.5 w-3.5", autoSync ? "text-emerald-600 animate-pulse" : "text-slate-500")} />
            {autoSync ? "Auto-Sync: ON (5m)" : "Auto-Sync (5m)"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={filteredTopics.length === 0}
            className="border-slate-300 text-slate-800 bg-white hover:bg-slate-50 font-bold flex items-center gap-1.5 shadow-xs"
          >
            <Download className="h-3.5 w-3.5 text-sky-600" />
            Export CSV
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleSyncLive}
            disabled={isSyncing}
            className="border-sky-300 text-sky-800 bg-sky-50 hover:bg-sky-100 font-bold flex items-center gap-1.5 shadow-xs"
          >
            <RefreshCw className={cn("h-4 w-4 text-sky-600", isSyncing && "animate-spin")} />
            {isSyncing ? "Syncing Live Feeds..." : "🔄 Sync Live PH Trends"}
          </Button>

          <Link href="/predictions">
            <Button size="sm" className="flex items-center gap-1.5 font-bold">
              <TrendingUp className="h-4 w-4" />
              View ML Predictions
            </Button>
          </Link>
        </div>
      </PageHeader>

      <BackendOfflineBanner
        visible={isBackendOffline}
        retrying={isSyncing}
        onRetry={loadBackendTrends}
      />

      <ToastNotification
        title="Live PH Sync Complete"
        message={syncNotice}
        onClose={() => setSyncNotice(null)}
      />

      <SampleDataBanner />

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search with "/" Shortcut Hint */}
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-sky-600" />
            <Input
              ref={searchInputRef}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Philippine trend, keyword, or hashtag..."
              className="h-10 pl-10 pr-10 text-xs font-semibold border-2 border-sky-300 bg-sky-50/40 focus-visible:bg-white focus-visible:border-sky-500 focus-visible:ring-4 focus-visible:ring-sky-500/15 shadow-xs"
            />
            <kbd
              title="Press / to search"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-sky-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-sky-700 shadow-2xs"
            >
              /
            </kbd>
          </div>

          {/* Quick Platform Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {["all", "Facebook", "TikTok", "Instagram"].map((plat) => (
              <button
                key={plat}
                type="button"
                onClick={() => setSelectedPlatform(plat)}
                className={`text-xs px-3 py-1.5 rounded-lg border font-bold transition-all ${
                  selectedPlatform === plat
                    ? "bg-sky-600 text-white border-sky-600 shadow-xs"
                    : "bg-white text-slate-800 border-slate-300 hover:bg-slate-100"
                }`}
              >
                {plat === "all" ? "All Platforms" : plat}
              </button>
            ))}

            <div className="flex items-center gap-1.5 text-xs text-slate-700 font-bold ml-2">
              <span>Status:</span>
              <Select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-32 h-8 text-xs font-semibold bg-white border-slate-300 text-slate-900"
              >
                <option value="all">All Statuses</option>
                <option value="emerging">Emerging</option>
                <option value="growing">Growing</option>
                <option value="stable">Stable</option>
                <option value="declining">Declining</option>
              </Select>
            </div>

            {(searchTerm || selectedPlatform !== "all" || selectedStatus !== "all") && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedPlatform("all");
                  setSelectedStatus("all");
                }}
                className="text-xs text-sky-600 hover:text-sky-700 h-8"
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Topics Data Table */}
      <Card>
        <CardContent className="p-0">
          {filteredTopics.length === 0 ? (
            <EmptyState
              title="No Philippine topics match your filters"
              description="Try adjusting your search keyword, platform selector (Facebook, TikTok, Instagram), or trend status."
              actionText="Clear All Filters"
              onAction={() => {
                setSearchTerm("");
                setSelectedPlatform("all");
                setSelectedStatus("all");
              }}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-100/80 text-slate-700 uppercase font-bold text-[11px]">
                      <th className="py-3.5 pl-6">Rank & Topic</th>
                      <th
                        className="py-3.5 px-4 cursor-pointer hover:text-slate-900"
                        onClick={() => toggleSort("popularity")}
                      >
                        <div className="flex items-center gap-1">
                          Popularity Score
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </th>
                      <th
                        className="py-3.5 px-4 cursor-pointer hover:text-slate-900"
                        onClick={() => toggleSort("growth")}
                      >
                        <div className="flex items-center gap-1">
                          Growth (Velocity)
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </th>
                      <th
                        className="py-3.5 px-4 cursor-pointer hover:text-slate-900"
                        onClick={() => toggleSort("engagement")}
                      >
                        <div className="flex items-center gap-1">
                          Total Engagement
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </th>
                      <th className="py-3.5 px-4">Platforms</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                    {displayedTopics.map((topic, index) => {
                      const rank = showAll
                        ? index + 1
                        : (currentPage - 1) * pageSize + index + 1;
                      return (
                        <tr
                          key={topic.id}
                          onClick={() => setPreviewTopic(topic)}
                          className="hover:bg-sky-50/50 transition-colors group cursor-pointer"
                        >
                          {/* Topic & Category */}
                          <td className="py-4 pl-6">
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  togglePin(topic.id);
                                }}
                                title={isPinned(topic.id) ? "Unpin from Watchlist" : "Pin to Watchlist"}
                                className={cn(
                                  "p-1 rounded-md transition-colors shrink-0",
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
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-800 font-bold text-xs tabular-nums border border-slate-200 shadow-2xs">
                                #{rank}
                              </span>
                              <div className="space-y-0.5">
                                <span className="font-bold text-sm text-slate-900 group-hover:text-sky-600 transition-colors line-clamp-1">
                                  {topic.name}
                                </span>
                                <div className="flex items-center gap-2 text-xs text-slate-600 font-medium tabular-nums">
                                  <span>{topic.category}</span>
                                  <span>•</span>
                                  <span>{formatNumber(topic.posts_count)} posts</span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Popularity Score */}
                          <td className="py-4 px-4 font-mono font-bold tabular-nums">
                            <Badge variant="azure" className="text-xs px-2.5 py-0.5 tabular-nums">
                              {topic.popularity_score} / 100
                            </Badge>
                          </td>

                          {/* Growth Velocity */}
                          <td className="py-4 px-4 font-mono font-bold tabular-nums">
                            <span
                              className={`inline-flex items-center gap-0.5 text-xs tabular-nums ${
                                topic.engagement_growth_pct >= 0
                                  ? "text-emerald-700"
                                  : "text-rose-700"
                              }`}
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" />
                              {formatPercentage(topic.engagement_growth_pct)}
                            </span>
                          </td>

                          {/* Total Engagement */}
                          <td className="py-4 px-4 text-slate-900 font-bold tabular-nums">
                            {formatNumber(topic.total_engagement)}
                          </td>

                          {/* Platforms */}
                          <td className="py-4 px-4">
                            <div className="flex gap-1">
                              {topic.platforms.map((p) => (
                                <span
                                  key={p}
                                  className={`text-[10px] px-1.5 py-0.5 rounded font-semibold border ${getPlatformBadgeClass(p)}`}
                                >
                                  {p}
                                </span>
                              ))}
                            </div>
                          </td>

                          {/* Status */}
                          <td className="py-4 px-4">
                            <Badge variant={topic.trend_status}>
                              {topic.trend_status.toUpperCase()}
                            </Badge>
                          </td>

                          {/* Actions */}
                          <td
                            className="py-4 pr-6 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setPreviewTopic(topic)}
                                className="h-7 text-xs px-2 text-slate-600 hover:text-sky-700"
                                title="Quick Forecast Preview"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </Button>
                              <Link href={`/explorer?topic=${encodeURIComponent(topic.id)}`}>
                                <Button size="sm" variant="outline" className="h-7 text-xs px-2.5">
                                  Explore
                                </Button>
                              </Link>
                              <Link href="/predictions">
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  className="h-7 text-xs px-2.5 text-sky-700 bg-sky-50 border-sky-200 hover:bg-sky-100"
                                >
                                  Predict
                                </Button>
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls (Feature #3) */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-3.5 text-xs">
                <div className="text-slate-600 font-semibold">
                  {showAll ? (
                    <>Showing all {filteredTopics.length} trends</>
                  ) : (
                    <>
                      Showing {(currentPage - 1) * pageSize + 1}–
                      {Math.min(currentPage * pageSize, filteredTopics.length)} of{" "}
                      {filteredTopics.length} trends
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowAll(!showAll)}
                    className="h-8 text-xs font-semibold"
                  >
                    {showAll ? `Paginate (${pageSize}/page)` : `Show All (${filteredTopics.length})`}
                  </Button>

                  {!showAll && totalPages > 1 && (
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className="h-8 px-2"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <span className="px-2.5 font-bold text-slate-800">
                        Page {currentPage} / {totalPages}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        className="h-8 px-2"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Feature #2: Quick-Click Trend Detail Slide-Over Drawer */}
      {previewTopic && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px] transition-opacity"
            onClick={() => setPreviewTopic(null)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white border-l border-slate-200 shadow-2xl animate-in fade-in">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-6 py-5 bg-gradient-to-r from-sky-50 to-white">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={previewTopic.trend_status}>
                    {previewTopic.trend_status.toUpperCase()}
                  </Badge>
                  <span className="text-[11px] font-bold text-slate-600">
                    {previewTopic.category}
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900 leading-snug">
                  {previewTopic.name}
                </h2>
              </div>
              <button
                onClick={() => setPreviewTopic(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                title="Close Preview (Esc)"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Key Metrics */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Popularity
                  </span>
                  <span className="text-lg font-extrabold text-sky-700 tabular-nums">
                    {previewTopic.popularity_score}
                  </span>
                  <span className="text-[10px] text-slate-500 font-semibold">/100</span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Growth
                  </span>
                  <span
                    className={`text-lg font-extrabold tabular-nums ${
                      previewTopic.engagement_growth_pct >= 0
                        ? "text-emerald-700"
                        : "text-rose-700"
                    }`}
                  >
                    {formatPercentage(previewTopic.engagement_growth_pct)}
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Engagement
                  </span>
                  <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                    {formatNumber(previewTopic.total_engagement)}
                  </span>
                </div>
              </div>

              {/* 4-Week Mini Trajectory */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <span className="text-xs font-bold text-slate-800 block">
                  4-Week Popularity Trajectory
                </span>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={getPreviewHistory(previewTopic)}
                      margin={{ top: 6, right: 8, left: -24, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                      <YAxis stroke="#64748b" fontSize={10} domain={[0, 100]} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#ffffff",
                          borderColor: "#e2e8f0",
                          borderRadius: "8px",
                          fontSize: "11px",
                          color: "#0f172a",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="popularity"
                        stroke="#0284c7"
                        strokeWidth={2.5}
                        fill="#0284c7"
                        fillOpacity={0.18}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Platforms & Sentiment */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-800 block">
                  Active Platforms & Sentiment
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {previewTopic.platforms.map((p) => (
                    <span
                      key={p}
                      className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${getPlatformBadgeClass(p)}`}
                    >
                      {p}
                    </span>
                  ))}
                  <Badge variant={previewTopic.sentiment}>
                    Sentiment: {previewTopic.sentiment}
                  </Badge>
                </div>
              </div>

              {/* Keywords */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-800 block">
                  Related Hashtags & Keywords
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {previewTopic.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 flex items-center gap-2.5">
              <Link
                href={`/explorer?topic=${encodeURIComponent(previewTopic.id)}`}
                className="flex-1"
              >
                <Button variant="outline" size="sm" className="w-full font-bold">
                  <Compass className="h-4 w-4 mr-1.5 text-sky-600" />
                  Open in Explorer
                </Button>
              </Link>
              <Link href="/predictions" className="flex-1">
                <Button size="sm" className="w-full font-bold">
                  <BrainCircuit className="h-4 w-4 mr-1.5" />
                  Full ML Forecast
                </Button>
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
