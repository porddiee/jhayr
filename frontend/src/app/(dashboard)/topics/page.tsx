"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Layers,
  Cpu,
  RefreshCw,
  Info,
  BookOpen,
  Sliders,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { PageHeader, SampleDataBanner } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { api } from "@/services/api";
import { MOCK_TOPIC_CLUSTERS } from "@/services/mockData";
import { TopicCluster } from "@/types";
import { formatNumber } from "@/lib/utils";

const DEFAULT_LIMITATIONS = {
  multilingual_code_switching: "Taglish expressions switch unpredictably between Tagalog root verbs and English nouns, requiring bilingual stop-word pruning.",
  colloquial_slang: "Rapid slang evolution (e.g., 'budol', 'dasurv', 'lods') requires continual vocabulary adaptation.",
  sarcasm_and_irony: "Literal Bag-of-Words TF-IDF vectors cannot reliably detect ironic context without transformer attention.",
  sublinear_scaling: "Sublinear term scaling mitigates common stop-word dominance across high-frequency conversational threads.",
};

export default function TopicsPage() {
  const [clusters, setClusters] = useState<TopicCluster[]>(MOCK_TOPIC_CLUSTERS);
  const [activeClusterId, setActiveClusterId] = useState<number>(0);
  const [kClusters, setKClusters] = useState<number>(4);
  const [isClustering, setIsClustering] = useState<boolean>(false);
  const [clusterNotice, setClusterNotice] = useState<string | null>(null);
  const [limitations, setLimitations] = useState(DEFAULT_LIMITATIONS);

  useEffect(() => {
    async function loadClusters() {
      try {
        const res = await api.getTopicClusters();
        if (res && res.length > 0) {
          setClusters(res);
        }
      } catch (err) {
        console.error("Failed to load clusters:", err);
      }
    }
    loadClusters();
  }, []);

  const handleRunClustering = async () => {
    setIsClustering(true);
    setClusterNotice(null);
    try {
      const res = await api.triggerTopicDiscovery(kClusters);
      if (res && res.clusters) {
        setClusters(res.clusters);
        setActiveClusterId(res.clusters[0]?.cluster_id || 0);
        if (res.limitations) {
          setLimitations((prev) => ({ ...prev, ...res.limitations }));
        }
        setClusterNotice(`Successfully clustered corpus into ${kClusters} distinct semantic topics using K-Means.`);
      }
    } catch (err) {
      console.error("Clustering run failed:", err);
    } finally {
      setIsClustering(false);
    }
  };

  const activeCluster = clusters.find((c) => c.cluster_id === activeClusterId) || clusters[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Unsupervised Topic Discovery & Clustering"
        description="Discover hidden thematic structures in Philippine social media discussions using TF-IDF feature extraction and K-Means vector quantization."
        badge="Phase 4: TF-IDF & K-Means"
      >
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-700 font-bold">
            <span>Clusters (k):</span>
            <Select
              value={kClusters.toString()}
              onChange={(e) => setKClusters(Number(e.target.value))}
              className="w-16 h-8 text-xs py-1 font-bold bg-white text-slate-900 border-slate-300"
            >
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5</option>
              <option value="6">6</option>
            </Select>
          </div>
          <Button
            size="sm"
            onClick={handleRunClustering}
            disabled={isClustering}
            className="flex items-center gap-1.5 font-bold"
          >
            {isClustering ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Sliders className="h-4 w-4" />
            )}
            {isClustering ? "Clustering Corpus..." : `Re-Cluster Corpus (k=${kClusters})`}
          </Button>
        </div>
      </PageHeader>

      <SampleDataBanner message="TF-IDF Vectorizer with English + Filipino stop-word pruning paired with Scikit-learn K-Means. Evaluated on deduplicated Philippine Facebook, TikTok, and Instagram social feeds." />

      {clusterNotice && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-900 flex items-start gap-2.5 animate-in fade-in">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
          <div>
            <span className="font-bold text-emerald-950">K-Means Vector Quantization Complete</span>
            <p className="text-[11px] text-emerald-800 font-medium mt-0.5">{clusterNotice}</p>
          </div>
        </div>
      )}

      {/* Cluster Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {clusters.map((cluster) => {
          const isSelected = cluster.cluster_id === activeClusterId;
          return (
            <div
              key={cluster.cluster_id}
              onClick={() => setActiveClusterId(cluster.cluster_id)}
              className={`cursor-pointer rounded-xl border p-4 transition-all duration-200 ${
                isSelected
                  ? "border-sky-500 bg-sky-50/70 shadow-sm ring-2 ring-sky-500/20"
                  : "border-slate-200 bg-white hover:border-sky-300 hover:bg-slate-50/60"
              }`}
            >
              <div className="flex items-center justify-between pb-2">
                <Badge variant={isSelected ? "azure" : "default"}>
                  Cluster #{cluster.cluster_id}
                </Badge>
                <span className="text-xs font-bold text-sky-700">
                  {cluster.percentage}%
                </span>
              </div>
              <h3 className="font-bold text-sm text-slate-900 line-clamp-2 mt-1 min-h-[2.5rem]">
                {cluster.cluster_name}
              </h3>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-600 font-semibold pt-2 border-t border-slate-200">
                <span>{formatNumber(cluster.posts_count)} posts</span>
                <span>Avg Eng: {formatNumber(cluster.avg_engagement)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Cluster Deep Dive */}
      {activeCluster && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* TF-IDF Top Keywords for Cluster */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2 text-slate-900">
                <Cpu className="h-4 w-4 text-sky-600" />
                Salient TF-IDF N-Grams
              </CardTitle>
              <CardDescription>
                Cluster #{activeCluster.cluster_id}: {activeCluster.cluster_name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeCluster.top_keywords.map((kw) => (
                <div key={kw.term} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-900">#{kw.term}</span>
                    <span className="text-slate-600 font-mono font-bold text-[11px]">TF-IDF: {kw.tfidf_score.toFixed(2)}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all duration-500"
                      style={{ width: `${Math.min(100, kw.tfidf_score * 100)}%` }}
                    />
                  </div>
                </div>
              ))}

              <div className="pt-3 text-[11px] text-slate-600 font-medium border-t border-slate-200 flex items-start gap-1.5">
                <Info className="h-3.5 w-3.5 text-sky-600 shrink-0 mt-0.5" />
                <span>
                  TF-IDF weights represent statistical term salience from centroid coordinates: <code className="text-sky-700 font-bold">W(t,d) = TF(t,d) × log(N/DF(t))</code> with sublinear term scaling.
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Representative Sample Posts */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm flex items-center gap-2 text-slate-900">
                    <Layers className="h-4 w-4 text-sky-600" />
                    Centroid-Nearest Representative Posts
                  </CardTitle>
                  <CardDescription>
                    Social posts positioned closest to the cluster center in vector space
                  </CardDescription>
                </div>
                <Badge variant="azure" className="font-mono text-[11px]">
                  {formatNumber(activeCluster.posts_count)} Posts in Cluster
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeCluster.sample_posts && activeCluster.sample_posts.length > 0 ? (
                activeCluster.sample_posts.map((post, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2 hover:border-sky-300 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className={
                            post.platform === "TikTok"
                              ? "border-cyan-300 text-cyan-800 bg-cyan-50 font-bold"
                              : post.platform === "Instagram"
                              ? "border-pink-300 text-pink-800 bg-pink-50 font-bold"
                              : "border-blue-300 text-blue-800 bg-blue-50 font-bold"
                          }
                        >
                          {post.platform}
                        </Badge>
                        <span className="text-[11px] text-slate-600 font-semibold">
                          {idx === 0 ? "Centroid Closest (argmin)" : "Peak Engagement Sample"}
                        </span>
                      </div>
                      <span className="text-slate-600 font-semibold text-[11px]">
                        Engagement Score: <strong className="text-slate-900 font-bold">{formatNumber(post.engagement)}</strong>
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 font-medium leading-relaxed italic">
                      &ldquo;{post.text}&rdquo;
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-600 font-medium py-6 text-center">
                  No sample posts recorded for this cluster.
                </div>
              )}

              {/* Model Specifications */}
              <div className="rounded-xl bg-sky-50/60 p-3.5 border border-sky-100 text-xs text-slate-700 flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold text-sky-950">Feature Extraction Parameters:</span>
                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                    N-Gram Range: (1, 2) | Sublinear TF: True | Stopwords: Taglish + English standard | Clustering: Scikit-learn K-Means (k-means++, n_init=10, random_state=42).
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Documented Model Limitations Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2 text-slate-900">
            <BookOpen className="h-4 w-4 text-amber-600" />
            Machine Learning Model Limitations & Philippine Linguistic Context
          </CardTitle>
          <CardDescription>
            Documented limitations regarding sarcasm, colloquial slang, and multilingual Taglish content
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-amber-50/60 border border-amber-200 p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                Multilingual Code-Switching (Taglish)
              </div>
              <p className="text-[11px] text-slate-700 font-medium leading-relaxed">
                {limitations.multilingual_code_switching}
              </p>
            </div>

            <div className="rounded-xl bg-amber-50/60 border border-amber-200 p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                Colloquial Slang & Rapid Semantic Drift
              </div>
              <p className="text-[11px] text-slate-700 font-medium leading-relaxed">
                {limitations.colloquial_slang}
              </p>
            </div>

            <div className="rounded-xl bg-amber-50/60 border border-amber-200 p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                Sarcasm & Irony in Unsupervised Bag-of-Words
              </div>
              <p className="text-[11px] text-slate-700 font-medium leading-relaxed">
                {limitations.sarcasm_and_irony}
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Sublinear Frequency Mitigation
              </div>
              <p className="text-[11px] text-slate-700 font-medium leading-relaxed">
                {limitations.sublinear_scaling}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
