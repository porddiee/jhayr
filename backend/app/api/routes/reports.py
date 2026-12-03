from typing import List
from pydantic import BaseModel
from fastapi import APIRouter

router = APIRouter()

class ReportItemModel(BaseModel):
    id: str
    title: str
    type: str
    generated_at: str
    format: str
    size: str
    records_analyzed: int

class GenerateReportRequest(BaseModel):
    type: str = "Trend Analysis"
    format: str = "PDF"
    time_range: str = "Last 30 Days"

MOCK_REPORTS_DB = [
    {
        "id": "rep-ph-1",
        "title": "Philippine Q4 Social Media Trends & Viral Velocity Briefing",
        "type": "Trend Analysis",
        "generated_at": "2026-11-25 07:00",
        "format": "PDF",
        "size": "3.2 MB",
        "records_analyzed": 185100
    },
    {
        "id": "rep-ph-2",
        "title": "30-Day P-Pop & TikTok Live Selling ML Forecast",
        "type": "Predictions",
        "generated_at": "2026-11-24 16:20",
        "format": "PDF",
        "size": "2.1 MB",
        "records_analyzed": 110500
    },
    {
        "id": "rep-ph-3",
        "title": "Taglish & Filipino Audience Sentiment Corpus",
        "type": "Sentiment",
        "generated_at": "2026-11-23 21:10",
        "format": "CSV",
        "size": "18.6 MB",
        "records_analyzed": 185100
    },
    {
        "id": "rep-ph-4",
        "title": "Cross-Platform FB vs TikTok vs IG Engagement Benchmark (PH)",
        "type": "Platform Comparison",
        "generated_at": "2026-11-22 14:00",
        "format": "PDF",
        "size": "2.9 MB",
        "records_analyzed": 185100
    }
]

@router.get("", response_model=List[ReportItemModel])
async def list_reports():
    return [ReportItemModel(**r) for r in MOCK_REPORTS_DB]

@router.post("/generate", response_model=ReportItemModel)
async def generate_report(req: GenerateReportRequest):
    new_rep = {
        "id": "rep-ph-new",
        "title": f"Philippine {req.time_range} {req.type} Executive Briefing",
        "type": req.type,
        "generated_at": "Just now",
        "format": req.format,
        "size": "2.4 MB" if req.format == "PDF" else "8.1 MB",
        "records_analyzed": 185100
    }
    return ReportItemModel(**new_rep)
