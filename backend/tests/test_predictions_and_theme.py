import urllib.request
import json

def test_system():
    print("=== 1. Testing GET /api/v1/predictions ===")
    req = urllib.request.urlopen("http://127.0.0.1:8000/api/v1/predictions")
    preds = json.loads(req.read().decode("utf-8"))
    print(f"Status 200 OK - Fetched {len(preds)} ML trend predictions:")
    for p in preds:
        print(f"  [{p['trend_classification']} Potential] {p['topic_name'][:40]}... -> 7d: {p['horizon_7d_score']}, 30d: {p['horizon_30d_score']} (+{p['expected_growth_pct']}%)")

    print("\n=== 2. Testing POST /api/v1/predictions/train ===")
    data = json.dumps({"model_type": "RandomForest", "horizon_days": 30}).encode("utf-8")
    post_req = urllib.request.Request(
        "http://127.0.0.1:8000/api/v1/predictions/train",
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    train_res = json.loads(urllib.request.urlopen(post_req).read().decode("utf-8"))
    print(f"Status 200 OK: {train_res['message']}")

    print("\n=== 3. Testing Frontend Pages (White & Azure Blue Theme) ===")
    pages = ["/trends", "/predictions", "/explorer", "/dashboard", "/data-sources"]
    for path in pages:
        res = urllib.request.urlopen(f"http://localhost:3000{path}")
        print(f"  {path} -> HTTP {res.status} OK")

if __name__ == "__main__":
    test_system()
