"""Text cleaning identical to train_model.py in the original project."""
import re


def clean_text(value) -> str:
    """Exact copy of `clean_text` from the original train_model.py.

    The model was trained on text cleaned this way, so prediction uses it too.
    (On all 6,390 reviews it gives the same predictions as the original
    Streamlit app's lighter cleaning; see tests/test_model_consistency.py.)
    """
    value = str(value or "").lower()
    value = re.sub(r"https?://\S+|www\.\S+", " ", value)
    value = re.sub(r"[^a-z0-9\s']", " ", value)
    return re.sub(r"\s+", " ", value).strip()
