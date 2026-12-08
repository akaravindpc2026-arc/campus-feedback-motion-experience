"""Loads the ORIGINAL trained sentiment pipeline and exposes predictions. No dummy logic."""
import json
from dataclasses import dataclass
from functools import lru_cache

import joblib
import pandas as pd

from .. import config
from .text import clean_text


@dataclass
class Prediction:
    label: str
    confidence: float
    probabilities: dict
    class_metrics: dict | None


class ModelService:
    def __init__(self):
        if not config.MODEL_PATH.exists():
            raise FileNotFoundError(f"Model not found at {config.MODEL_PATH}")
        self.pipeline = joblib.load(config.MODEL_PATH)
        self.classes = [str(c) for c in self.pipeline.classes_]
        self.metrics = json.loads(config.METRICS_JSON.read_text()) if config.METRICS_JSON.exists() else {}

    def predict(self, text: str) -> Prediction:
        cleaned = clean_text(text)
        proba = self.pipeline.predict_proba([cleaned])[0]
        probs = {c: float(p) for c, p in zip(self.classes, proba)}
        label = max(probs, key=probs.get)
        report = self.metrics.get("classification_report", {})
        cm = report.get(label)
        class_metrics = (
            {k: float(cm[k]) for k in ("precision", "recall", "f1-score", "support")} if cm else None
        )
        return Prediction(label, probs[label], probs, class_metrics)

    def predict_many(self, texts: list[str]) -> list[str]:
        return [str(x) for x in self.pipeline.predict([clean_text(t) for t in texts])]

    def model_card(self) -> dict:
        tfidf = self.pipeline.named_steps.get("tfidf")
        clf = self.pipeline.named_steps.get("classifier")
        report_rows = []
        if config.REPORT_CSV.exists():
            df = pd.read_csv(config.REPORT_CSV, index_col=0)
            report_rows = [
                {"name": str(i), **{k: float(v) for k, v in row.items()}}
                for i, row in df.iterrows()
            ]
        m = self.metrics
        return {
            "algorithm": f"{type(tfidf).__name__} (1-2 grams) + {type(clf).__name__} (class_weight=balanced)",
            "labels": m.get("labels", self.classes),
            "accuracy": m.get("accuracy"),
            "macro_f1": m.get("macro_f1"),
            "train_rows": m.get("train_rows"),
            "test_rows": m.get("test_rows"),
            "confusion_matrix": m.get("confusion_matrix"),
            "classification_report": report_rows,
            "vocabulary_size": len(getattr(tfidf, "vocabulary_", {})),
            "evaluation": "Stratified 80/20 hold-out split (random_state=42).",
            "limitations": [
                "Review-level labels are derived by majority vote over aspect-level annotations.",
                "The Neutral class is weak (small support, low F1); treat Neutral predictions with caution.",
                "Mixed reviews (praise and complaint together) can be misclassified.",
                "Trained on public tertiary reviews, not on any single institution's feedback.",
            ],
        }


@lru_cache(maxsize=1)
def get_model_service() -> ModelService:
    return ModelService()
