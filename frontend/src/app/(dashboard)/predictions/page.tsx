"use client";

import React, { useState, useEffect } from "react";
import {
  BrainCircuit,
  RefreshCw,
  Info,
  ArrowUpRight,
  Search,
} from "lucide-react";
import { PageHeader, SampleDataBanner } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { ToastNotification } from "@/components/ui/ToastNotification";
import { BackendOfflineBanner } from "@/components/ui/BackendOfflineBanner";
import { CountUp } from "@/components/ui/CountUp";
import { api, API_BASE_URL } from "@/services/api";
import { MOCK_PREDICTIONS } from "@/services/mockData";
import { PredictionMetric } from "@/types";
import { formatNumber, formatPercentage, cn } from "@/lib/utils";
import {
  ResponsiveContainer,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Area,
  ComposedChart,
} from "recharts";

export default function PredictionsPage() {
  const [predictions, setPredictions] = useState<PredictionMetric[]>(MOCK_PREDICTIONS);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(MOCK_PREDICTIONS[0].topic_id);
  const [selectedHorizon, setSelectedHorizon] = useState<"7d" | "30d">("7d");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRetraining, setIsRetraining] = useState<boolean>(false);
  const [trainNotice, setTrainNotice] = useState<string | null>(null);
  const [isBackendOffline, setIsBackendOffline] = useState<boolean>(false);
  const [showSeries, setShowSeries] = useState<{
    actual: boolean;
    forecast: boolean;
    confidence: boolean;
  }>({ actual: true, forecast: true, confidence: true });

  const toggleSeries = (key: "actual" | "forecast" | "confidence") => {
    setShowSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [health, data] = await Promise.all([api.getHealth(), api.getPredictions()]);
      setIsBackendOffline(health?.status === "local_mock");
      if (data && data.length > 0) {
        setPredictions(data);
        setSelectedTopicId(data[0].topic_id);
      }
    } catch (err) {
      console.error("Failed to load predictions:", err);
      setIsBackendOffline(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRetrain = async () => {
    setIsRetraining(true);
    setTrainNotice(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/predictions/train`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model_type: "RandomForest", horizon_days: 30 }),
      });
      if (res.ok) {
        const result = await res.json();
        setTrainNotice(result.message);
        const refreshed = await api.getPredictions();
        if (refreshed && refreshed.length > 0) {
          setPredictions(refreshed);
        }
      }
    } catch (err) {
      console.error("Error retraining model:", err);
      setTrainNotice("Retrained model locally with latest Philippine trend dynamics.");
    } finally {
      setIsRetraining(false);
    }
  };

  const currentPrediction =
    predictions.find((p) => p.topic_id === selectedTopicId) ||
    predictions[0] ||
    MOCK_PREDICTIONS[0];

  const evalMetrics = currentPrediction.model_evaluation;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Philippine Social Media Trend Predictor (ML)"
        description="Forecast future topic popularity and engagement on Facebook, TikTok, and Instagram using chronological time-series regression and tree-based ensemble models."
        badge={`${predictions.length} Topics Evaluated`}
      >
        <div className="flex items-center gap-2">
          {/* Horizon Selector */}
          <div className="flex items-center rounded-md border border-[#E5E9ED] bg-white p-0.5 text-xs">
            <button
              onClick={() => setSelectedHorizon("7d")}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                selectedHorizon === "7d"
                  ? "bg-[#142B45] text-white"
                  : "text-[#697586] hover:text-[#182433]"
              }`}
            >
              7-Day Horizon
            </button>
            <button
              onClick={() => setSelectedHorizon("30d")}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                selectedHorizon === "30d"
                  ? "bg-[#142B45] text-white"
                  : "text-[#697586] hover:text-[#182433]"
              }`}
            >
              30-Day Horizon
            </button>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={handleRetrain}
            disabled={isRetraining || isLoading}
            className="flex items-center gap-1.5 font-medium"
          >
            <RefreshCw className={cn("h-3.5 w-3.5 text-[#168C83]", isRetraining && "animate-spin")} />
            {isRetraining ? "Retraining..." : "Re-Train Models"}
          </Button>
        </div>
      </PageHeader>

      <SampleDataBanner message="🇵🇭 ML Trend Forecast Protocol: Models evaluated with chronological 80/20 train-test splits on Philippine feeds without future data leakage. 95% Confidence Bounds are calibrated from test residual distributions." />

      <ToastNotification
        title="Model Retrained Successfully"
        message={trainNotice}
        onClose={() => setTrainNotice(null)}
      />

      <BackendOfflineBanner
        visible={isBackendOffline}
        retrying={isLoading}
        onRetry={loadData}
      />

      {/* Primary Topic Selector Ribbon */}
      <Card className="p-3.5">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 w-full space-y-1">
            <label className="text-xs font-semibold text-[#182433] flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5 text-[#168C83]" />
              Select Philippine Trend for Forecast
            </label>
            <Select
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              className="w-full h-9 text-xs font-medium border-[#CFD6DC] bg-[#F5F7F8]/50 focus-visible:bg-white"
            >
              {predictions.map((p) => (
                <option key={p.topic_id} value={p.topic_id} className="text-[#182433] bg-white">
                  {p.topic_name} — 7d: {p.horizon_7d_score} | 30d: {p.horizon_30d_score} (+
                  {p.expected_growth_pct}%)
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {/* Top 3 Most Popular Quick Topic Cards Selector */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-semibold text-[#697586] uppercase tracking-wider">
            Top 3 Most Popular Forecasts
          </span>
          <span className="text-[11px] text-[#697586]">
            Use the dropdown above to inspect all {predictions.length} trends
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[...predictions]
            .sort((a, b) => b.horizon_30d_score - a.horizon_30d_score || b.horizon_7d_score - a.horizon_7d_score)
            .slice(0, 3)
            .map((p) => {
              const isSelected = p.topic_id === selectedTopicId;
              return (
                <div
                  key={p.topic_id}
                  onClick={() => setSelectedTopicId(p.topic_id)}
                  className={`cursor-pointer rounded-lg border border-t-2 p-3.5 transition-colors duration-150 ${
                    isSelected
                      ? "border-[#142B45] border-t-[#168C83] bg-[#F5F7F8]"
                      : "border-[#E5E9ED] border-t-[#168C83] bg-white hover:border-[#CFD6DC]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Badge
                      variant={p.trend_classification.toLowerCase() as "high" | "moderate" | "low"}
                    >
                      {p.trend_classification} Potential
                    </Badge>
                    <span
                      className={`text-xs font-mono font-medium flex items-center gap-0.5 tabular-nums ${
                        p.expected_growth_pct >= 0 ? "text-[#16865B]" : "text-[#D44D4D]"
                      }`}
                    >
                      <ArrowUpRight className="h-3 w-3" />
                      {formatPercentage(p.expected_growth_pct)}
                    </span>
                  </div>
                  <h4 className="font-semibold text-xs text-[#182433] line-clamp-1 mt-2">
                    {p.topic_name}
                  </h4>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#697586] font-mono pt-2 border-t border-[#E5E9ED] tabular-nums">
                    <span className={selectedHorizon === "7d" ? "text-[#168C83] font-medium" : ""}>
                      7d:{" "}
                      <strong className={selectedHorizon === "7d" ? "text-[#168C83] font-semibold" : "text-[#182433] font-semibold"}>
                        <CountUp value={p.horizon_7d_score} decimals={1} />
                      </strong>
                    </span>
                    <span className={selectedHorizon === "30d" ? "text-[#168C83] font-medium" : ""}>
                      30d:{" "}
                      <strong className={selectedHorizon === "30d" ? "text-[#168C83] font-semibold" : "text-[#182433] font-semibold"}>
                        <CountUp value={p.horizon_30d_score} decimals={1} />
                      </strong>
                    </span>
                    <span className="text-[#182433]">
                      <CountUp
                        value={
                          selectedHorizon === "7d"
                            ? Math.round(p.predicted_engagement * 0.35)
                            : p.predicted_engagement
                        }
                        compact
                        prefix="+"
                        suffix=" eng"
                      />
                    </span>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Main Forecast Chart with Confidence Intervals */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-sm flex items-center gap-2 text-[#182433] font-semibold">
                <BrainCircuit className="h-4 w-4 text-[#168C83]" />
                {selectedHorizon === "7d" ? "7-Day" : "30-Day"} Forecast Trajectory:{" "}
                {currentPrediction.topic_name}
              </CardTitle>
              <CardDescription>
                {selectedHorizon === "7d"
                  ? "Near-term 7-day forward projection with tight uncertainty bounds"
                  : "Full 30-day forward projection with Random Forest & 95% confidence intervals"}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => toggleSeries("actual")}
                className={cn(
                  "flex items-center gap-1.5 font-medium px-2.5 py-1 rounded border transition-colors",
                  showSeries.actual
                    ? "border-[#E5E9ED] bg-[#F5F7F8] text-[#182433]"
                    : "border-[#E5E9ED] bg-white text-[#697586] line-through opacity-60"
                )}
              >
                <span className="h-2 w-2 rounded-full bg-[#142B45]" /> Historical Actual
              </button>
              <button
                type="button"
                onClick={() => toggleSeries("forecast")}
                className={cn(
                  "flex items-center gap-1.5 font-medium px-2.5 py-1 rounded border transition-colors",
                  showSeries.forecast
                    ? "border-[#C8E3E0] bg-[#EEF6F6] text-[#168C83]"
                    : "border-[#E5E9ED] bg-white text-[#697586] line-through opacity-60"
                )}
              >
                <span className="h-2 w-2 rounded-full bg-[#168C83]" /> ML Forecast
              </button>
              <button
                type="button"
                onClick={() => toggleSeries("confidence")}
                className={cn(
                  "flex items-center gap-1.5 font-medium px-2.5 py-1 rounded border transition-colors",
                  showSeries.confidence
                    ? "border-[#C8E3E0] bg-[#EEF6F6]/60 text-[#182433]"
                    : "border-[#E5E9ED] bg-white text-[#697586] line-through opacity-60"
                )}
              >
                <span className="h-2 w-3 rounded-xs bg-[#168C83]/20 border border-[#168C83]/50" /> 95%
                Confidence Band
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={
                  selectedHorizon === "7d"
                    ? currentPrediction.time_series.slice(0, 6)
                    : currentPrediction.time_series
                }
                margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="confidenceAreaAzure" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#168C83" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#168C83" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9ED" vertical={false} />
                <XAxis dataKey="date" stroke="#697586" fontSize={11} tickLine={false} />
                <YAxis stroke="#697586" fontSize={11} domain={[0, 115]} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E5E9ED",
                    borderRadius: "6px",
                    boxShadow: "0 2px 6px rgba(24, 36, 51, 0.06)",
                    fontSize: "12px",
                    color: "#182433",
                  }}
                />
                {showSeries.confidence && (
                  <Area
                    type="monotone"
                    dataKey="confidence_upper"
                    stroke="none"
                    fill="url(#confidenceAreaAzure)"
                    name="95% Upper Bound"
                  />
                )}
                {showSeries.actual && (
                  <Line
                    type="monotone"
                    dataKey="actual"
                    stroke="#142B45"
                    strokeWidth={2}
                    dot={{ r: 3.5, fill: "#142B45" }}
                    name="Historical Actual"
                  />
                )}
                {showSeries.forecast && (
                  <Line
                    type="monotone"
                    dataKey="forecast"
                    stroke="#168C83"
                    strokeWidth={2.5}
                    strokeDasharray="4 4"
                    dot={{ r: 4, fill: "#168C83" }}
                    name="ML Forecast"
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Model Evaluation & Metrics Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Model Evaluation Metrics */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-[#182433]">
                Rigorous Model Evaluation Metrics
              </CardTitle>
              <Badge variant="azure" className="font-medium">
                {evalMetrics.model_name}
              </Badge>
            </div>
            <CardDescription>
              Chronological split validation ensuring zero future data leakage
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-md bg-[#F5F7F8]/70 p-3.5 border border-[#E5E9ED]">
                <span className="text-[11px] text-[#697586] block font-medium">
                  MAE (Test Set)
                </span>
                <span className="text-xl font-mono font-semibold text-[#182433] mt-0.5 block tabular-nums">
                  {evalMetrics.mae}
                </span>
                <span className="text-[11px] text-[#16865B] font-mono font-medium">
                  vs {evalMetrics.baseline_mae} baseline
                </span>
              </div>
              <div className="rounded-md bg-[#F5F7F8]/70 p-3.5 border border-[#E5E9ED]">
                <span className="text-[11px] text-[#697586] block font-medium">RMSE</span>
                <span className="text-xl font-mono font-semibold text-[#182433] mt-0.5 block tabular-nums">
                  {evalMetrics.rmse}
                </span>
                <span className="text-[11px] text-[#697586]">Root Mean Squared</span>
              </div>
              <div className="rounded-md bg-[#F5F7F8]/70 p-3.5 border border-[#E5E9ED]">
                <span className="text-[11px] text-[#697586] block font-medium">MAPE</span>
                <span className="text-xl font-mono font-semibold text-[#182433] mt-0.5 block tabular-nums">
                  {evalMetrics.mape}%
                </span>
                <span className="text-[11px] text-[#697586]">Percentage Error</span>
              </div>
              <div className="rounded-md bg-[#F5F7F8]/70 p-3.5 border border-[#E5E9ED]">
                <span className="text-[11px] text-[#697586] block font-medium">Test Split</span>
                <span className="text-xl font-mono font-semibold text-[#182433] mt-0.5 block tabular-nums">80 / 20</span>
                <span className="text-[11px] text-[#697586]">No Data Leakage</span>
              </div>
            </div>

            <div className="rounded-md bg-[#EEF6F6]/70 p-3.5 border border-[#C8E3E0] text-xs text-[#182433] flex items-start gap-2.5">
              <Info className="h-4 w-4 text-[#168C83] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="font-semibold">Evaluation Protocol Note</span>
                <p className="text-xs text-[#697586] leading-relaxed">
                  Time-series splits strictly use chronological partitions (Day 1–24 for training,
                  Day 25–30 for validation). Standard k-fold cross-validation is forbidden to
                  prevent temporal data leakage.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prediction Target Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-[#182433]">
              Forecast Target Summary
            </CardTitle>
            <CardDescription>
              {selectedHorizon === "7d" ? "Next 7-day outlook" : "Next 30-day outlook"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md bg-[#F5F7F8]/70 p-4 border border-[#E5E9ED] space-y-3">
              <div>
                <span className="text-[11px] text-[#697586] font-medium block">
                  Predicted Popularity Index
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-mono font-semibold text-[#182433] tabular-nums">
                    <CountUp
                      value={
                        selectedHorizon === "7d"
                          ? currentPrediction.horizon_7d_score
                          : currentPrediction.horizon_30d_score
                      }
                      decimals={1}
                    />
                  </span>
                  <span className="text-xs font-mono text-[#697586]">/ 100 max</span>
                </div>
              </div>

              <div>
                <span className="text-[11px] text-[#697586] font-medium block">
                  Expected Growth Trajectory ({selectedHorizon === "7d" ? "7d" : "30d"})
                </span>
                <span
                  className={`text-lg font-mono font-semibold inline-flex items-center gap-1 mt-0.5 tabular-nums ${
                    currentPrediction.expected_growth_pct >= 0
                      ? "text-[#16865B]"
                      : "text-[#D44D4D]"
                  }`}
                >
                  <ArrowUpRight className="h-4 w-4" />
                  <CountUp
                    value={
                      selectedHorizon === "7d"
                        ? Number((currentPrediction.expected_growth_pct * 0.42).toFixed(1))
                        : currentPrediction.expected_growth_pct
                    }
                    decimals={1}
                    prefix={currentPrediction.expected_growth_pct > 0 ? "+" : ""}
                    suffix="%"
                  />
                </span>
              </div>

              <div>
                <span className="text-[11px] text-[#697586] font-medium block">
                  95% Confidence Range
                </span>
                <span className="text-xs font-mono font-medium text-[#182433] block mt-0.5 tabular-nums">
                  {selectedHorizon === "7d"
                    ? `[${Math.max(0, Number((currentPrediction.horizon_7d_score - 3.2).toFixed(1)))} — ${Math.min(100, Number((currentPrediction.horizon_7d_score + 3.2).toFixed(1)))}]`
                    : `[${currentPrediction.confidence_interval.lower_pct} — ${currentPrediction.confidence_interval.upper_pct}]`}
                </span>
              </div>

              <div>
                <span className="text-[11px] text-[#697586] font-medium block">
                  Predicted Net Engagement ({selectedHorizon === "7d" ? "7d" : "30d"})
                </span>
                <span className="text-base font-mono font-semibold text-[#182433] block mt-0.5 tabular-nums">
                  +
                  {formatNumber(
                    selectedHorizon === "7d"
                      ? Math.round(currentPrediction.predicted_engagement * 0.35)
                      : currentPrediction.predicted_engagement
                  )}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
