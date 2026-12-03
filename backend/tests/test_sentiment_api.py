import urllib.request
import json

def test_sentiment_endpoints():
    print("=== 1. Testing GET /api/v1/sentiment/summary ===")
    req = urllib.request.urlopen("http://127.0.0.1:8000/api/v1/sentiment/summary")
    res = json.loads(req.read().decode("utf-8"))
    print(f"Status 200 OK - Analyzed: {res['overall']['total_analyzed']} posts")
    print(f"  Positive: {res['overall']['positive_pct']}%, Negative: {res['overall']['negative_pct']}%, Neutral: {res['overall']['neutral_pct']}%")
    print("  Platform Breakdown:")
    for p in res["by_platform"]:
        print(f"    {p['platform']}: Pos={p['positive']}%, Neg={p['negative']}%, Neu={p['neutral']}%")
    print("  Most Positive Topics:", [t["topic"] for t in res["most_positive"]])
    print("  Most Negative Topics:", [t["topic"] for t in res["most_negative"]])

    print("\n=== 2. Testing POST /api/v1/sentiment/analyze ===")
    test_cases = [
        "Grabe super proud pinoy to see BINI and SB19 dominating global charts! Solid bop!",
        "Sobrang traffic na naman sa EDSA Guadalupe, hassle talaga at late na naman sa work.",
        "LRT-1 line schedule and train frequency timetable updated today."
    ]
    for text in test_cases:
        data = json.dumps({"text": text}).encode("utf-8")
        post_req = urllib.request.Request(
            "http://127.0.0.1:8000/api/v1/sentiment/analyze",
            data=data,
            headers={"Content-Type": "application/json"},
            method="POST"
        )
        post_res = json.loads(urllib.request.urlopen(post_req).read().decode("utf-8"))
        print(f"  Input: '{text[:45]}...'")
        print(f"    -> Label: {post_res['label'].upper()} (Score: {post_res['score']}) | Pos: {post_res['positive_words']} | Neg: {post_res['negative_words']}")

    print("\n=== 3. Testing Frontend /sentiment Page ===")
    fe_req = urllib.request.urlopen("http://localhost:3000/sentiment")
    print(f"Frontend HTTP Status: {fe_req.status} OK")

if __name__ == "__main__":
    test_sentiment_endpoints()
