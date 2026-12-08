import re

import pytest

from app.services.data_service import DataService
from app.services.privacy import anonymise, is_card_safe


@pytest.fixture(scope="module")
def data():
    return DataService()


def test_anonymise_removes_contact_details_and_names():
    t = anonymise("Email me at jo.smith@uni.edu or visit https://x.com/a, call +1 555 123 4567. Prof Smith rocks, ask @jsmith")
    assert "@" not in t.replace("[handle]", "") and "http" not in t
    assert "Smith" not in t and "[name]" in t
    assert not re.search(r"\d{3}", t)


def test_blocklist():
    assert not is_card_safe("what a shit class")
    assert is_card_safe("Lectures were clear and engaging.")


def test_overview_matches_original_reported_numbers(data):
    o = data.overview()
    assert o["total_reviews"] == 6390
    assert o["total_aspect_annotations"] == 26885
    dist = {d["label"]: d["count"] for d in o["sentiment_distribution"]}
    assert dist == {"Negative": 1913, "Neutral": 496, "Positive": 3981}
    assert sum(d["share"] for d in o["sentiment_distribution"]) == pytest.approx(1.0, abs=1e-3)


def test_snippets_are_real_reviews_and_anonymised(data):
    items = data.snippets(per_label=6)
    assert len(items) == 18
    assert {i["sentiment"] for i in items} == {"Negative", "Neutral", "Positive"}
    originals = set(data.feedback["text"].str.strip())
    for i in items:
        assert 30 <= len(i["text"]) <= 140
        redacted = "[" in i["text"]
        assert redacted or i["text"] in originals, i
        assert not re.search(r"[\w.]+@[\w.]+", i["text"])
    # deterministic
    assert items == data.snippets(per_label=6)
