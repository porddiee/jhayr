"""
Topic Discovery & Clustering Engine for Philippine Social Media Streams.
Implements TF-IDF Feature Extraction + K-Means Clustering on Taglish/Filipino Corpus.
"""

from typing import List, Dict, Any, Optional, Tuple
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import KMeans
from sklearn.metrics import pairwise_distances_argmin_min

# Tagalog / Filipino / Taglish stop words to complement English stopwords
TAGLISH_STOPWORDS = [
    # Filipino particles & pronouns
    "ang", "ng", "mga", "sa", "na", "at", "ay", "si", "ni", "kay", "para", "dahil",
    "kung", "pero", "kasi", "naman", "talaga", "grabe", "ba", "po", "opo", "ko",
    "mo", "niya", "namin", "ninyo", "nila", "ito", "iyon", "dito", "diyan", "doon",
    "lahat", "meron", "wala", "yung", "ung", "daw", "raw", "din", "rin", "lang",
    "pa", "so", "and", "the", "in", "of", "to", "a", "is", "for", "on", "with",
    "this", "it", "at", "by", "from", "be", "are", "an", "as", "was", "that", "over",
    "may", "mismo", "maging", "sana", "pala", "basta", "ano", "sino", "bakit",
    "paano", "kailan", "natin", "kami", "tayo", "sila", "siya", "ako", "ikaw",
    # Common conversational fillers & contractions
    "napa", "sobrang", "halos", "wag", "dapat", "mas", "di", "hindi", "nga", "naman"
]

DEFAULT_THEME_LABELS = {
    ("bini", "ppop", "pantropiko", "sb19"): "P-Pop Music, Dance Challenges & Fan Culture",
    ("budol", "live", "selling", "basket", "affiliate", "shopee"): "Live Selling, 'Budol' Finds & E-Commerce Hauls",
    ("qrph", "bank", "cashless", "maya", "gotyme", "gcash", "freelancers"): "Philippine Fintech, Digital Banking & QRPh Payments",
    ("siargao", "palawan", "island", "cafe", "coffee", "sunset", "clouds"): "Island Tourism & Specialty Cafe Culture",
    ("traffic", "commute", "mrt", "lrt", "subway", "edsa", "cavite"): "Metro Manila Commute & Urban Transit",
    ("bpo", "copilot", "call", "center", "translation", "work"): "Philippine BPO & IT-BPM AI Adoption"
}


class TopicClusterer:
    """
    Unsupervised Topic Discovery pipeline utilizing TF-IDF and K-Means.
    """

    def __init__(
        self,
        n_clusters: int = 4,
        max_features: int = 3000,
        ngram_range: Tuple[int, int] = (1, 2),
        sublinear_tf: bool = True,
        random_state: int = 42
    ):
        self.n_clusters = n_clusters
        self.max_features = max_features
        self.ngram_range = ngram_range
        self.sublinear_tf = sublinear_tf
        self.random_state = random_state

        # Combine standard English stop words with Filipino particles
        self.stop_words = list(set(TAGLISH_STOPWORDS))

        self.vectorizer = TfidfVectorizer(
            max_features=self.max_features,
            ngram_range=self.ngram_range,
            sublinear_tf=self.sublinear_tf,
            stop_words=self.stop_words,
            lowercase=True,
            strip_accents="unicode"
        )
        self.kmeans = KMeans(
            n_clusters=self.n_clusters,
            random_state=self.random_state,
            n_init=10
        )
        self.feature_names_: List[str] = []
        self.fitted_: bool = False
        self.tfidf_matrix_ = None
        self.cluster_labels_ = None
        self.df_ = None

    def fit(self, df: pd.DataFrame, text_column: str = "cleaned_content") -> "TopicClusterer":
        """
        Fit TF-IDF matrix and run K-Means vector quantization.
        """
        if text_column not in df.columns:
            if "content" in df.columns:
                text_column = "content"
            else:
                raise ValueError(f"Neither '{text_column}' nor 'content' found in dataframe.")

        self.df_ = df.copy()
        texts = self.df_[text_column].astype(str).tolist()

        # TF-IDF Feature Extraction
        self.tfidf_matrix_ = self.vectorizer.fit_transform(texts)
        self.feature_names_ = self.vectorizer.get_feature_names_out().tolist()

        # K-Means Clustering
        # Handle small dataset edge case where n_samples < n_clusters
        actual_clusters = min(self.n_clusters, len(texts))
        if actual_clusters != self.n_clusters:
            self.kmeans = KMeans(n_clusters=actual_clusters, random_state=self.random_state, n_init=10)
            self.n_clusters = actual_clusters

        self.cluster_labels_ = self.kmeans.fit_predict(self.tfidf_matrix_)
        self.df_["cluster_id"] = self.cluster_labels_
        self.fitted_ = True
        return self

    def extract_cluster_keywords(self, cluster_id: int, top_n: int = 5) -> List[Dict[str, Any]]:
        """
        Extract top salient keywords for a cluster centroid.
        """
        if not self.fitted_:
            raise RuntimeError("Clusterer has not been fitted yet.")

        centroid = self.kmeans.cluster_centers_[cluster_id]
        top_indices = centroid.argsort()[::-1][:top_n]

        max_val = centroid[top_indices[0]] if len(top_indices) > 0 and centroid[top_indices[0]] > 0 else 1.0

        keywords = []
        for idx in top_indices:
            term = self.feature_names_[idx]
            raw_score = float(centroid[idx])
            # Normalize for cleaner UI display (0.50 - 0.95 range)
            norm_score = round(float(0.40 + (raw_score / max_val) * 0.55), 2)
            keywords.append({"term": term, "tfidf_score": norm_score})

        return keywords

    def infer_cluster_name(self, keywords: List[Dict[str, Any]], cluster_id: int) -> str:
        """
        Infer a human-readable topic name based on top salient keywords.
        """
        terms = [kw["term"].lower() for kw in keywords]
        term_str = " ".join(terms)

        for trigger_terms, label in DEFAULT_THEME_LABELS.items():
            if any(t in term_str for t in trigger_terms):
                return label

        # Fallback to top 2 keywords
        if len(terms) >= 2:
            return f"Trends in #{terms[0]} & #{terms[1]}"
        elif len(terms) == 1:
            return f"Trends in #{terms[0]}"
        return f"Philippine Social Topic Cluster #{cluster_id}"

    def get_cluster_results(self) -> List[Dict[str, Any]]:
        """
        Generate complete topic discovery payload matching frontend schema.
        """
        if not self.fitted_:
            raise RuntimeError("Clusterer has not been fitted yet.")

        total_posts = len(self.df_)
        clusters = []

        for cid in range(self.n_clusters):
            cluster_df = self.df_[self.df_["cluster_id"] == cid]
            posts_count = len(cluster_df)
            if posts_count == 0:
                continue

            percentage = round((posts_count / total_posts) * 100, 1)

            # Average engagement
            avg_eng = 0
            if "engagement_score" in cluster_df.columns:
                avg_eng = int(cluster_df["engagement_score"].mean())
            elif "likes" in cluster_df.columns:
                avg_eng = int(cluster_df["likes"].mean())

            top_keywords = self.extract_cluster_keywords(cid, top_n=5)
            cluster_name = self.infer_cluster_name(top_keywords, cid)

            # Find representative posts closest to cluster centroid
            cluster_indices = cluster_df.index.tolist()
            cluster_tfidf = self.tfidf_matrix_[cluster_indices]
            centroid = self.kmeans.cluster_centers_[cid].reshape(1, -1)

            closest_idx_relative, _ = pairwise_distances_argmin_min(centroid, cluster_tfidf)
            rep_idx = cluster_indices[closest_idx_relative[0]]
            
            sample_posts = []
            # Primary centroid post
            primary_row = self.df_.loc[rep_idx]
            sample_posts.append({
                "text": str(primary_row.get("content", primary_row.get("cleaned_content", ""))),
                "platform": str(primary_row.get("platform", "Social Feed")),
                "engagement": int(primary_row.get("engagement_score", primary_row.get("likes", 0)))
            })

            # Secondary representative post (highest engagement in cluster different from primary)
            other_rows = cluster_df.drop(index=rep_idx, errors="ignore")
            if not other_rows.empty:
                sort_col = "engagement_score" if "engagement_score" in other_rows.columns else "likes"
                sec_row = other_rows.sort_values(by=sort_col, ascending=False).iloc[0]
                sample_posts.append({
                    "text": str(sec_row.get("content", sec_row.get("cleaned_content", ""))),
                    "platform": str(sec_row.get("platform", "Social Feed")),
                    "engagement": int(sec_row.get(sort_col, 0))
                })

            clusters.append({
                "cluster_id": cid,
                "cluster_name": cluster_name,
                "posts_count": posts_count,
                "avg_engagement": avg_eng,
                "percentage": percentage,
                "top_keywords": top_keywords,
                "sample_posts": sample_posts
            })

        return clusters

    def get_limitations_report(self) -> Dict[str, Any]:
        """
        Document model limitations involving sarcasm, slang, and multilingual content
        as mandated by Project Specification Section 4.3.
        """
        return {
            "multilingual_code_switching": (
                "Taglish (Tagalog-English) utilizes hybrid morphology and syntax (e.g., 'nag-checkout', 'napa-order'). "
                "TF-IDF with n-grams captures common bigrams but bag-of-words ignores deep syntactic dependency."
            ),
            "colloquial_slang": (
                "Dynamic colloquial terms ('budol', 'awit', 'dasurv', 'marites') undergo fast semantic shift "
                "and require ongoing lexicon maintenance or custom tokenization rules."
            ),
            "sarcasm_and_irony": (
                "Unsupervised clustering groups lexical patterns; posts using ironic praise or satirical hyperbole "
                "cannot be disambiguated by distance to centroids without context-aware transformer models."
            ),
            "sublinear_scaling": (
                "Sublinear TF scaling (1 + log(tf)) was enabled to suppress disproportionate frequency spikes "
                "from promotional copy-paste spam common in viral social threads."
            )
        }


def run_topic_discovery(csv_path: Optional[str] = None, k_clusters: int = 4) -> Dict[str, Any]:
    """
    Convenience function to run discovery on the processed corpus.
    """
    import os
    if csv_path is None:
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        csv_path = os.path.join(base_dir, "datasets", "processed", "master_philippine_social_corpus.csv")

    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"Corpus file not found: {csv_path}")

    df = pd.read_csv(csv_path)
    clusterer = TopicClusterer(n_clusters=k_clusters)
    clusterer.fit(df)

    results = clusterer.get_cluster_results()
    limitations = clusterer.get_limitations_report()

    return {
        "status": "success",
        "total_documents": len(df),
        "k_clusters": k_clusters,
        "clusters": results,
        "limitations": limitations
    }


if __name__ == "__main__":
    import json
    res = run_topic_discovery()
    print("Clusters successfully generated:")
    for c in res["clusters"]:
        print(f"[{c['cluster_id']}] {c['cluster_name']} ({c['percentage']}%) - Keywords: {[k['term'] for k in c['top_keywords']]}")
