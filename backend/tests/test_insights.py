import pytest

from app.services import insights


def test_categorise_rules():
    assert insights.categorise("final exam") == "Assessment & Grading"
    assert insights.categorise("professor") == "People & Teaching"
    assert insights.categorise("textbook") == "Learning Resources"
    assert insights.categorise("campus") == "Campus & Facilities"
    assert insights.categorise("this course") == "Course Content"
    assert insights.categorise("zebra") is None


def test_categories_payload_consistent_with_dataset():
    p = insights.categories_payload()
    assert 0.5 < p["coverage"] <= 1.0
    assert p["categories"], "expected categories"
    for c in p["categories"]:
        assert c["positive"] + c["neutral"] + c["negative"] == c["mentions"]
    assert sum(c["mentions"] for c in p["categories"]) == p["categorised_annotations"]
    assert p["categorised_annotations"] <= p["specified_annotations"] <= 26885


def test_keywords_payload():
    k = insights.keywords_payload()
    assert k["positive"] and k["negative"] and k["neutral"]
    assert all(t["count"] > 0 for t in k["negative"])


def test_api_routes_if_fastapi_available():
    pytest.importorskip("fastapi")
    pytest.importorskip("httpx")
    from fastapi.testclient import TestClient

    from app.main import app

    with TestClient(app) as c:
        assert c.get("/api/categories").status_code == 200
        assert c.get("/api/keywords").status_code == 200
