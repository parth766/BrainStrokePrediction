"""Model artifact management and inference service (Phase 1 skeleton)."""

from __future__ import annotations

from pathlib import Path

from app.schemas import PredictionRequest, PredictionResponse

ARTIFACTS_DIR = Path(__file__).resolve().parent.parent / "artifacts"
DEFAULT_MODEL_PATH = ARTIFACTS_DIR / "stroke_pipeline.joblib"

NON_DIAGNOSTIC_DISCLAIMER = (
    "Academic prototype only. This risk estimate is NOT a medical diagnosis "
    "and must never delay emergency medical care."
)


class ModelNotReadyError(RuntimeError):
    """Raised when the serialized ML pipeline artifact is unavailable."""


class ModelService:
    """Loads the persisted pipeline artifact and executes inference when available."""

    def __init__(self, model_path: Path | None = None) -> None:
        self.model_path = model_path or DEFAULT_MODEL_PATH
        self.pipeline = None
        self.load_model()

    @property
    def is_loaded(self) -> bool:
        """Return True when a trained pipeline artifact is loaded in memory."""
        return self.pipeline is not None

    def load_model(self) -> bool:
        """Check for the persisted pipeline artifact (trained in Phase 2)."""
        if not self.model_path.exists():
            self.pipeline = None
            return False
        # Phase 2 will deserialize stroke_pipeline.joblib here using joblib.load.
        self.pipeline = None
        return False

    def predict(self, payload: PredictionRequest) -> PredictionResponse:
        """Validate availability and execute inference once Phase 2 model is trained."""
        if not self.is_loaded:
            raise ModelNotReadyError(
                "Input payload is valid, but the trained ML pipeline artifact "
                "(stroke_pipeline.joblib) is not available yet. Model training and "
                "comparison are scheduled for Milestone 2 (50%)."
            )
        raise NotImplementedError("Inference execution is implemented in Phase 2.")
