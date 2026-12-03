import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, Any, Tuple

# Multipliers calibrated to reflect relative user effort and viral distribution across platforms:
# Shares/Reposts reflect active distribution; Comments reflect high investment; Likes reflect low investment.
ENGAGEMENT_WEIGHTS = {
    "Facebook": {
        "likes": 1.0,
        "comments": 2.5,
        "shares": 3.5,
        "views": 0.01
    },
    "TikTok": {
        "likes": 1.0,
        "comments": 2.0,
        "shares": 3.0,
        "views": 0.02
    },
    "Instagram": {
        "likes": 1.0,
        "comments": 2.5,
        "shares": 3.0,
        "views": 0.015
    },
    "Default": {
        "likes": 1.0,
        "comments": 2.0,
        "shares": 3.0,
        "views": 0.01
    }
}

def normalize_timestamp(val: Any) -> str:
    """Normalizes various date formats into standard ISO 8601 string."""
    if pd.isna(val) or val is None or val == "":
        return datetime.utcnow().isoformat()
    try:
        dt = pd.to_datetime(val)
        return dt.isoformat()
    except Exception:
        return datetime.utcnow().isoformat()

def calculate_normalized_engagement(row: pd.Series) -> float:
    """
    Calculates weighted engagement score calibrated to each platform's interaction mechanics.
    """
    platform = str(row.get("platform", "Default")).strip()
    weights = ENGAGEMENT_WEIGHTS.get(platform, ENGAGEMENT_WEIGHTS["Default"])

    likes = float(row.get("likes", 0) or 0)
    comments = float(row.get("comments", 0) or 0)
    shares = float(row.get("shares", 0) or 0)
    views = float(row.get("views", 0) or 0)

    score = (
        (likes * weights["likes"]) +
        (comments * weights["comments"]) +
        (shares * weights["shares"]) +
        (views * weights["views"])
    )
    return round(score, 2)

def handle_missing_values(df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, int]]:
    """Imputes missing metrics and required fields."""
    missing_counts = df.isna().sum().to_dict()
    total_handled = sum(missing_counts.values())

    cleaned = df.copy()
    numeric_cols = ["likes", "comments", "shares", "views"]
    for col in numeric_cols:
        if col in cleaned.columns:
            cleaned[col] = pd.to_numeric(cleaned[col], errors="coerce").fillna(0).astype(int)
        else:
            cleaned[col] = 0

    if "platform" in cleaned.columns:
        cleaned["platform"] = cleaned["platform"].fillna("Facebook")
    else:
        cleaned["platform"] = "Facebook"

    if "content" in cleaned.columns:
        cleaned["content"] = cleaned["content"].fillna("")

    return cleaned, {"total_missing_imputed": total_handled}
