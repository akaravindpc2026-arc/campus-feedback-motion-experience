from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from . import config
from .routers.api import router
from .routers.insights import router as insights_router  # Stage 2 (additive)
from .services.data_service import get_data_service
from .services.model_service import get_model_service


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Fail fast at startup if assets are missing, and warm caches.
    get_model_service()
    get_data_service()
    yield


app = FastAPI(title="Campus Feedback Motion Experience API", version="0.1.0", lifespan=lifespan)
app.add_middleware(GZipMiddleware, minimum_size=1024)
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
app.include_router(router)
app.include_router(insights_router)
