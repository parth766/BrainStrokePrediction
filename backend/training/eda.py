"""Exploratory Data Analysis (EDA) for the Stroke Prediction Dataset (Phase 1).

Inspects dataset integrity, missing values, class imbalance, categorical
distributions, and numeric summary statistics, saving a JSON summary and
a visual overview chart to ``backend/artifacts/``.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

BACKEND_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BACKEND_DIR / "data"
ARTIFACTS_DIR = BACKEND_DIR / "artifacts"

KAGGLE_CSV = DATA_DIR / "healthcare-dataset-stroke-data.csv"
SAMPLE_CSV = DATA_DIR / "sample_stroke_data.csv"

EXPECTED_COLUMNS = [
    "id",
    "gender",
    "age",
    "hypertension",
    "heart_disease",
    "ever_married",
    "work_type",
    "Residence_type",
    "avg_glucose_level",
    "bmi",
    "smoking_status",
    "stroke",
]


def resolve_dataset_path(dataset_path: Path | None = None) -> Path:
    """Return the provided path, the full Kaggle CSV if present, or the sample CSV."""
    if dataset_path is not None:
        return dataset_path
    if KAGGLE_CSV.exists():
        return KAGGLE_CSV
    return SAMPLE_CSV


def run_eda(
    dataset_path: Path | None = None,
    artifacts_dir: Path | None = None,
) -> dict[str, Any]:
    """Execute Phase 1 EDA on the stroke dataset and write summary artifacts."""
    csv_path = resolve_dataset_path(dataset_path)
    out_dir = artifacts_dir or ARTIFACTS_DIR
    out_dir.mkdir(parents=True, exist_ok=True)

    df = pd.read_csv(csv_path, na_values=["N/A", "NA", ""])
    missing_cols = [col for col in EXPECTED_COLUMNS if col not in df.columns]
    if missing_cols:
        raise ValueError(f"Dataset is missing expected columns: {missing_cols}")

    df["bmi"] = pd.to_numeric(df["bmi"], errors="coerce")

    class_counts = df["stroke"].value_counts().sort_index().to_dict()
    total_rows = int(len(df))
    stroke_count = int(class_counts.get(1, 0))
    no_stroke_count = int(class_counts.get(0, 0))

    summary: dict[str, Any] = {
        "dataset_file": csv_path.name,
        "is_sample_dataset": csv_path.name == SAMPLE_CSV.name,
        "row_count": total_rows,
        "column_count": int(df.shape[1]),
        "duplicate_rows": int(df.duplicated().sum()),
        "missing_values": {col: int(df[col].isna().sum()) for col in df.columns},
        "class_distribution": {
            "no_stroke_0": no_stroke_count,
            "stroke_1": stroke_count,
            "stroke_rate_percent": round((stroke_count / total_rows) * 100, 2) if total_rows else 0.0,
        },
        "numeric_summary": {
            col: {
                "mean": round(float(df[col].mean()), 2),
                "median": round(float(df[col].median()), 2),
                "min": round(float(df[col].min()), 2),
                "max": round(float(df[col].max()), 2),
            }
            for col in ["age", "avg_glucose_level", "bmi"]
        },
        "categorical_counts": {
            col: {str(k): int(v) for k, v in df[col].value_counts(dropna=False).to_dict().items()}
            for col in ["gender", "ever_married", "work_type", "Residence_type", "smoking_status"]
        },
    }

    summary_path = out_dir / "eda_summary.json"
    summary_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")

    # Generate overview plot (class imbalance + age distribution by stroke)
    fig, axes = plt.subplots(1, 2, figsize=(10, 4))

    axes[0].bar(["No Stroke (0)", "Stroke (1)"], [no_stroke_count, stroke_count], color=["#2563eb", "#dc2626"])
    axes[0].set_title("Target Class Distribution")
    axes[0].set_ylabel("Record Count")

    no_stroke_ages = df.loc[df["stroke"] == 0, "age"].dropna()
    stroke_ages = df.loc[df["stroke"] == 1, "age"].dropna()
    axes[1].hist(no_stroke_ages, bins=10, alpha=0.6, label="No Stroke (0)", color="#2563eb")
    axes[1].hist(stroke_ages, bins=10, alpha=0.7, label="Stroke (1)", color="#dc2626")
    axes[1].set_title("Age Distribution by Stroke Outcome")
    axes[1].set_xlabel("Age (years)")
    axes[1].set_ylabel("Frequency")
    axes[1].legend()

    plt.tight_layout()
    chart_path = out_dir / "eda_overview.png"
    fig.savefig(chart_path, dpi=150)
    plt.close(fig)

    return summary


if __name__ == "__main__":
    result = run_eda()
    print(json.dumps(result, indent=2))
