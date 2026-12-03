import os
import sys
import io
import pandas as pd
from typing import List
from fastapi import APIRouter, UploadFile, File, HTTPException
from backend.app.schemas.data_source import DataSourceItem, ImportHistoryItem, UploadResponse

# Import ML preprocessing pipeline
ml_preprocess_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "machine-learning", "preprocessing"))
if ml_preprocess_path not in sys.path:
    sys.path.append(ml_preprocess_path)

try:
    from pipeline import DataPreprocessingPipeline
except Exception:
    DataPreprocessingPipeline = None

router = APIRouter()

MOCK_DATA_SOURCES = [
    {
        "id": "ds-fb",
        "name": "Facebook Graph API & Page Streamer",
        "type": "Facebook",
        "status": "connected",
        "total_records": 84200,
        "last_sync": "8 mins ago",
        "rate_limit_info": "200 calls/hour per user (Meta Graph v20.0)",
        "description": "Monitors verified Philippine news publishers, community groups, and viral public posts"
    },
    {
        "id": "ds-tt",
        "name": "TikTok Research API & Creator Center",
        "type": "TikTok",
        "status": "connected",
        "total_records": 62500,
        "last_sync": "14 mins ago",
        "rate_limit_info": "1,000 requests/day (Filtered to region: PH)",
        "description": "Tracks trending Philippine hashtags, sounds, viral reels, and live seller metrics"
    },
    {
        "id": "ds-ig",
        "name": "Instagram Graph API (Business Discovery)",
        "type": "Instagram",
        "status": "connected",
        "total_records": 38400,
        "last_sync": "22 mins ago",
        "rate_limit_info": "50 requests/hour (Instagram Graph API)",
        "description": "Aggregates Philippine creator lifestyle, food, travel, and OPM reel engagement"
    },
    {
        "id": "ds-csv",
        "name": "PH Social Media Trends 2026 Archive",
        "type": "CSV",
        "status": "idle",
        "total_records": 45000,
        "last_sync": "Imported Nov 25, 2026",
        "rate_limit_info": "Static preprocessed Taglish/English dataset",
        "description": "Multi-platform historical baseline posts from Philippine digital archives"
    }
]

IMPORT_HISTORY_CACHE = [
    {
        "id": "imp-ph-101",
        "filename": "ph_tiktok_viral_trends_nov2026.csv",
        "imported_at": "2026-11-25 06:15",
        "total_rows": 35000,
        "valid_rows": 34620,
        "duplicates_detected": 280,
        "missing_values_handled": 100,
        "status": "Completed"
    },
    {
        "id": "imp-ph-102",
        "filename": "ph_facebook_public_posts_q4.csv",
        "imported_at": "2026-11-23 18:30",
        "total_rows": 28000,
        "valid_rows": 27550,
        "duplicates_detected": 310,
        "missing_values_handled": 140,
        "status": "Completed"
    },
    {
        "id": "imp-ph-103",
        "filename": "ph_instagram_travel_food_reels.csv",
        "imported_at": "2026-11-20 11:45",
        "total_rows": 16500,
        "valid_rows": 16280,
        "duplicates_detected": 150,
        "missing_values_handled": 70,
        "status": "Completed"
    }
]

@router.get("/sources", response_model=List[DataSourceItem])
async def list_data_sources():
    return [DataSourceItem(**ds) for ds in MOCK_DATA_SOURCES]

@router.get("/history", response_model=List[ImportHistoryItem])
async def list_import_history():
    return [ImportHistoryItem(**h) for h in IMPORT_HISTORY_CACHE]

@router.post("/upload", response_model=UploadResponse)
async def upload_csv_dataset(file: UploadFile = File(...)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files (.csv) are accepted.")

    try:
        content = await file.read()
        df_raw = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read CSV: {str(e)}")

    if len(df_raw) == 0:
        raise HTTPException(status_code=400, detail="CSV file is empty.")

    # Execute Preprocessing Pipeline
    if DataPreprocessingPipeline:
        pipeline = DataPreprocessingPipeline()
        cleaned_df, stats = pipeline.process(df_raw)
        total_rows = stats["initial_rows"]
        valid_rows = stats["valid_rows"]
        duplicates_cleaned = stats["duplicates_removed"]
        missing_handled = stats["missing_values_handled"]
    else:
        total_rows = len(df_raw)
        cleaned_df = df_raw.drop_duplicates()
        duplicates_cleaned = total_rows - len(cleaned_df)
        valid_rows = len(cleaned_df)
        missing_handled = 0

    # Save to import history cache
    new_history = {
        "id": f"imp-ph-{len(IMPORT_HISTORY_CACHE)+101}",
        "filename": file.filename,
        "imported_at": "Just now",
        "total_rows": total_rows,
        "valid_rows": valid_rows,
        "duplicates_detected": duplicates_cleaned,
        "missing_values_handled": missing_handled,
        "status": "Completed"
    }
    IMPORT_HISTORY_CACHE.insert(0, new_history)

    # Convert preview rows to serializable dicts
    preview_rows = cleaned_df.head(5).to_dict(orient="records")

    return UploadResponse(
        filename=file.filename,
        total_rows=total_rows,
        valid_rows=valid_rows,
        duplicates_cleaned=duplicates_cleaned,
        missing_values_handled=missing_handled,
        status="Completed",
        preview=preview_rows
    )
