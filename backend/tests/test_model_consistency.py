"""Proves the copied model is the original one and behaves as originally reported."""
import hashlib
import os
import re
import warnings

import joblib
import pandas as pd
import pytest
from sklearn.metrics import accuracy_score, confusion_matrix
from sklearn.model_selection import train_test_split

from app import config
from app.services.model_service import ModelService
from app.services.text import clean_text

LABELS = ["Negative", "Neutral", "Positive"]


@pytest.fixture(scope="module")
def service():
    return ModelService()


@pytest.fixture(scope="module")
def feedback():
    return pd.read_csv(config.FEEDBACK_CSV)


def test_assets_match_recorded_checksums():
    for line in (config.ASSETS_DIR / "CHECKSUMS.txt").read_text().splitlines():
        digest, name = line.split()
        if name == "CHECKSUMS.txt":
            continue
        assert hashlib.sha256((config.ASSETS_DIR / name).read_bytes()).hexdigest() == digest, name


def test_clean_text_matches_stored_clean_column(feedback):
    produced = feedback["text"].map(clean_text)
    assert (produced == feedback["clean_text"].fillna("")).all()


def test_reproduces_reported_holdout_metrics(service, feedback):
    """Re-creates train_model.py's split (random_state=42, stratified) and checks the reported numbers."""
    _, X_test, _, y_test = train_test_split(
        feedback["clean_text"].fillna(""), feedback["sentiment"],
        test_size=0.20, random_state=42, stratify=feedback["sentiment"],
    )
    pred = service.pipeline.predict(X_test)
    assert len(X_test) == service.metrics["test_rows"] == 1278
    assert accuracy_score(y_test, pred) == pytest.approx(service.metrics["accuracy"], abs=1e-9)
    assert confusion_matrix(y_test, pred, labels=LABELS).tolist() == service.metrics["confusion_matrix"]


def test_original_app_preprocessing_gives_same_predictions(service, feedback):
    """The original Streamlit app only lower-cases and collapses whitespace."""
    light = feedback["text"].map(lambda t: re.sub(r"\s+", " ", t.lower()).strip())
    a = service.pipeline.predict(light)
    b = service.predict_many(feedback["text"].tolist())
    assert (a == b).all()


def test_predict_is_a_valid_distribution(service):
    p = service.predict("Great lectures and a very helpful professor.")
    assert p.label == "Positive"
    assert sum(p.probabilities.values()) == pytest.approx(1.0)
    assert p.confidence == max(p.probabilities.values())
    assert set(p.probabilities) == set(LABELS)
    assert p.class_metrics and p.class_metrics["support"] == 796


def test_negative_example(service):
    assert service.predict("Worst professor ever, avoid.").label == "Negative"


@pytest.mark.skipif(
    not os.getenv("CFME_ORIGINAL_MODEL"),
    reason="Set CFME_ORIGINAL_MODEL to the path of your original sentiment_pipeline.joblib to compare directly.",
)
def test_matches_original_model_file_directly(service, feedback):
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        original = joblib.load(os.environ["CFME_ORIGINAL_MODEL"])
    texts = feedback["text"].map(clean_text).tolist()
    assert (original.predict(texts) == service.pipeline.predict(texts)).all()
    assert (abs(original.predict_proba(texts) - service.pipeline.predict_proba(texts)) < 1e-12).all()
