import hashlib
from typing import Tuple, List, Dict, Any
import pandas as pd

def compute_content_hash(text: str, platform: str = "") -> str:
    """Computes a unique SHA-256 hash based on normalized content and platform."""
    normalized = f"{platform.lower().strip()}:{text.lower().strip()}"
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()

def deduplicate_dataframe(df: pd.DataFrame, content_col: str = "content", platform_col: str = "platform") -> Tuple[pd.DataFrame, Dict[str, int]]:
    """
    Deduplicates a social media dataframe using content hashing.
    Returns:
        (clean_df, stats_dict)
    """
    initial_rows = len(df)
    
    if content_col not in df.columns:
        return df, {"initial": initial_rows, "duplicates_removed": 0, "final": initial_rows}

    # Generate content hash
    if platform_col in df.columns:
        df["content_hash"] = df.apply(
            lambda r: compute_content_hash(str(r[content_col]), str(r[platform_col])),
            axis=1
        )
    else:
        df["content_hash"] = df[content_col].apply(lambda c: compute_content_hash(str(c)))

    # Drop duplicates by content hash
    deduped_df = df.drop_duplicates(subset=["content_hash"]).copy()
    duplicates_removed = initial_rows - len(deduped_df)

    stats = {
        "initial": initial_rows,
        "duplicates_removed": duplicates_removed,
        "final": len(deduped_df),
        "dedup_percentage": round((duplicates_removed / initial_rows) * 100, 2) if initial_rows > 0 else 0.0
    }

    return deduped_df, stats
