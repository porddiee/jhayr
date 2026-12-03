import os
import sys
import pandas as pd

# Add preprocessing module directory
curr_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.append(curr_dir)

from pipeline import DataPreprocessingPipeline

def main():
    raw_dir = os.path.abspath(os.path.join(curr_dir, "..", "datasets", "raw"))
    proc_dir = os.path.abspath(os.path.join(curr_dir, "..", "datasets", "processed"))
    os.makedirs(proc_dir, exist_ok=True)

    files = [f for f in os.listdir(raw_dir) if f.endswith(".csv")]
    print(f"Found {len(files)} raw CSV files to process: {files}")

    all_cleaned = []
    pipeline = DataPreprocessingPipeline()

    for file_name in files:
        raw_path = os.path.join(raw_dir, file_name)
        df_raw = pd.read_csv(raw_path)
        print(f"\nProcessing {file_name} ({len(df_raw)} rows)...")

        cleaned_df, stats = pipeline.process(df_raw)
        out_path = os.path.join(proc_dir, f"cleaned_{file_name}")
        cleaned_df.to_csv(out_path, index=False)

        print(f"  -> Saved {out_path}")
        print(f"  -> Stats: {stats}")
        all_cleaned.append(cleaned_df)

    # Combine into master processed Philippine social corpus
    if all_cleaned:
        master_df = pd.concat(all_cleaned, ignore_index=True)
        master_df, master_stats = pipeline.process(master_df)
        master_path = os.path.join(proc_dir, "master_philippine_social_corpus.csv")
        master_df.to_csv(master_path, index=False)
        print(f"\nCreated Master Corpus: {master_path} with {len(master_df)} clean unique records.")

if __name__ == "__main__":
    main()
