from fastapi import APIRouter, Query

from ..schemas import PredictRequest, PredictResponse
from ..services.data_service import get_data_service
from ..services.model_service import get_model_service

router = APIRouter(prefix="/api")


@router.get("/health")
def health():
    ms = get_model_service()
    ds = get_data_service()
    return {
        "status": "ok",
        "model_classes": ms.classes,
        "reviews_loaded": int(len(ds.feedback)),
    }


@router.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    p = get_model_service().predict(req.text)
    return PredictResponse(
        label=p.label,
        confidence=p.confidence,
        probabilities=p.probabilities,
        class_metrics=p.class_metrics,
    )


@router.get("/overview")
def overview():
    return get_data_service().overview()


@router.get("/snippets")
def snippets(per_label: int = Query(8, ge=1, le=40)):
    return {"items": get_data_service().snippets(per_label=per_label)}


@router.get("/model")
def model_card():
    return get_model_service().model_card()
