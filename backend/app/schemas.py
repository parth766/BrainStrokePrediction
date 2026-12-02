"""Pydantic schemas for FastAPI request validation and response contracts."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PredictionRequest(BaseModel):
    """Validated patient attributes matching the Kaggle Stroke Prediction schema."""

    gender: Literal["Male", "Female", "Other"]
    age: float = Field(..., ge=0.0, le=120.0, description="Patient age in years")
    hypertension: Literal[0, 1] = Field(..., description="0 = No, 1 = Yes")
    heart_disease: Literal[0, 1] = Field(..., description="0 = No, 1 = Yes")
    ever_married: Literal["Yes", "No"]
    work_type: Literal["Private", "Self-employed", "Govt_job", "children", "Never_worked"]
    Residence_type: Literal["Urban", "Rural"]
    avg_glucose_level: float = Field(..., gt=0.0, le=1000.0, description="Average glucose level (mg/dL)")
    bmi: float | None = Field(default=None, gt=0.0, le=150.0, description="Body Mass Index (optional)")
    smoking_status: Literal["formerly smoked", "never smoked", "smokes", "Unknown"]

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "gender": "Female",
                "age": 67,
                "hypertension": 1,
                "heart_disease": 0,
                "ever_married": "Yes",
                "work_type": "Private",
                "Residence_type": "Urban",
                "avg_glucose_level": 190.5,
                "bmi": 29.4,
                "smoking_status": "formerly smoked",
            }
        }
    )


class FeatureContribution(BaseModel):
    """Single feature contribution item for Phase 3 explainability."""

    feature: str
    importance: float


class PredictionResponse(BaseModel):
    """Structured prediction payload returned once a trained pipeline is active."""

    predicted_class: Literal[0, 1]
    risk_label: Literal["Low Risk", "Elevated Risk"]
    stroke_probability: float = Field(..., ge=0.0, le=1.0)
    model_version: str
    explanation: list[FeatureContribution] = Field(default_factory=list)
    disclaimer: str


class HealthResponse(BaseModel):
    """Service health and milestone status response."""

    status: str
    milestone: str
    progress_percent: int
    model_loaded: bool
    artifact_name: str
    eda_available: bool
    message: str
