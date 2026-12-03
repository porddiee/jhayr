from typing import Tuple, Dict, Any, List
import pandas as pd
from cleaner import clean_taglish_text, extract_hashtags
from deduplicator import deduplicate_dataframe
from normalizer import handle_missing_values, calculate_normalized_engagement, normalize_timestamp

class DataPreprocessingPipeline:
    """
    Standardized multi-platform social media data preprocessing pipeline
    focusing on Philippine platforms: Facebook, TikTok, and Instagram.
    """
    REQUIRED_COLUMNS = ["content"]
    
    def __init__(self):
        self.stats: Dict[str, Any] = {}

    def process(self, df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """
        Executes end-to-end cleaning, deduplication, timestamp normalization,
        and engagement scoring.
        """
        initial_count = len(df)
        
        # 1. Impute missing values
        df_imputed, missing_stats = handle_missing_values(df)

        # 2. Clean text & normalize Taglish slang
        df_imputed["cleaned_content"] = df_imputed["content"].apply(clean_taglish_text)
        df_imputed["hashtags"] = df_imputed["content"].apply(extract_hashtags)

        # 3. Deduplicate using content hash
        df_deduped, dedup_stats = deduplicate_dataframe(df_imputed, content_col="cleaned_content")

        # 4. Standardize timestamps
        if "published_at" in df_deduped.columns:
            df_deduped["published_at"] = df_deduped["published_at"].apply(normalize_timestamp)
        else:
            df_deduped["published_at"] = normalize_timestamp(None)

        # 5. Compute normalized platform-weighted engagement score
        df_deduped["engagement_score"] = df_deduped.apply(calculate_normalized_engagement, axis=1)

        # 6. Ensure unique post IDs
        if "post_id" not in df_deduped.columns:
            df_deduped["post_id"] = [f"PH-POST-{i+1:05d}" for i in range(len(df_deduped))]

        self.stats = {
            "initial_rows": initial_count,
            "valid_rows": len(df_deduped),
            "duplicates_removed": dedup_stats["duplicates_removed"],
            "missing_values_handled": missing_stats["total_missing_imputed"],
            "platforms": df_deduped["platform"].unique().tolist() if "platform" in df_deduped.columns else []
        }

        return df_deduped, self.stats
