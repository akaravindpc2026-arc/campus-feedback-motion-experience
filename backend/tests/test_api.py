import pytest

pytest.importorskip("fastapi")
pytest.importorskip("httpx")

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:  # runs lifespan (loads model + data)
        yield c


def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200 and r.json()["reviews_loaded"] == 6390


def test_predict_ok(client):
    r = client.post("/api/predict", json={"text": "Great lectures, very clear."})
    assert r.status_code == 200
    body = r.json()
    assert body["label"] == "Positive"
    assert abs(sum(body["probabilities"].values()) - 1) < 1e-9


@pytest.mark.parametrize("payload", [{"text": ""}, {"text": "   "}, {"text": "x" * 2001}, {}])
def test_predict_validation(client, payload):
    assert client.post("/api/predict", json=payload).status_code == 422


def test_overview_snippets_model(client):
    assert client.get("/api/overview").json()["total_reviews"] == 6390
    assert len(client.get("/api/snippets?per_label=5").json()["items"]) == 15
    assert client.get("/api/snippets?per_label=500").status_code == 422
    m = client.get("/api/model").json()
    assert m["accuracy"] == pytest.approx(0.7621283255086072)
    assert m["test_rows"] == 1278 and len(m["confusion_matrix"]) == 3


def test_cors_allows_vite_origin(client):
    r = client.options(
        "/api/predict",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"},
    )
    assert r.headers.get("access-control-allow-origin") == "http://localhost:5173"
