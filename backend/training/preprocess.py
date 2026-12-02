"""Leakage-free preprocessing foundation for Brain Stroke Prediction (Phase 1).

Implements dataset loading, stratified train-test splitting, training-fold
median imputation, numeric standardization, and one-hot categorical encoding
with safe handling of unseen categories.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable

import numpy as np
import pandas as pd

from training.eda import resolve_dataset_path

NUMERIC_FEATURES = ["age", "avg_glucose_level", "bmi"]
BINARY_FEATURES = ["hypertension", "heart_disease"]
CATEGORICAL_FEATURES = [
    "gender",
    "ever_married",
    "work_type",
    "Residence_type",
    "smoking_status",
]
FEATURE_COLUMNS = NUMERIC_FEATURES + BINARY_FEATURES + CATEGORICAL_FEATURES
TARGET_COLUMN = "stroke"


def load_dataset(dataset_path: Path | None = None) -> tuple[pd.DataFrame, pd.Series]:
    """Load the stroke CSV, drop ``id``, coerce numeric types, and return (X, y)."""
    csv_path = resolve_dataset_path(dataset_path)
    df = pd.read_csv(csv_path, na_values=["N/A", "NA", ""])

    required = set(FEATURE_COLUMNS + [TARGET_COLUMN])
    missing = sorted(required - set(df.columns))
    if missing:
        raise ValueError(f"Missing required columns: {missing}")

    if "id" in df.columns:
        df = df.drop(columns=["id"])

    for col in NUMERIC_FEATURES:
        df[col] = pd.to_numeric(df[col], errors="coerce")
    for col in BINARY_FEATURES + [TARGET_COLUMN]:
        df[col] = pd.to_numeric(df[col], errors="raise").astype(int)

    X = df[FEATURE_COLUMNS].copy()
    y = df[TARGET_COLUMN].copy()
    return X, y


def stratified_train_test_split(
    X: pd.DataFrame,
    y: pd.Series,
    test_size: float = 0.2,
    random_state: int = 42,
) -> tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series]:
    """Split features and binary target while preserving class proportions."""
    if not 0.0 < test_size < 1.0:
        raise ValueError("test_size must be strictly between 0 and 1.")

    rng = np.random.default_rng(random_state)
    train_indices: list[int] = []
    test_indices: list[int] = []

    for label in sorted(y.unique()):
        class_idx = np.where(y.to_numpy() == label)[0]
        rng.shuffle(class_idx)
        n_test = max(1, int(round(len(class_idx) * test_size))) if len(class_idx) > 1 else 0
        test_indices.extend(class_idx[:n_test].tolist())
        train_indices.extend(class_idx[n_test:].tolist())

    rng.shuffle(train_indices)
    rng.shuffle(test_indices)

    return (
        X.iloc[train_indices].reset_index(drop=True),
        X.iloc[test_indices].reset_index(drop=True),
        y.iloc[train_indices].reset_index(drop=True),
        y.iloc[test_indices].reset_index(drop=True),
    )


@dataclass
class TabularPreprocessor:
    """Fit-transform preprocessor preventing data leakage across splits."""

    numeric_medians_: dict[str, float] = field(default_factory=dict)
    numeric_means_: dict[str, float] = field(default_factory=dict)
    numeric_stds_: dict[str, float] = field(default_factory=dict)
    categorical_levels_: dict[str, list[str]] = field(default_factory=dict)
    output_columns_: list[str] = field(default_factory=list)
    is_fitted_: bool = False

    def fit(self, X_train: pd.DataFrame) -> "TabularPreprocessor":
        """Compute medians, scaling stats, and category vocabularies on training data only."""
        self.numeric_medians_.clear()
        self.numeric_means_.clear()
        self.numeric_stds_.clear()
        self.categorical_levels_.clear()

        for col in NUMERIC_FEATURES:
            series = pd.to_numeric(X_train[col], errors="coerce")
            median_val = float(series.median())
            filled = series.fillna(median_val)
            mean_val = float(filled.mean())
            std_val = float(filled.std(ddof=0))
            self.numeric_medians_[col] = median_val
            self.numeric_means_[col] = mean_val
            self.numeric_stds_[col] = std_val if std_val > 0 else 1.0

        for col in CATEGORICAL_FEATURES:
            levels = sorted(X_train[col].fillna("Unknown").astype(str).unique().tolist())
            self.categorical_levels_[col] = levels

        self.output_columns_ = self._build_output_columns()
        self.is_fitted_ = True
        return self

    def _build_output_columns(self) -> list[str]:
        cols: list[str] = list(NUMERIC_FEATURES) + list(BINARY_FEATURES)
        for col in CATEGORICAL_FEATURES:
            for level in self.categorical_levels_[col]:
                cols.append(f"{col}__{level}")
        return cols

    def transform(self, X: pd.DataFrame) -> pd.DataFrame:
        """Transform features using fitted training statistics; unseen categories become 0."""
        if not self.is_fitted_:
            raise RuntimeError("TabularPreprocessor must be fitted before calling transform.")

        result: dict[str, Iterable[float | int]] = {}

        for col in NUMERIC_FEATURES:
            series = pd.to_numeric(X[col], errors="coerce").fillna(self.numeric_medians_[col])
            result[col] = ((series - self.numeric_means_[col]) / self.numeric_stds_[col]).to_numpy()

        for col in BINARY_FEATURES:
            result[col] = pd.to_numeric(X[col], errors="raise").astype(int).to_numpy()

        for col in CATEGORICAL_FEATURES:
            values = X[col].fillna("Unknown").astype(str)
            for level in self.categorical_levels_[col]:
                result[f"{col}__{level}"] = (values == level).astype(int).to_numpy()

        return pd.DataFrame(result, columns=self.output_columns_)

    def fit_transform(self, X_train: pd.DataFrame) -> pd.DataFrame:
        """Fit on training data and return transformed training DataFrame."""
        return self.fit(X_train).transform(X_train)


if __name__ == "__main__":
    X, y = load_dataset()
    X_train, X_test, y_train, y_test = stratified_train_test_split(X, y)
    preprocessor = TabularPreprocessor()
    X_train_t = preprocessor.fit_transform(X_train)
    X_test_t = preprocessor.transform(X_test)
    print(f"Train shape: {X_train_t.shape}, positive rate: {y_train.mean():.3f}")
    print(f"Test shape:  {X_test_t.shape}, positive rate: {y_test.mean():.3f}")
    print(f"Train BMI median used for imputation: {preprocessor.numeric_medians_['bmi']:.2f}")
