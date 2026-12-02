# Dataset Directory

This project uses the public **Kaggle Stroke Prediction Dataset** (`healthcare-dataset-stroke-data.csv`):
- Source: https://www.kaggle.com/datasets/fedesoriano/stroke-prediction-dataset

## Setup Instructions
1. Download `healthcare-dataset-stroke-data.csv` from Kaggle.
2. Place it inside `backend/data/healthcare-dataset-stroke-data.csv`.
3. For Phase 1 (25% milestone) offline verification, `sample_stroke_data.csv` is included with the exact Kaggle schema, missing `bmi` (`N/A`) entries, and realistic demographic/clinical attributes.

## Schema (12 columns)
- `id`: Unique identifier (excluded from modeling)
- `gender`: `Male`, `Female`, `Other`
- `age`: Numeric age in years
- `hypertension`: Binary (`0` or `1`)
- `heart_disease`: Binary (`0` or `1`)
- `ever_married`: `Yes`, `No`
- `work_type`: `Private`, `Self-employed`, `Govt_job`, `children`, `Never_worked`
- `Residence_type`: `Urban`, `Rural`
- `avg_glucose_level`: Numeric blood glucose level (mg/dL)
- `bmi`: Numeric Body Mass Index (contains `N/A` / missing values)
- `smoking_status`: `formerly smoked`, `never smoked`, `smokes`, `Unknown`
- `stroke`: Binary target (`0` = No Stroke, `1` = Stroke)
