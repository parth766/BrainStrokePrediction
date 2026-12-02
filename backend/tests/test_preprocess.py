"""Unit tests for Phase 1 EDA and leakage-free preprocessing."""

from __future__ import annotations

import pandas as pd

from training.eda import run_eda
from training.preprocess import (
    TabularPreprocessor,
    load_dataset,
    stratified_train_test_split,
)


def test_run_eda_creates_summary_and_chart(tmp_path) -> None:
    summary = run_eda(artifacts_dir=tmp_path)
    assert summary["row_count"] == 40
    assert summary["missing_values"]["bmi"] > 0
    assert (tmp_path / "eda_summary.json").exists()
    assert (tmp_path / "eda_overview.png").exists()


def test_stratified_split_preserves_both_classes() -> None:
    X, y = load_dataset()
    X_train, X_test, y_train, y_test = stratified_train_test_split(X, y, test_size=0.25)
    assert len(X_train) + len(X_test) == len(X)
    assert y_train.sum() > 0
    assert y_test.sum() > 0


def test_preprocessor_imputes_bmi_from_train_only_and_handles_unseen_category() -> None:
    X_train = pd.DataFrame(
        [
            {
                "age": 50.0,
                "avg_glucose_level": 100.0,
                "bmi": 20.0,
                "hypertension": 0,
                "heart_disease": 0,
                "gender": "Female",
                "ever_married": "Yes",
                "work_type": "Private",
                "Residence_type": "Urban",
                "smoking_status": "never smoked",
            },
            {
                "age": 70.0,
                "avg_glucose_level": 200.0,
                "bmi": 30.0,
                "hypertension": 1,
                "heart_disease": 0,
                "gender": "Male",
                "ever_married": "No",
                "work_type": "Self-employed",
                "Residence_type": "Rural",
                "smoking_status": "smokes",
            },
        ]
    )
    X_test = pd.DataFrame(
        [
            {
                "age": 60.0,
                "avg_glucose_level": 150.0,
                "bmi": None,
                "hypertension": 0,
                "heart_disease": 1,
                "gender": "Other",
                "ever_married": "Yes",
                "work_type": "UnknownCategory",
                "Residence_type": "Urban",
                "smoking_status": "formerly smoked",
            }
        ]
    )

    preprocessor = TabularPreprocessor().fit(X_train)
    assert preprocessor.numeric_medians_["bmi"] == 25.0

    transformed = preprocessor.transform(X_test)
    assert transformed.shape[0] == 1
    assert not transformed.isna().any().any()
    assert transformed["bmi"].iloc[0] == 0.0
    assert transformed["work_type__Private"].iloc[0] == 0
    assert transformed["work_type__Self-employed"].iloc[0] == 0
