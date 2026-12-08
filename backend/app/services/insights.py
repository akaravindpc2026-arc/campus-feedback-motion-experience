"""Category and keyword insights computed from the real aspect annotations.

IMPORTANT: category assignment is RULE-BASED (keyword lists below), not a trained model.
It is a transparent grouping layer over the dataset's own aspect terms.
"""
import re
from collections import Counter, defaultdict
from functools import lru_cache

import pandas as pd

from .. import config

# Order matters: the first matching rule wins, broad buckets come last.
CATEGORY_RULES: list[tuple[str, set[str]]] = [
    ("Assessment & Grading", {
        "exam", "exams", "test", "tests", "quiz", "quizzes", "midterm", "midterms", "final",
        "finals", "grade", "grades", "grading", "marking", "marks", "assessment", "assessments",
    }),
    ("Assignments & Workload", {
        "assignment", "assignments", "homework", "workload", "project", "projects", "essay",
        "essays", "paper", "papers", "reading", "readings", "deadline", "deadlines", "work",
        "labs", "lab",
    }),
    ("Learning Resources", {
        "textbook", "textbooks", "book", "books", "notes", "slides", "resources", "material",
        "materials", "online", "canvas", "blackboard", "piazza", "website", "videos",
    }),
    ("Campus & Facilities", {
        "campus", "university", "college", "school", "facilities", "library", "dorm", "dorms",
        "housing", "food", "parking", "building", "buildings", "location", "city", "town",
        "residence", "gym", "area",
    }),
    ("Support & Admin", {
        "advising", "advisor", "advisors", "support", "administration", "admin", "registration",
        "financial", "aid", "tuition", "fees", "staff", "office", "hours", "counseling",
    }),
    ("People & Teaching", {
        "professor", "professors", "prof", "profs", "teacher", "teachers", "instructor",
        "instructors", "lecturer", "lecturers", "lecture", "lectures", "ta", "tas", "teaching",
        "she", "he", "her", "his", "him", "them", "they", "faculty", "tutor", "teach",
    }),
    ("Course Content", {
        "course", "courses", "class", "classes", "content", "subject", "topic", "topics",
        "curriculum", "syllabus", "program", "major", "department", "concepts", "material",
    }),
]
CATEGORY_NAMES = [c for c, _ in CATEGORY_RULES]
_SKIP_ASPECTS = {"unspecified aspect", "null", ""}
_STOP_OPINIONS = {"it", "this", "that", "a lot", "a bit", "ok", "okay"}


def normalise(text) -> str:
    return re.sub(r"\s+", " ", str(text or "").lower()).strip()


def categorise(aspect: str) -> str | None:
    tokens = set(re.findall(r"[a-z']+", aspect))
    for name, words in CATEGORY_RULES:
        if tokens & words:
            return name
    return None


@lru_cache(maxsize=1)
def _frame() -> pd.DataFrame:
    df = pd.read_csv(config.ASPECTS_CSV, usecols=["aspect", "opinion", "sentiment"])
    df["aspect_n"] = df["aspect"].map(normalise)
    df["opinion_n"] = df["opinion"].map(normalise)
    df["sentiment"] = df["sentiment"].str.title()
    df = df[~df["aspect_n"].isin(_SKIP_ASPECTS)].copy()
    df["category"] = df["aspect_n"].map(categorise)
    return df


def _top_terms(series: pd.Series, n: int) -> list[dict]:
    s = series[(series != "") & (series != "null") & (~series.isin(_STOP_OPINIONS)) & (series.str.len() <= 30)]
    return [{"term": t, "count": int(c)} for t, c in s.value_counts().head(n).items()]


@lru_cache(maxsize=1)
def categories_payload() -> dict:
    df = _frame()
    total_specified = len(df)
    categorised = df[df["category"].notna()]
    out = []
    for name in CATEGORY_NAMES:
        part = categorised[categorised["category"] == name]
        if part.empty:
            continue
        sent = part["sentiment"].value_counts()
        counts = {lab: int(sent.get(lab, 0)) for lab in config.LABELS}
        mentions = int(len(part))
        out.append({
            "category": name,
            "mentions": mentions,
            "positive": counts["Positive"],
            "neutral": counts["Neutral"],
            "negative": counts["Negative"],
            "negative_share": round(counts["Negative"] / mentions, 4),
            "positive_share": round(counts["Positive"] / mentions, 4),
            "top_aspects": _top_terms(part["aspect_n"], 5),
            "top_negative_opinions": _top_terms(part.loc[part["sentiment"] == "Negative", "opinion_n"], 5),
            "top_positive_opinions": _top_terms(part.loc[part["sentiment"] == "Positive", "opinion_n"], 5),
        })
    out.sort(key=lambda c: c["mentions"], reverse=True)
    return {
        "method": "Rule-based grouping of annotated aspect terms (keyword lists), not a trained classifier.",
        "specified_annotations": int(total_specified),
        "categorised_annotations": int(len(categorised)),
        "coverage": round(len(categorised) / total_specified, 4) if total_specified else 0.0,
        "categories": out,
    }


@lru_cache(maxsize=1)
def keywords_payload() -> dict:
    df = _frame()
    by = defaultdict(list)
    for lab in config.LABELS:
        by[lab.lower()] = _top_terms(df.loc[df["sentiment"] == lab, "opinion_n"], 14)
    return {
        "method": "Most frequent opinion phrases from the dataset's own aspect-sentiment annotations.",
        **by,
    }
