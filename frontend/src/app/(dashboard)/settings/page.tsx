"use client";

import React, { useState } from "react";
import {
  User,
  Key,
  Sliders,
  CheckCircle2,
  Save,
  Server,
} from "lucide-react";
import { PageHeader, SampleDataBanner } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { API_BASE_URL } from "@/services/api";

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    name: "Juan Dela Cruz",
    email: "admin@trendpredict.ph",
    institution: "Department of Computer Engineering (PH)",
    role: "Lead Machine Learning Researcher",
  });

  const [mlConfig, setMlConfig] = useState({
    kmeansClusters: "4",
    tfidfMaxFeatures: "5000",
    forecastHorizon: "30",
    randomState: "42",
  });

  const [apiKeys, setApiKeys] = useState({
    facebookAppId: "fb_app_9841029348",
    facebookAppSecret: "••••••••••••••••••••••••••••",
    tiktokClientKey: "aw••••••••••••••••",
    instagramAccessToken: "EAAB••••••••••••••••••••••••••••",
    supabaseUrl: "https://yourproject.supabase.co",
  });

  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Philippine Platform Settings & Configuration"
        description="Configure ML model hyperparameters, Supabase database bindings, and API secrets for Facebook, TikTok, and Instagram in the Philippines."
        badge="System Settings"
      />

      <SampleDataBanner message="Security Note: In production, API secrets are stored securely in backend environment variables and Supabase Vault; never exposed to client-side bundles." />

      {savedNotice && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold text-xs">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Settings successfully updated.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* User Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2 text-slate-900 font-bold">
              <User className="h-4 w-4 text-sky-600" />
              Researcher Profile & Academic Laboratory
            </CardTitle>
            <CardDescription>
              Account identification and academic affiliation details
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1 text-xs">
              <label className="text-slate-700 font-semibold">Full Name</label>
              <Input
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div className="space-y-1 text-xs">
              <label className="text-slate-700 font-semibold">Contact Email</label>
              <Input
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
            <div className="space-y-1 text-xs">
              <label className="text-slate-700 font-semibold">Institution / University</label>
              <Input
                value={profile.institution}
                onChange={(e) => setProfile({ ...profile, institution: e.target.value })}
              />
            </div>
            <div className="space-y-1 text-xs">
              <label className="text-slate-700 font-semibold">Role</label>
              <Input
                value={profile.role}
                onChange={(e) => setProfile({ ...profile, role: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Machine Learning Pipeline Parameters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Sliders className="h-4 w-4 text-sky-600" />
              Machine Learning Model Parameters (PH Trends)
            </CardTitle>
            <CardDescription>
              Hyperparameters for Taglish TF-IDF vectorization and time-series forecasting models
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="space-y-1 text-xs">
              <label className="text-slate-700 font-semibold">K-Means Cluster Count (k)</label>
              <Input
                type="number"
                value={mlConfig.kmeansClusters}
                onChange={(e) => setMlConfig({ ...mlConfig, kmeansClusters: e.target.value })}
              />
              <span className="text-[10px] text-slate-600 font-semibold">Default: 4 clusters</span>
            </div>
            <div className="space-y-1 text-xs">
              <label className="text-slate-700 font-semibold">TF-IDF Max Features</label>
              <Input
                type="number"
                value={mlConfig.tfidfMaxFeatures}
                onChange={(e) => setMlConfig({ ...mlConfig, tfidfMaxFeatures: e.target.value })}
              />
              <span className="text-[10px] text-slate-600 font-semibold">Vocabulary cap</span>
            </div>
            <div className="space-y-1 text-xs">
              <label className="text-slate-700 font-semibold">Forecast Horizon (Days)</label>
              <Input
                type="number"
                value={mlConfig.forecastHorizon}
                onChange={(e) => setMlConfig({ ...mlConfig, forecastHorizon: e.target.value })}
              />
              <span className="text-[10px] text-slate-600 font-semibold">7 to 30 days</span>
            </div>
            <div className="space-y-1 text-xs">
              <label className="text-slate-700 font-semibold">Random State Seed</label>
              <Input
                type="number"
                value={mlConfig.randomState}
                onChange={(e) => setMlConfig({ ...mlConfig, randomState: e.target.value })}
              />
              <span className="text-[10px] text-slate-600 font-semibold">Reproducibility</span>
            </div>
          </CardContent>
        </Card>

        {/* Data Source & API Keys for FB, TikTok, IG */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Key className="h-4 w-4 text-sky-600" />
              Meta (Facebook/Instagram) & TikTok API Credentials
            </CardTitle>
            <CardDescription>
              API credentials for Philippine stream ingestion and Supabase PostgreSQL integration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1 text-xs">
                <label className="text-slate-700 font-semibold">Meta / Facebook App ID</label>
                <Input
                  value={apiKeys.facebookAppId}
                  onChange={(e) => setApiKeys({ ...apiKeys, facebookAppId: e.target.value })}
                />
              </div>
              <div className="space-y-1 text-xs">
                <label className="text-slate-700 font-semibold">Meta / Facebook App Secret</label>
                <Input
                  type="password"
                  value={apiKeys.facebookAppSecret}
                  onChange={(e) => setApiKeys({ ...apiKeys, facebookAppSecret: e.target.value })}
                />
              </div>
              <div className="space-y-1 text-xs">
                <label className="text-slate-700 font-semibold">TikTok Research Client Key</label>
                <Input
                  type="password"
                  value={apiKeys.tiktokClientKey}
                  onChange={(e) => setApiKeys({ ...apiKeys, tiktokClientKey: e.target.value })}
                />
              </div>
              <div className="space-y-1 text-xs">
                <label className="text-slate-700 font-semibold">Instagram Graph Token</label>
                <Input
                  type="password"
                  value={apiKeys.instagramAccessToken}
                  onChange={(e) => setApiKeys({ ...apiKeys, instagramAccessToken: e.target.value })}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200">
              <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                <Server className="h-4 w-4 text-emerald-600" />
                <span>Backend REST Endpoint: {API_BASE_URL} (FastAPI)</span>
              </div>
              <Button type="submit" size="sm">
                <Save className="h-4 w-4" />
                Save Philippine Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
