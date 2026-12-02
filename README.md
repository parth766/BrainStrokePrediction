# Brain Stroke Detection Using Machine Learning with FastAPI and React.js

> **Current Project Progress: 25% (Phase 1 — Foundation, EDA, & API/UI Scaffolding)**
>
> *Academic Disclaimer: This application is strictly an academic decision-support prototype developed for educational purposes. It is NOT a medical device and must NOT be used for clinical diagnosis or to delay emergency medical care.*

---

## Team Details (Group G68)

**Institution:** Department of Computer Engineering & Applications, Institute of Engineering & Technology, GLA University, Mathura (Academic Session: 2025–26)  
**Project Mentor:** Dr. Munmi Gogoi, Assistant Professor (CEA Dept.)

| Member Name | University Roll No. (URN) | Role |
|---|---|---|
| Priyanshu Kumar | Y-49 / 2315001709 | Team Leader |
| Saransh Saxena | AD-46 / 2315001985 | Member |
| Parth Sharma | P-40 / 2315001568 | Member |
| Vansh Gupta | H-73 / 2315002399 | Member |
| Archit Gupta | U-10 / 2315000409 | Member |

---

## Project Milestone Tracker

- [x] **25% — Phase 1: Foundation, Dataset EDA & Full-Stack Skeleton (Current)**
  - Project repository structure (`backend/` and `frontend/`)
  - Kaggle Stroke Prediction dataset schema specification & sample development dataset (`backend/data/sample_stroke_data.csv`)
  - Exploratory Data Analysis script (`backend/training/eda.py`) generating summary stats and distribution charts
  - Leakage-free preprocessing foundation (`backend/training/preprocess.py`: stratified split, train-only median BMI imputation, categorical encoding)
  - FastAPI backend skeleton (`GET /`, `GET /health`, validated `POST /predict` returning controlled `503` until model artifact is trained)
  - React.js + TailwindCSS frontend shell (`PredictionForm` with client-side validation, backend health status check, and Phase 2 result placeholder)
  - Unit & API tests for Phase 1 (`backend/tests/`)
- [ ] **50% — Phase 2: ML Pipeline Training & Model Comparison**
  - Train and tune candidate classifiers (Logistic Regression, Decision Tree, Random Forest, SVM, XGBoost) with training-only SMOTE inside `imblearn` Pipeline
  - Compare Precision, Recall (Stroke), F1-Score, ROC-AUC, Confusion Matrix, and Accuracy
  - Persist best pipeline to `backend/artifacts/stroke_pipeline.joblib`
- [ ] **75% — Phase 3: Explainable AI (XAI) & End-to-End Integration**
  - Integrate feature importance & SHAP explanations in `ModelService`
  - Enable live `POST /predict` inference and build `ResultCard` + XAI visualization in React.js
- [ ] **100% — Phase 4: Verification, Final Evaluation & Deployment**
  - Complete functional test suite (`TC-01` through `TC-07`), final held-out test metrics, and cloud deployment

---

## Directory Structure

```text
Brain_Stroke_Prediction/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app, CORS, /, /health, /predict routes
│   │   ├── schemas.py           # Pydantic request/response & health schemas
│   │   └── model_service.py     # Model artifact loader & Phase 1 controlled state
│   ├── artifacts/               # Generated EDA outputs & future stroke_pipeline.joblib
│   ├── data/
│   │   ├── README.md            # Instructions to place Kaggle dataset
│   │   └── sample_stroke_data.csv # Representative sample following Kaggle schema
│   ├── tests/
│   │   ├── test_api.py          # API & Pydantic validation tests
│   │   └── test_preprocess.py   # EDA & preprocessing unit tests
│   ├── training/
│   │   ├── __init__.py
│   │   ├── eda.py               # Exploratory Data Analysis script
│   │   └── preprocess.py        # Leakage-free stratified split & preprocessing helpers
│   └── requirements.txt
├── frontend/                    # React.js + Vite + TailwindCSS frontend shell
├── .gitignore
└── README.md
```

---

## Quick Start (Phase 1 — 25% Demo)

### 1. Run Dataset EDA & Preprocessing Check
```bash
cd backend
python -m training.eda
python -m training.preprocess
```

### 2. Start the FastAPI Backend
```bash
cd backend
python -m uvicorn app.main:app --reload --port 8000
```
- Swagger API Docs: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

### 3. Start the React.js Frontend
```bash
cd frontend
npm install
npm run dev
```
- Frontend UI: `http://localhost:5173`

### 4. Run Phase 1 Tests
```bash
cd backend
python -m pytest -v
```
