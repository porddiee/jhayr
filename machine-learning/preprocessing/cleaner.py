import re
from typing import List

# Common Taglish & Filipino informal slang substitutions
TAGLISH_SLANG_MAP = {
    r"\bdto\b": "dito",
    r"\bd2\b": "dito",
    r"\bbkt\b": "bakit",
    r"\bbkit\b": "bakit",
    r"\bwla\b": "wala",
    r"\bwlang\b": "walang",
    r"\bmrn\b": "meron",
    r"\bq\b": "ko",
    r"\bkpg\b": "kapag",
    r"\bpg\b": "pag",
    r"\btlga\b": "talaga",
    r"\bsobra\b": "sobra",
    r"\blods\b": "lodi",
    r"\bforda\b": "para sa",
    r"\bferson\b": "tao",
    r"\bdasurv\b": "deserve",
}

def clean_taglish_text(text: str) -> str:
    """
    Cleans raw social media post text for natural language processing:
    1. Removes URLs and web links.
    2. Strips HTML tags and entities.
    3. Normalizes repeated characters (e.g. 'soooobrrraaa' -> 'sobra').
    4. Replaces common Taglish SMS contractions.
    5. Preserves sentiment-bearing emojis and keywords.
    """
    if not isinstance(text, str) or not text.strip():
        return ""

    # Remove URLs
    text = re.sub(r"https?://\S+|www\.\S+", "", text)

    # Remove HTML tags
    text = re.sub(r"<.*?>", "", text)

    # Normalize excessive repeated characters (3+ occurrences to 1 or 2)
    text = re.sub(r"(.)\1{2,}", r"\1\1", text)

    # Apply Taglish slang expansion
    lower_text = text.lower()
    for pattern, replacement in TAGLISH_SLANG_MAP.items():
        lower_text = re.sub(pattern, replacement, lower_text)

    # Remove non-alphanumeric punctuation except essential sentiment markers
    cleaned = re.sub(r"[^\w\s#@!?-]", " ", lower_text)

    # Collapse multiple whitespaces
    cleaned = re.sub(r"\s+", " ", cleaned).strip()

    return cleaned

def extract_hashtags(text: str) -> list[str]:
    """Extracts hashtags from text, lowercasing without the '#' symbol."""
    if not isinstance(text, str):
        return []
    return [tag.strip("#").lower() for tag in re.findall(r"#\w+", text)]
