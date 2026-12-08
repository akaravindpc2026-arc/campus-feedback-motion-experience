from fastapi import APIRouter

from ..services import insights

router = APIRouter(prefix="/api")


@router.get("/categories")
def categories():
    return insights.categories_payload()


@router.get("/keywords")
def keywords():
    return insights.keywords_payload()
