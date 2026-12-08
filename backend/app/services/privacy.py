"""Anonymisation and card-suitability filters for review snippets shown on the website."""
import re

_EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
_URL = re.compile(r"https?://\S+|www\.\S+")
_PHONE = re.compile(r"(?<!\d)(?:\+?\d[\d\s().-]{7,}\d)(?!\d)")
_HANDLE = re.compile(r"(?<!\w)@\w{2,}")
# "Prof Smith", "Professor John Smith", "Dr. Lee", "Mr/Mrs/Ms X"
_TITLE_NAME = re.compile(
    r"\b(Prof(?:essor)?|Dr|Mr|Mrs|Ms|Miss)\.?\s+(?:[A-Z][\w'-]+)(?:\s+[A-Z][\w'-]+)?"
)

_BLOCKLIST = {
    "fuck", "shit", "bitch", "bastard", "asshole", "dick", "cunt", "slut", "whore",
    "retard", "nigg", "fag", "rape", "porn",
}


def anonymise(text: str) -> str:
    text = _EMAIL.sub("[email]", text)
    text = _URL.sub("[link]", text)
    text = _HANDLE.sub("[handle]", text)
    text = _PHONE.sub("[number]", text)
    text = _TITLE_NAME.sub(lambda m: f"{m.group(1)} [name]", text)
    return re.sub(r"\s+", " ", text).strip()


def is_card_safe(text: str) -> bool:
    low = text.lower()
    return not any(w in low for w in _BLOCKLIST)
