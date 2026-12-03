"use client";

import React, { useState } from "react";
import { PageHeader, SampleDataBanner } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { MOCK_PLATFORM_ANALYTICS } from "@/services/mockData";
import { formatNumber } from "@/lib/utils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

export default function PlatformAnalyticsPage() {
  const [selectedPlatform, setSelectedPlatform] = useState<string>("all");

  const comparisonData = MOCK_PLATFORM_ANALYTICS.map((p) => ({
    name: p.platform,
    "Post Volume (k)": p.post_volume / 1000,
    "Engagement (k)": p.total_engagement / 1000,
    "Growth Rate %": p.growth_rate_pct,
  }));

  const activePlatforms = MOCK_PLATFORM_ANALYTICS.filter(
    (p) => selectedPlatform === "all" || p.platform === selectedPlatform
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Philippine Cross-Platform Analytics"
        description="Benchmark engagement dynamics, volume distributions, and audience sentiment across Facebook, TikTok, and Instagram in the Philippines."
        badge={`${MOCK_PLATFORM_ANALYTICS.length} Active PH Platforms`}
      />

      <SampleDataBanner message="Compliance & Access Notice: Ingestion operates within Meta Graph API (v20.0), Instagram Graph API, and TikTok Research API permissions filtered strictly to the Philippines region (country=PH)." />

      {/* Platform Comparison Overview Chart */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-slate-900 font-bold">Comparative Volume & Engagement Metrics</CardTitle>
              <CardDescription>
                Normalized cross-platform post throughput and net interactions
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-700 font-bold">Filter View:</span>
              <Select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value)}
                className="h-8 w-48 text-xs font-semibold bg-white border-slate-300 text-slate-900"
              >
                <option value="all">All Connected Platforms</option>
                {MOCK_PLATFORM_ANALYTICS.map((p) => (
                  <option key={p.platform} value={p.platform}>
                    {p.platform}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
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
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Bar dataKey="Post Volume (k)" fill="#0284c7" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Engagement (k)" fill="#007fff" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Growth Rate %" fill="#16a34a" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Individual Platform Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {activePlatforms.map((plat) => (
          <Card key={plat.platform} className="space-y-4">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-slate-900 font-bold">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
                  {plat.platform}
                </CardTitle>
                <Badge variant={plat.status === "active" ? "growing" : "default"}>
                  {plat.status.toUpperCase()}
                </Badge>
              </div>
              <CardDescription>
                Avg engagement rate: {plat.avg_engagement_rate}%
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                  <span className="text-slate-700 block text-[11px] font-semibold">Total Posts</span>
                  <span className="text-base font-bold text-slate-900 mt-0.5 block">
                    {formatNumber(plat.post_volume)}
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                  <span className="text-slate-700 block text-[11px] font-semibold">Net Engagement</span>
                  <span className="text-base font-bold text-slate-900 mt-0.5 block">
                    {formatNumber(plat.total_engagement)}
                  </span>
                </div>
              </div>

              {/* Sentiment Ratio */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-700 font-semibold">
                  <span>Sentiment Balance</span>
                  <span>{plat.sentiment_distribution.positive}% Pos / {plat.sentiment_distribution.negative}% Neg</span>
                </div>
                <div className="flex h-2.5 w-full rounded-full overflow-hidden bg-slate-100 border border-slate-200">
                  <div
                    className="bg-emerald-500 h-full"
                    style={{ width: `${plat.sentiment_distribution.positive}%` }}
                    title={`Positive: ${plat.sentiment_distribution.positive}%`}
                  />
                  <div
                    className="bg-slate-400 h-full"
                    style={{ width: `${plat.sentiment_distribution.neutral}%` }}
                    title={`Neutral: ${plat.sentiment_distribution.neutral}%`}
                  />
                  <div
                    className="bg-rose-500 h-full"
                    style={{ width: `${plat.sentiment_distribution.negative}%` }}
                    title={`Negative: ${plat.sentiment_distribution.negative}%`}
                  />
                </div>
              </div>

              {/* Top Topics on this Platform */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <span className="text-xs font-bold text-slate-800">
                  Top Topics on {plat.platform}:
                </span>
                <div className="space-y-1.5">
                  {plat.top_topics.map((t) => (
                    <div
                      key={t.topic}
                      className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-200"
                    >
                      <span className="text-slate-900 font-bold truncate max-w-[140px]">
                        {t.topic}
                      </span>
                      <span className="text-slate-700 font-semibold text-[11px]">
                        {formatNumber(t.volume)} posts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
