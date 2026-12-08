from pydantic import BaseModel, Field, field_validator

from . import config


class PredictRequest(BaseModel):
    text: str = Field(..., description="A student comment to classify")

    @field_validator("text")
    @classmethod
    def _validate(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Text must not be empty.")
        if len(v) > config.MAX_TEXT_CHARS:
            raise ValueError(f"Text must be at most {config.MAX_TEXT_CHARS} characters.")
        return v


class ClassMetrics(BaseModel):
    precision: float
    recall: float
    f1_score: float = Field(alias="f1-score")
    support: float

    model_config = {"populate_by_name": True}


class PredictResponse(BaseModel):
    label: str
    confidence: float
    probabilities: dict[str, float]
    class_metrics: dict | None = None
    disclaimer: str = (
        "Model prediction, not a verified judgement. Mixed reviews and the Neutral "
        "class are less reliable (see /api/model)."
    )
