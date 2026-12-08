"""Dataset overview and anonymised snippets, computed from the real copied CSVs."""
from functools import lru_cache

import pandas as pd

from .. import config
from .privacy import anonymise, is_card_safe


class DataService:
    def __init__(self):
        if not config.FEEDBACK_CSV.exists() or not config.ASPECTS_CSV.exists():
            raise FileNotFoundError("Dataset CSVs are missing from the assets folder.")
        self.feedback = pd.read_csv(config.FEEDBACK_CSV)
        # Only the columns needed for counts; the file is ~10 MB.
        self.aspect_rows = pd.read_csv(config.ASPECTS_CSV, usecols=["sentiment"])
        self._snippet_pool = self._build_snippet_pool()

    def overview(self) -> dict:
        n = len(self.feedback)
        counts = self.feedback["sentiment"].value_counts()
        distribution = [
            {
                "label": lab,
                "count": int(counts.get(lab, 0)),
                "share": round(float(counts.get(lab, 0)) / n, 4) if n else 0.0,
            }
            for lab in config.LABELS
        ]
        aspect_counts = self.aspect_rows["sentiment"].str.title().value_counts()
        return {
            "total_reviews": int(n),
            "total_aspect_annotations": int(len(self.aspect_rows)),
            "sentiment_distribution": distribution,
            "aspect_annotation_sentiment": [
                {"label": lab, "count": int(aspect_counts.get(lab, 0))} for lab in config.LABELS
            ],
            "dataset": config.DATASET_INFO,
        }

    def _build_snippet_pool(self) -> pd.DataFrame:
        rows = []
        for _, r in self.feedback.iterrows():
            raw = str(r["text"]).strip()
            if not (30 <= len(raw) <= 140):
                continue
            text = anonymise(raw)
            if not is_card_safe(text):
                continue
            rows.append({"id": r["id"], "text": text, "sentiment": r["sentiment"]})
        return pd.DataFrame(rows)

    def snippets(self, per_label: int = 8, seed: int = 7) -> list[dict]:
        """Deterministic, whole (untruncated) real reviews with their dataset label.

        Labels are the dataset's review-level labels, not model predictions.
        """
        per_label = max(1, min(per_label, 40))
        out = []
        for lab in config.LABELS:
            pool = self._snippet_pool[self._snippet_pool["sentiment"] == lab]
            take = pool.sample(n=min(per_label, len(pool)), random_state=seed)
            out += [
                {"id": str(r.id), "text": r.text, "sentiment": lab} for r in take.itertuples()
            ]
        return out


@lru_cache(maxsize=1)
def get_data_service() -> DataService:
    return DataService()
