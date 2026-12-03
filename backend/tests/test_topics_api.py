import urllib.request
import json

def test_endpoints():
    print("=== 1. Testing GET /api/v1/topics/clusters ===")
    req = urllib.request.urlopen("http://127.0.0.1:8000/api/v1/topics/clusters")
    clusters = json.loads(req.read().decode("utf-8"))
    print(f"Status 200 OK - Found {len(clusters)} clusters:")
    for c in clusters:
        print(f"  Cluster #{c['cluster_id']}: {c['cluster_name']} ({c['percentage']}%) - posts: {c['posts_count']}, avg_eng: {c['avg_engagement']}")

    print("\n=== 2. Testing POST /api/v1/topics/discover (k=3) ===")
    data = json.dumps({"k_clusters": 3}).encode("utf-8")
    post_req = urllib.request.Request(
        "http://127.0.0.1:8000/api/v1/topics/discover",
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    res = json.loads(urllib.request.urlopen(post_req).read().decode("utf-8"))
    print(f"Status 200 OK: {res['message']}")
    print(f"Total documents vectorized: {res['total_documents']}")
    for c in res["clusters"]:
        terms = [kw["term"] for kw in c["top_keywords"]]
        print(f"  Cluster #{c['cluster_id']}: {c['cluster_name']} ({c['percentage']}%) - Top terms: {terms}")

    print("\n=== 3. Testing Frontend /topics Page ===")
    fe_req = urllib.request.urlopen("http://localhost:3000/topics")
    print(f"Frontend HTTP Status: {fe_req.status} OK")

if __name__ == "__main__":
    test_endpoints()
