"""Central configuration. All paths are relative to this project; nothing points at the original project."""
from pathlib import Path
import os

BACKEND_DIR = Path(__file__).resolve().parent.parent
ASSETS_DIR = Path(os.getenv("CFME_ASSETS_DIR", BACKEND_DIR / "assets"))

MODEL_PATH = ASSETS_DIR / "sentiment_pipeline.joblib"
FEEDBACK_CSV = ASSETS_DIR / "student_feedback.csv"
ASPECTS_CSV = ASSETS_DIR / "aspect_sentiment_annotations.csv"
METRICS_JSON = ASSETS_DIR / "model_metrics.json"
REPORT_CSV = ASSETS_DIR / "classification_report.csv"
DATASET_SOURCE_MD = ASSETS_DIR / "DATASET_SOURCE.md"

LABELS = ["Negative", "Neutral", "Positive"]
MAX_TEXT_CHARS = 2000

CORS_ORIGINS = [
    o.strip()
    for o in os.getenv(
        "CFME_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if o.strip()
]

DATASET_INFO = {
    "name": "EduRABSA ASTE",
    "repository": "https://huggingface.co/datasets/yhua219/EduRABSA_ASTE",
    "paper": "https://arxiv.org/abs/2508.17008",
    "licence": "CC BY-NC-SA 4.0",
    "scope_note": (
        "Public tertiary-education reviews (course, teacher and university). "
        "Not feedback collected from one specific campus."
    ),
}
