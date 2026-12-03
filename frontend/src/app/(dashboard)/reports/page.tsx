"use client";

import React, { useState } from "react";
import {
  FileText,
  Download,
  FileSpreadsheet,
  Sparkles,
} from "lucide-react";
import { PageHeader, SampleDataBanner } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { MOCK_REPORTS } from "@/services/mockData";
import { ReportItem } from "@/types";
import { formatNumber } from "@/lib/utils";

export default function ReportsPage() {
  const [reportType, setReportType] = useState<ReportItem["type"]>("Trend Analysis");
  const [timeRange, setTimeRange] = useState("Last 30 Days");
  const [reportFormat, setReportFormat] = useState<"PDF" | "CSV">("PDF");
  const [recentReports, setRecentReports] = useState<ReportItem[]>(MOCK_REPORTS);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const newReport: ReportItem = {
        id: `REP-${Date.now().toString().slice(-4)}`,
        title: `PH ${reportType} Report (${timeRange})`,
        type: reportType,
        generated_at: new Date().toISOString().split("T")[0],
        format: reportFormat,
        records_analyzed: 185120,
        size: reportFormat === "PDF" ? "3.2 MB" : "1.1 MB",
      };
      setRecentReports([newReport, ...recentReports]);
      setIsGenerating(false);
    }, 1200);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Predictive Analytics & Research Reports"
        description="Compile and export structured trend evaluation briefings, ML forecast summaries, and Taglish sentiment audits in PDF or CSV formats."
        badge="Audit & Publication Ready"
      />

      <SampleDataBanner message="Reports aggregate processed social post metrics, TF-IDF cluster frequencies, and forward ML predictions into publication-ready formats." />

      {/* Generate Report Configuration Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2 text-slate-900 font-bold">
            <Sparkles className="h-4 w-4 text-sky-600" />
            Generate Custom Analytics Report
          </CardTitle>
          <CardDescription>
            Select report parameters, metric scope, and export format
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5 text-xs">
              <label className="text-slate-800 font-bold">Report Domain:</label>
              <Select value={reportType} onChange={(e) => setReportType(e.target.value as ReportItem["type"])} className="bg-white text-slate-900 border-slate-300 font-semibold">
                <option value="Trend Analysis">Trend Analysis & Popularity Dynamics</option>
                <option value="Predictions">Machine Learning 7d/30d Forecasts</option>
                <option value="Sentiment">Comprehensive Sentiment Audit</option>
                <option value="Platform Comparison">Cross-Platform Engagement Comparison</option>
              </Select>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-slate-800 font-bold">Sampling Horizon:</label>
              <Select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="bg-white text-slate-900 border-slate-300 font-semibold">
                <option value="Last 7 Days">Last 7 Days</option>
                <option value="Last 30 Days">Last 30 Days</option>
                <option value="Last 90 Days">Last 90 Days</option>
                <option value="Full Historical Corpus">Full Historical Corpus</option>
              </Select>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-slate-800 font-bold">Export Format:</label>
              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setReportFormat("PDF")}
                  className={`flex-1 h-9 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    reportFormat === "PDF"
                      ? "border-sky-600 bg-sky-50 text-sky-700 shadow-xs"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" /> PDF Document
                </button>
                <button
                  type="button"
                  onClick={() => setReportFormat("CSV")}
                  className={`flex-1 h-9 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    reportFormat === "CSV"
                      ? "border-sky-600 bg-sky-50 text-sky-700 shadow-xs"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" /> CSV Dataset
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <Button size="sm" onClick={handleGenerate} disabled={isGenerating} className="font-bold">
              <Download className="h-4 w-4" />
              {isGenerating ? "Compiling Report..." : "Generate & Export"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Available & Historical Reports Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900">Available Generated Reports</CardTitle>
              <CardDescription>
                Download pre-compiled executive briefs and raw metric exports
              </CardDescription>
            </div>
            <Badge variant="azure" className="font-bold">
              {recentReports.length} Reports Ready
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 uppercase font-bold text-[11px]">
                  <th className="py-3.5 pl-6">Report Title</th>
                  <th className="py-3.5 px-3">Category</th>
                  <th className="py-3.5 px-3">Records Analyzed</th>
                  <th className="py-3.5 px-3">Format</th>
                  <th className="py-3.5 px-3">File Size</th>
                  <th className="py-3.5 px-3">Generated</th>
                  <th className="py-3.5 pr-6 text-right">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                {recentReports.map((report) => (
                  <tr key={report.id} className="hover:bg-sky-50/40 transition-colors">
                    <td className="py-4 pl-6 font-bold text-slate-900 flex items-center gap-2">
                      {report.format === "PDF" ? (
                        <FileText className="h-4 w-4 text-rose-600 shrink-0" />
                      ) : (
                        <FileSpreadsheet className="h-4 w-4 text-emerald-600 shrink-0" />
                      )}
                      <span>{report.title}</span>
                    </td>
                    <td className="py-4 px-3 text-slate-700 font-medium">{report.type}</td>
                    <td className="py-4 px-3 text-slate-900 font-mono font-bold">
                      {formatNumber(report.records_analyzed)}
                    </td>
                    <td className="py-4 px-3">
                      <Badge variant="outline" className="text-[10px] font-bold">
                        {report.format}
                      </Badge>
                    </td>
                    <td className="py-4 px-3 text-slate-700 font-medium">{report.size}</td>
                    <td className="py-4 px-3 text-slate-700 text-[11px] font-medium">{report.generated_at}</td>
                    <td className="py-4 pr-6 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="h-7 px-2.5 text-xs text-sky-700 font-bold hover:text-sky-800 hover:bg-sky-50"
                        onClick={() => alert(`Downloading ${report.title} (${report.format})`)}
                      >
                        <Download className="h-3 w-3 mr-1" />
                        Download
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
