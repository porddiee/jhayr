"use client";

import React, { useState, useEffect } from "react";
import {
  Smile,
  Meh,
  Frown,
  Info,
  Sparkles,
  Send,
  Flame,
  TrendingDown,
} from "lucide-react";
import { PageHeader, SampleDataBanner } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api } from "@/services/api";
import { MOCK_SENTIMENT_DATA } from "@/services/mockData";
import { SentimentAnalysisResult } from "@/types";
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
  AreaChart,
  Area,
} from "recharts";

export default function SentimentAnalysisPage() {
  const [data, setData] = useState<SentimentAnalysisResult>(MOCK_SENTIMENT_DATA);
  const [testText, setTestText] = useState<string>("Grabe super proud pinoy to see BINI and SB19 dominating global charts! Solid bop!");
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{
    score: number;
    label: string;
    positive_words: string[];
    negative_words: string[];
  } | null>({
    score: 0.88,
    label: "positive",
    positive_words: ["proud", "proudpinoy", "solid", "bop"],
    negative_words: [],
  });

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.getSentimentSummary();
        if (res && res.overall) {
          setData(res);
        }
      } catch (err) {
        console.error("Failed to load sentiment summary:", err);
      }
    }
    loadData();
  }, []);

  const handleTestSentiment = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!testText.trim()) return;

    setIsTesting(true);
    try {
      const res = await api.analyzeTextSentiment(testText);
      setTestResult(res);
    } catch (err) {
      console.error("Error analyzing text sentiment:", err);
    } finally {
      setIsTesting(false);
    }
  };

  const sampleSnippets = [
    {
      label: "P-Pop Fan Rave",
      text: "Grabe super proud pinoy to see BINI and SB19 dominating global charts! Solid bop!",
    },
    {
      label: "EDSA Commute Complaint",
      text: "Sobrang traffic na naman sa EDSA Guadalupe, hassle talaga at late na naman sa work.",
    },
    {
      label: "TikTok Budol Review",
      text: "Nag-checkout ako sa yellow basket ng TikTok shop super sulit at mura ng travel bag!",
    },
    {
      label: "Smishing Scam Warning",
      text: "BABALA: Wag niyo iclick yung text link nagpapanggap na bangko, phishing scam yan!",
    },
    {
      label: "Factual Transit Update",
      text: "LRT-1 extension line schedule and operational timetable update posted today.",
    },
  ];

  const { overall, by_platform, by_topic, sentiment_over_time, most_positive, most_negative } = data;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Philippine Audience Sentiment & Polarity Analysis"
        description="Natural language processing sentiment classification across Philippine social feeds, identifying positive, negative, and neutral polarity across Facebook, TikTok, and Instagram in Taglish and Filipino."
        badge="Phase 5: Taglish Sentiment NLP"
      />

      <SampleDataBanner message="Lexicon + Taglish-tuned polarity classification. Evaluated on Philippine Facebook posts, TikTok comments, and Instagram Reels discussions." />

      {/* Interactive Taglish Sentiment Tester */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-600" />
              <CardTitle className="text-sm font-bold text-slate-900">Interactive Taglish Polarity Inspector</CardTitle>
            </div>
            <Badge variant="azure" className="text-[10px] font-bold">
              Live ML Model Inference
            </Badge>
          </div>
          <CardDescription>
            Test any Tagalog, English, or Taglish social media caption to inspect continuous sentiment scoring and lexical triggers
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleTestSentiment} className="flex gap-2">
            <Input
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              placeholder="Type or paste any Philippine post caption (e.g., 'Sobrang sulit ng budol find na ito, solid!')..."
              className="text-xs font-semibold"
            />
            <Button size="sm" type="submit" disabled={isTesting} className="shrink-0 font-bold">
              <Send className="h-3.5 w-3.5 mr-1.5" />
              {isTesting ? "Analyzing..." : "Analyze Sentiment"}
            </Button>
          </form>

          {/* Quick preset pills */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-700 font-bold text-[11px] mr-1">Presets:</span>
            {sampleSnippets.map((snippet) => (
              <button
                key={snippet.label}
                type="button"
                onClick={() => {
                  setTestText(snippet.text);
                }}
                className="text-[11px] px-2.5 py-1 rounded-full border border-slate-300 bg-white text-slate-700 font-semibold hover:border-sky-500 hover:text-sky-700 hover:bg-sky-50 transition-colors"
              >
                {snippet.label}
              </button>
            ))}
          </div>

          {/* Inference Output Card */}
          {testResult && (
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">Classification Result:</span>
                  <Badge
                    variant={
                      testResult.label === "positive"
                        ? "positive"
                        : testResult.label === "negative"
                        ? "negative"
                        : "default"
                    }
                    className="font-bold"
                  >
                    {testResult.label.toUpperCase()}
                  </Badge>
                  <span className="text-xs text-slate-700 font-mono font-semibold">
                    Score: <strong className="text-slate-900">{testResult.score > 0 ? `+${testResult.score}` : testResult.score}</strong>
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {testResult.positive_words.map((w) => (
                    <span
                      key={w}
                      className="text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-50 text-emerald-800 border border-emerald-300"
                    >
                      +{w}
                    </span>
                  ))}
                  {testResult.negative_words.map((w) => (
                    <span
                      key={w}
                      className="text-[10px] px-2 py-0.5 rounded font-bold bg-rose-50 text-rose-800 border border-rose-300"
                    >
                      -{w}
                    </span>
                  ))}
                  {testResult.positive_words.length === 0 && testResult.negative_words.length === 0 && (
                    <span className="text-[10px] text-slate-600 font-medium italic">
                      No explicit polar keywords detected; classified as neutral/objective tone.
                    </span>
                  )}
                </div>
              </div>

              {/* Mini Polarity Meter */}
              <div className="w-full sm:w-48 space-y-1 shrink-0">
                <div className="flex justify-between text-[10px] text-slate-600 font-bold">
                  <span>-1.0 (Neg)</span>
                  <span>0.0</span>
                  <span>+1.0 (Pos)</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden relative border border-slate-300">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      testResult.score > 0 ? "bg-emerald-600" : testResult.score < 0 ? "bg-rose-600" : "bg-slate-400"
                    }`}
                    style={{
                      width: `${Math.abs(testResult.score) * 50}%`,
                      marginLeft: testResult.score >= 0 ? "50%" : `${(1 + testResult.score) * 50}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Polarity Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-emerald-200 bg-emerald-50/50 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">
              Positive Sentiment
            </span>
            <Smile className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-950">
              {overall.positive_pct}%
            </span>
            <span className="text-xs text-emerald-800 font-bold">
              ({formatNumber((overall.total_analyzed * overall.positive_pct) / 100)} posts)
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-700 font-medium">
            Predominantly driven by P-Pop music releases, Siargao island travel, and viral budol finds
          </p>
        </Card>

        <Card className="border-slate-300 bg-slate-50 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Neutral Sentiment
            </span>
            <Meh className="h-5 w-5 text-slate-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">
              {overall.neutral_pct}%
            </span>
            <span className="text-xs text-slate-700 font-bold">
              ({formatNumber((overall.total_analyzed * overall.neutral_pct) / 100)} posts)
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-700 font-medium">
            Composed of factual announcements, commuter schedules, and BPO job descriptions
          </p>
        </Card>

        <Card className="border-rose-200 bg-rose-50/50 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-900">
              Negative Sentiment
            </span>
            <Frown className="h-5 w-5 text-rose-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-rose-950">
              {overall.negative_pct}%
            </span>
            <span className="text-xs text-rose-800 font-bold">
              ({formatNumber((overall.total_analyzed * overall.negative_pct) / 100)} posts)
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-700 font-medium">
            Centered on Metro Manila traffic jams, smishing text scams, and commute delays
          </p>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Sentiment Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">Sentiment Trajectory Over Time</CardTitle>
            <CardDescription>
              Chronological shifts in Philippine audience tone
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sentiment_over_time} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} tickLine={false} />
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
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
                  <Area type="monotone" dataKey="positive" name="Positive %" stroke="#16a34a" fill="#16a34a" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="neutral" name="Neutral %" stroke="#64748b" fill="#64748b" fillOpacity={0.15} />
                  <Area type="monotone" dataKey="negative" name="Negative %" stroke="#e11d48" fill="#e11d48" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Sentiment By Platform */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">Sentiment Distribution by Platform</CardTitle>
            <CardDescription>
              Comparing audience tone across Facebook, TikTok, and Instagram
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={by_platform} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="platform" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} tickLine={false} />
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
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
                  <Bar dataKey="positive" name="Positive %" fill="#16a34a" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="neutral" name="Neutral %" fill="#64748b" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="negative" name="Negative %" fill="#e11d48" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sentiment Breakdown by Topic */}
      {by_topic && by_topic.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">Sentiment Breakdown by Detected Philippine Topic</CardTitle>
            <CardDescription>
              Polarity breakdown and average score across specific thematic streams
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 font-bold uppercase text-[11px]">
                    <th className="py-2.5 px-3">Topic</th>
                    <th className="py-2.5 px-3 text-emerald-800">Positive %</th>
                    <th className="py-2.5 px-3 text-slate-800">Neutral %</th>
                    <th className="py-2.5 px-3 text-rose-800">Negative %</th>
                    <th className="py-2.5 px-3 text-right">Polarity Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                  {by_topic.map((t) => (
                    <tr key={t.topic} className="hover:bg-sky-50/50 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-slate-900">{t.topic}</td>
                      <td className="py-2.5 px-3 text-emerald-800 font-bold">{t.positive}%</td>
                      <td className="py-2.5 px-3 text-slate-700 font-semibold">{t.neutral}%</td>
                      <td className="py-2.5 px-3 text-rose-800 font-bold">{t.negative}%</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold">
                        <Badge variant={t.score >= 0.2 ? "positive" : t.score <= -0.2 ? "negative" : "default"}>
                          {t.score > 0 ? `+${t.score.toFixed(2)}` : t.score.toFixed(2)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Most Positive and Most Negative Topics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Most Positive */}
        <Card className="border-emerald-200 bg-white">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2 text-emerald-900 font-bold">
              <Flame className="h-4 w-4 text-emerald-600" />
              Highest Positive Polarity Topics
            </CardTitle>
            <CardDescription>Topics with top positive sentiment scores and driving keywords</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {most_positive.map((item) => (
              <div key={item.topic} className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">{item.topic}</span>
                  <Badge variant="positive" className="font-bold">Score: +{item.score}</Badge>
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {item.dominant_keywords.map((kw) => (
                    <span key={kw} className="text-[10px] px-2 py-0.5 rounded font-bold bg-white text-emerald-900 border border-emerald-300 shadow-2xs">
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Most Negative */}
        <Card className="border-rose-200 bg-white">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2 text-rose-900 font-bold">
              <TrendingDown className="h-4 w-4 text-rose-600" />
              Highest Negative Polarity Topics
            </CardTitle>
            <CardDescription>Topics associated with public frustration, scams, or urban disruption</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {most_negative.map((item) => (
              <div key={item.topic} className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">{item.topic}</span>
                  <Badge variant="negative" className="font-bold">Score: {item.score}</Badge>
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {item.dominant_keywords.map((kw) => (
                    <span key={kw} className="text-[10px] px-2 py-0.5 rounded font-bold bg-white text-rose-900 border border-rose-300 shadow-2xs">
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* NLP Limitations Banner */}
      <Card className="bg-sky-50/70 border-sky-200">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs text-slate-800">
            <h4 className="font-bold text-slate-950">
              🇵🇭 Philippine NLP Research Note: Taglish Slang & Sarcasm Nuances
            </h4>
            <p className="text-slate-700 leading-relaxed font-medium">
              Philippine social media discourse features heavy Tagalog-English code-switching (Taglish) and internet slang (e.g., &ldquo;nakaka-proud&rdquo;, &ldquo;budol&rdquo;, &ldquo;dasurv&rdquo;, &ldquo;lods&rdquo;, &ldquo;awit&rdquo;). Baseline sentiment models are augmented with a customized Philippine colloquial lexicon to minimize false negatives on culturally specific expressions. Posts involving sarcastic hyperbole (e.g., &ldquo;ang galing ng traffic!&rdquo;) present documented polarity reversal challenges for dictionary-based classifiers.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
