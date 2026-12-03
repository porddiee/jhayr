"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search,
  ArrowUpDown,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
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
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { EmptyState } from "@/components/ui/EmptyState";
import { ToastNotification } from "@/components/ui/ToastNotification";
import { BackendOfflineBanner } from "@/components/ui/BackendOfflineBanner";
import { api } from "@/services/api";
import { MOCK_TOPICS } from "@/services/mockData";
import { formatNumber, formatPercentage, cn } from "@/lib/utils";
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
    const onHeaderSync = (e: Event) => {
      const custom = e as CustomEvent<TopicMetric[]>;
      if (Array.isArray(custom.detail) && custom.detail.length > 0) {
        setTopics(custom.detail);
        setIsBackendOffline(false);
      }
    };
    window.addEventListener("ph-trends-synced", onHeaderSync);
    return () => window.removeEventListener("ph-trends-synced", onHeaderSync);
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

  const getStatusMeta = (status: TopicMetric["trend_status"]) => {
    switch (status) {
      case "emerging":
        return { label: "Emerging", dot: "bg-[#168C83]", text: "text-[#168C83]" };
      case "growing":
        return { label: "Growing", dot: "bg-[#16865B]", text: "text-[#16865B]" };
      case "declining":
        return { label: "Declining", dot: "bg-[#D44D4D]", text: "text-[#D44D4D]" };
      default:
        return { label: "Stable", dot: "bg-[#697586]", text: "text-[#697586]" };
    }
  };

  const getCompactPlatformLabel = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "facebook":
        return "FB";
      case "tiktok":
        return "TT";
      case "instagram":
        return "IG";
      default:
        return platform;
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Live Philippine Trending Topics"
        description="Monitor emerging conversations and social media activity across the Philippines."
        badge={
          isBackendOffline
            ? `Cached · ${filteredTopics.length} topics`
            : `${filteredTopics.length} active trends`
        }
        badgeTone={isBackendOffline ? "warning" : "live"}
      >
        <Button
          variant="outline"
          size="sm"
          onClick={() => setAutoSync(!autoSync)}
          className={cn(
            "h-8 font-medium flex items-center gap-1.5",
            autoSync
              ? "border-[#168C83] bg-[#EEF6F6] text-[#168C83]"
              : "border-[#E5E9ED] bg-white text-[#182433]"
          )}
          title="Automatically sync live Philippine feeds every 5 minutes"
        >
          <Timer className={cn("h-3.5 w-3.5", autoSync ? "text-[#168C83]" : "text-[#697586]")} />
          {autoSync ? "Auto-Sync: On (5m)" : "Auto-Sync: Off"}
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCsv}
          disabled={filteredTopics.length === 0}
          className="h-8 font-medium flex items-center gap-1.5"
        >
          <Download className="h-3.5 w-3.5 text-[#697586]" />
          Export CSV
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={handleSyncLive}
          disabled={isSyncing}
          className="h-8 font-medium flex items-center gap-1.5"
        >
          <RefreshCw className={cn("h-3.5 w-3.5 text-[#168C83]", isSyncing && "animate-spin")} />
          {isSyncing ? "Syncing..." : "Sync Live PH Trends"}
        </Button>

        <Link href="/predictions">
          <Button size="sm" className="h-8 flex items-center gap-1.5 font-medium">
            <TrendingUp className="h-3.5 w-3.5" />
            View ML Predictions
          </Button>
        </Link>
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

      {/* Primary Data Surface: Integrated Filters + Trend Table */}
      <div className="rounded-lg border border-[#E5E9ED] bg-white overflow-hidden">
        {/* Filter Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#E5E9ED] px-4 py-3 bg-white">
          {/* Search with "/" Shortcut */}
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#697586]" />
            <Input
              ref={searchInputRef}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search trends..."
              className="h-8 pl-8 pr-8 text-xs font-medium border border-[#E5E9ED] bg-[#F5F7F8]/60 focus-visible:bg-white focus-visible:border-[#168C83]"
            />
            <kbd
              title="Press / to search"
              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-[#E5E9ED] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#697586]"
            >
              /
            </kbd>
          </div>

          {/* Platform & Status Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-md border border-[#E5E9ED] bg-[#F5F7F8] p-0.5">
              {["all", "Facebook", "TikTok", "Instagram"].map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setSelectedPlatform(plat)}
                  className={cn(
                    "text-xs px-2.5 py-1 rounded font-medium transition-colors",
                    selectedPlatform === plat
                      ? "bg-[#142B45] text-white"
                      : "text-[#697586] hover:text-[#182433]"
                  )}
                >
                  {plat === "all" ? "All Platforms" : plat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-[#697586]">Status:</span>
              <Select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-32 h-8 text-xs font-medium bg-white border-[#E5E9ED] text-[#182433]"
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
                className="text-xs text-[#168C83] hover:text-[#142B45] h-8 px-2"
              >
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Trend Table */}
        {filteredTopics.length === 0 ? (
          <div className="p-6">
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
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E9ED] bg-[#F5F7F8]/70 text-[11px] font-semibold uppercase tracking-wider text-[#697586]">
                    <th className="py-2.5 pl-4 pr-2 w-16">Rank</th>
                    <th className="py-2.5 px-3 min-w-[260px] lg:min-w-[340px]">Topic</th>
                    <th
                      className="py-2.5 px-3 text-right cursor-pointer hover:text-[#182433] select-none whitespace-nowrap"
                      onClick={() => toggleSort("popularity")}
                    >
                      <span className="inline-flex items-center justify-end gap-1">
                        Popularity Score
                        <ArrowUpDown className={cn("h-3 w-3", sortBy === "popularity" && "text-[#168C83]")} />
                      </span>
                    </th>
                    <th
                      className="py-2.5 px-3 text-right cursor-pointer hover:text-[#182433] select-none whitespace-nowrap"
                      onClick={() => toggleSort("growth")}
                    >
                      <span className="inline-flex items-center justify-end gap-1">
                        Growth Velocity
                        <ArrowUpDown className={cn("h-3 w-3", sortBy === "growth" && "text-[#168C83]")} />
                      </span>
                    </th>
                    <th
                      className="py-2.5 px-3 text-right cursor-pointer hover:text-[#182433] select-none whitespace-nowrap"
                      onClick={() => toggleSort("engagement")}
                    >
                      <span className="inline-flex items-center justify-end gap-1">
                        Total Engagement
                        <ArrowUpDown className={cn("h-3 w-3", sortBy === "engagement" && "text-[#168C83]")} />
                      </span>
                    </th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Platforms</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                    <th className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E9ED] text-[13px] text-[#182433]">
                  {displayedTopics.map((topic, index) => {
                    const rank = showAll
                      ? index + 1
                      : (currentPage - 1) * pageSize + index + 1;
                    const statusMeta = getStatusMeta(topic.trend_status);
                    const isPositiveGrowth = topic.engagement_growth_pct >= 0;

                    return (
                      <tr
                        key={topic.id}
                        onClick={() => setPreviewTopic(topic)}
                        className="hover:bg-[#F5F7F8]/85 transition-colors group cursor-pointer"
                      >
                        {/* Rank */}
                        <td className="py-3 pl-4 pr-2 align-middle">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                togglePin(topic.id);
                              }}
                              title={isPinned(topic.id) ? "Unpin from Watchlist" : "Pin to Watchlist"}
                              className={cn(
                                "p-1 rounded transition-colors shrink-0",
                                isPinned(topic.id)
                                  ? "text-[#C28A35]"
                                  : "text-[#CFD6DC] hover:text-[#C28A35]"
                              )}
                            >
                              <Star
                                className={cn(
                                  "h-3.5 w-3.5",
                                  isPinned(topic.id) && "fill-[#C28A35]"
                                )}
                              />
                            </button>
                            <span className="text-xs font-mono font-medium text-[#697586] tabular-nums w-6">
                              {String(rank).padStart(2, "0")}
                            </span>
                          </div>
                        </td>

                        {/* Topic */}
                        <td className="py-3 px-3 align-middle">
                          <div className="space-y-0.5 max-w-[440px]">
                            <div className="font-medium text-[#182433] group-hover:text-[#142B45] leading-snug">
                              {topic.name}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] text-[#697586] tabular-nums">
                              <span>{topic.category}</span>
                              <span>·</span>
                              <span>{formatNumber(topic.posts_count)} posts</span>
                            </div>
                          </div>
                        </td>

                        {/* Popularity Score */}
                        <td className="py-3 px-3 text-right align-middle font-mono tabular-nums whitespace-nowrap">
                          <div className="inline-flex flex-col items-end gap-1">
                            <div className="text-[13px] font-semibold text-[#182433]">
                              {topic.popularity_score}
                              <span className="text-[11px] font-normal text-[#697586]"> / 100</span>
                            </div>
                            <div className="h-1 w-14 rounded-full bg-[#E5E9ED] overflow-hidden">
                              <div
                                className="h-full bg-[#142B45]"
                                style={{ width: `${Math.min(100, Math.max(0, topic.popularity_score))}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* Growth Velocity */}
                        <td className="py-3 px-3 text-right align-middle font-mono tabular-nums whitespace-nowrap">
                          <span
                            className={cn(
                              "inline-flex items-center justify-end gap-0.5 text-[13px] font-medium",
                              isPositiveGrowth ? "text-[#16865B]" : "text-[#D44D4D]"
                            )}
                          >
                            {isPositiveGrowth ? (
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            ) : (
                              <ArrowDownRight className="h-3.5 w-3.5" />
                            )}
                            {formatPercentage(topic.engagement_growth_pct)}
                          </span>
                        </td>

                        {/* Total Engagement */}
                        <td className="py-3 px-3 text-right align-middle font-mono font-medium text-[#182433] tabular-nums whitespace-nowrap">
                          {formatNumber(topic.total_engagement)}
                        </td>

                        {/* Platforms */}
                        <td className="py-3 px-3 align-middle whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            {topic.platforms.map((p) => (
                              <span
                                key={p}
                                title={p}
                                className="text-[11px] font-medium text-[#697586] border border-[#E5E9ED] bg-[#F5F7F8] px-1.5 py-0.5 rounded"
                              >
                                {getCompactPlatformLabel(p)}
                              </span>
                            ))}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-3 px-3 align-middle whitespace-nowrap">
                          <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", statusMeta.text)}>
                            <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", statusMeta.dot)} />
                            {statusMeta.label}
                          </span>
                        </td>

                        {/* Actions */}
                        <td
                          className="py-3 pl-3 pr-4 text-right align-middle whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setPreviewTopic(topic)}
                              className="h-7 w-7 inline-flex items-center justify-center rounded border border-transparent text-[#697586] hover:text-[#182433] hover:bg-[#F5F7F8] hover:border-[#E5E9ED] transition-colors"
                              title="Quick Forecast Preview"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <Link
                              href={`/explorer?topic=${encodeURIComponent(topic.id)}`}
                              className="h-7 px-2.5 inline-flex items-center rounded border border-[#E5E9ED] bg-white text-xs font-medium text-[#182433] hover:bg-[#F5F7F8] transition-colors"
                            >
                              Explore
                            </Link>
                            <Link
                              href="/predictions"
                              className="h-7 px-2.5 inline-flex items-center rounded border border-[#168C83]/30 bg-[#EEF6F6] text-xs font-medium text-[#168C83] hover:bg-[#168C83] hover:text-white transition-colors"
                            >
                              Predict
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#E5E9ED] bg-[#F5F7F8]/60 px-4 py-2.5 text-xs">
              <div className="text-[#697586] font-medium tabular-nums">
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
                  className="h-7 text-xs font-medium"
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
                      className="h-7 px-2"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Button>
                    <span className="px-2 font-medium text-[#182433] tabular-nums">
                      Page {currentPage} / {totalPages}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="h-7 px-2"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Quick-Click Trend Detail Slide-Over Drawer */}
      {previewTopic && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#142B45]/30 transition-opacity"
            onClick={() => setPreviewTopic(null)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white border-l border-[#E5E9ED] shadow-lg">
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E9ED] px-5 py-4 bg-[#F5F7F8]/50">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs font-medium",
                      getStatusMeta(previewTopic.trend_status).text
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        getStatusMeta(previewTopic.trend_status).dot
                      )}
                    />
                    {getStatusMeta(previewTopic.trend_status).label}
                  </span>
                  <span className="text-[#CFD6DC]">·</span>
                  <span className="text-xs font-medium text-[#697586]">
                    {previewTopic.category}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-[#182433] leading-snug">
                  {previewTopic.name}
                </h2>
              </div>
              <button
                onClick={() => setPreviewTopic(null)}
                className="rounded-md p-1.5 text-[#697586] hover:bg-[#E5E9ED]/60 hover:text-[#182433] transition-colors"
                title="Close Preview (Esc)"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Key Metrics */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-md border border-[#E5E9ED] bg-[#F5F7F8]/60 p-3">
                  <span className="text-[11px] font-medium text-[#697586] block">
                    Popularity
                  </span>
                  <span className="text-lg font-mono font-semibold text-[#182433] tabular-nums">
                    {previewTopic.popularity_score}
                  </span>
                  <span className="text-[11px] font-mono text-[#697586]"> /100</span>
                </div>
                <div className="rounded-md border border-[#E5E9ED] bg-[#F5F7F8]/60 p-3">
                  <span className="text-[11px] font-medium text-[#697586] block">
                    Growth
                  </span>
                  <span
                    className={cn(
                      "text-lg font-mono font-semibold tabular-nums",
                      previewTopic.engagement_growth_pct >= 0
                        ? "text-[#16865B]"
                        : "text-[#D44D4D]"
                    )}
                  >
                    {formatPercentage(previewTopic.engagement_growth_pct)}
                  </span>
                </div>
                <div className="rounded-md border border-[#E5E9ED] bg-[#F5F7F8]/60 p-3">
                  <span className="text-[11px] font-medium text-[#697586] block">
                    Engagement
                  </span>
                  <span className="text-lg font-mono font-semibold text-[#182433] tabular-nums">
                    {formatNumber(previewTopic.total_engagement)}
                  </span>
                </div>
              </div>

              {/* 4-Week Mini Trajectory */}
              <div className="rounded-md border border-[#E5E9ED] bg-white p-4 space-y-2">
                <span className="text-xs font-semibold text-[#182433] block">
                  4-Week Popularity Trajectory
                </span>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={getPreviewHistory(previewTopic)}
                      margin={{ top: 6, right: 8, left: -24, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E9ED" vertical={false} />
                      <XAxis dataKey="date" stroke="#697586" fontSize={10} tickLine={false} />
                      <YAxis stroke="#697586" fontSize={10} domain={[0, 100]} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#FFFFFF",
                          borderColor: "#E5E9ED",
                          borderRadius: "6px",
                          fontSize: "11px",
                          color: "#182433",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="popularity"
                        stroke="#168C83"
                        strokeWidth={2}
                        fill="#168C83"
                        fillOpacity={0.14}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Platforms & Sentiment */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-[#182433] block">
                  Active Platforms & Sentiment
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {previewTopic.platforms.map((p) => (
                    <span
                      key={p}
                      className="text-xs px-2 py-0.5 rounded border border-[#E5E9ED] bg-[#F5F7F8] font-medium text-[#182433]"
                    >
                      {p}
                    </span>
                  ))}
                  <span className="text-xs px-2 py-0.5 rounded border border-[#E5E9ED] bg-white font-medium text-[#697586] capitalize">
                    Sentiment: {previewTopic.sentiment}
                  </span>
                </div>
              </div>

              {/* Keywords */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-[#182433] block">
                  Related Hashtags & Keywords
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {previewTopic.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="text-[11px] px-2 py-0.5 rounded bg-[#F5F7F8] text-[#182433] font-medium border border-[#E5E9ED]"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-[#E5E9ED] bg-[#F5F7F8]/60 px-5 py-3.5 flex items-center gap-2.5">
              <Link
                href={`/explorer?topic=${encodeURIComponent(previewTopic.id)}`}
                className="flex-1"
              >
                <Button variant="outline" size="sm" className="w-full font-medium">
                  <Compass className="h-3.5 w-3.5 mr-1.5 text-[#168C83]" />
                  Open in Explorer
                </Button>
              </Link>
              <Link href="/predictions" className="flex-1">
                <Button size="sm" className="w-full font-medium">
                  <BrainCircuit className="h-3.5 w-3.5 mr-1.5" />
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
