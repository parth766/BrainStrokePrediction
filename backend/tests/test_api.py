"""API contract and validation tests for Phase 1 FastAPI skeleton."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

VALID_PAYLOAD = {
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


def test_root_status() -> None:
    response = client.get("/")
    assert response.status_code == 200
    body = response.json()
    assert body["progress_percent"] == 25


def test_health_endpoint_reports_model_not_loaded_in_phase_1() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["progress_percent"] == 25
    assert body["model_loaded"] is False


def test_predict_valid_payload_returns_controlled_503_until_phase_2() -> None:
    response = client.post("/predict", json=VALID_PAYLOAD)
    assert response.status_code == 503
    assert "Milestone 2" in response.json()["detail"]


def test_predict_allows_missing_optional_bmi() -> None:
    payload = {**VALID_PAYLOAD, "bmi": None}
    response = client.post("/predict", json=payload)
    assert response.status_code == 503


def test_predict_rejects_negative_age() -> None:
    payload = {**VALID_PAYLOAD, "age": -5}
    response = client.post("/predict", json=payload)
    assert response.status_code == 422


def test_predict_rejects_missing_required_field() -> None:
    payload = dict(VALID_PAYLOAD)
    payload.pop("avg_glucose_level")
    response = client.post("/predict", json=payload)
    assert response.status_code == 422


def test_eda_chart_endpoint_serves_png() -> None:
    response = client.get("/eda-chart")
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("image/png")
