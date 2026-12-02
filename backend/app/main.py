"""FastAPI entrypoint for Brain Stroke Detection (Phase 1 — 25% Milestone)."""

from __future__ import annotations

import json
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from app.model_service import ARTIFACTS_DIR, ModelNotReadyError, ModelService
from app.schemas import HealthResponse, PredictionRequest, PredictionResponse

MILESTONE_LABEL = "Phase 1: Foundation, EDA & API/UI Skeleton"
PROGRESS_PERCENT = 25

app = FastAPI(
    title="Brain Stroke Risk Assessment API",
    description=(
        "Preliminary brain stroke risk assessment prototype (GLA University Group G68). "
        "Currently at 25% milestone: schema validation, EDA, and service health endpoints active."
    ),
    version="0.25.0",
)

default_origins = "http://localhost:5173,http://127.0.0.1:5173"
allowed_origins = [
    origin.strip()
    for origin in os.getenv("FRONTEND_ORIGINS", default_origins).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

model_service = ModelService()


@app.get("/", tags=["Status"])
def root() -> dict[str, object]:
    """Basic service status confirmation."""
    return {
        "service": "Brain Stroke Risk Assessment API",
        "milestone": MILESTONE_LABEL,
        "progress_percent": PROGRESS_PERCENT,
        "docs_url": "/docs",
    }


@app.get("/health", response_model=HealthResponse, tags=["Status"])
def health() -> HealthResponse:
    """Report API availability, EDA status, and model artifact load state."""
    eda_summary_path = ARTIFACTS_DIR / "eda_summary.json"
    loaded = model_service.is_loaded
    message = (
        "Model pipeline loaded and ready."
        if loaded
        else "API online (Phase 1 / 25%). Trained ML pipeline pending Phase 2 (50%)."
    )
    return HealthResponse(
        status="ok",
        milestone=MILESTONE_LABEL,
        progress_percent=PROGRESS_PERCENT,
        model_loaded=loaded,
        artifact_name=model_service.model_path.name,
        eda_available=eda_summary_path.exists(),
        message=message,
    )


@app.get("/eda-summary", tags=["Dataset & EDA"])
def get_eda_summary() -> dict[str, object]:
    """Return generated Phase 1 Exploratory Data Analysis metrics."""
    eda_summary_path: Path = ARTIFACTS_DIR / "eda_summary.json"
    if not eda_summary_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="EDA summary has not been generated yet. Run `python -m training.eda`.",
        )
    return json.loads(eda_summary_path.read_text(encoding="utf-8"))


@app.get("/eda-chart", tags=["Dataset & EDA"])
def get_eda_chart() -> FileResponse:
    """Serve the generated Phase 1 matplotlib EDA overview chart."""
    chart_path: Path = ARTIFACTS_DIR / "eda_overview.png"
    if not chart_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="EDA chart has not been generated yet. Run `python -m training.eda`.",
        )
    return FileResponse(chart_path, media_type="image/png")


@app.post("/predict", response_model=PredictionResponse, tags=["Prediction"])
def predict(payload: PredictionRequest) -> PredictionResponse:
    """Validate patient attributes and execute prediction (returns 503 in Phase 1)."""
    try:
        return model_service.predict(payload)
    except ModelNotReadyError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
