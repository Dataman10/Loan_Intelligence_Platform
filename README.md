# Nexora — Loan Intelligence Platform

A React + FastAPI application connected to the supplied two-stage loan prediction pipeline.

## What is included

- React 18 + Vite frontend with responsive dark fintech dashboard, applicant assessment form, prediction result view and session-level insights.
- FastAPI backend with Pydantic v2 validation, model lifecycle loading, health endpoint and prediction endpoint.
- Your original classifier, regressor, feature-frame builder and two-stage prediction logic.
- Both supplied trained model artifacts under `models/`.
- Dockerfiles and Docker Compose configuration for local containerized startup.

## Project structure

```text
loan-intelligence-platform/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── schemas.py
│   │   ├── service.py
│   │   ├── loader.py
│   │   ├── predict.py
│   │   └── utils.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/App.jsx
│   ├── src/styles.css
│   ├── Dockerfile
│   └── nginx.conf
├── models/
│   ├── stage_1_rf_classifier_pipeline.pkl
│   └── stage_2_rf_regression_pipeline.pkl
├── config.yaml
└── docker-compose.yml
```

## Run locally (recommended for development)

Use Python 3.12 and install the scikit-learn version used to serialize the models (`1.9.1`). Loading scikit-learn pickle artifacts under a different version can produce warnings or incompatible behavior.

### 1. Backend

From the project root:

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend: http://localhost:8000  
Swagger docs: http://localhost:8000/docs  
Health: http://localhost:8000/api/v1/health

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

Optional: create `frontend/.env` to override the API URL:

```env
VITE_API_URL=http://localhost:8000
```

## Run with Docker Compose

From the project root:

```bash
docker compose up --build
```

Frontend: http://localhost:8080  
Backend docs: http://localhost:8000/docs

## API contract

`POST /api/v1/predict`

```json
{
  "no_of_dependents": 0,
  "education": "Graduate",
  "self_employed": "No",
  "income_annum": 12000000,
  "loan_amount": 30000,
  "loan_term": 12,
  "cibil_score": 800,
  "residential_assets_value": 2000000,
  "commercial_assets_value": 2000000,
  "luxury_assets_value": 0,
  "bank_asset_value": 55000
}
```

Response fields: `success`, `approved`, `approval_probability`, `predicted_loan_amount`, and `message`.

## Model-specific notes

1. The classifier artifact exposes classes `[0, 1]`. The supplied prediction code treats class `1` as approved and uses probability column 1. Confirm that the target encoding used during training maps `1` to Approved before any real lending use.
2. The regression pipeline expects the additional `loan_status` feature with value `Approve`; this preserves the original training/prediction contract supplied in `predict.py`.
3. The regression model does not use `loan_amount` as an input feature; the classifier does. The app passes the same applicant fields through the supplied feature builder and preserves the trained feature order.
4. `loan_term` is displayed as “as trained” because the supplied code does not define whether the unit is months or years.
5. The dashboard's weekly activity chart is illustrative. Prediction history and summary counts are held only in browser memory for the current session; there is no database-backed audit history yet.
6. The UI formats currency as INR. Confirm that all monetary training values and the regressor target are in INR before interpreting the displayed amount.

## Validation status

- Model artifacts successfully loaded in the available runtime and a sample end-to-end API prediction returned HTTP 200.
- The available test runtime had scikit-learn `1.8.0`, while the artifacts were serialized with `1.9.1`; it emitted `InconsistentVersionWarning`. The successful smoke test is useful evidence, but it is not a substitute for running with the exact training version.
- Frontend production build was not verified in this environment because npm dependency installation did not complete. Run `npm install && npm run build` locally.

## Before production deployment

This is a portfolio/demo application, not a complete regulated lending platform. Add authentication and authorization, persistent audit storage, rate limiting, secrets management, TLS, monitoring, model/data drift checks, fairness evaluation, privacy controls and a formal human-review process before handling real applicant data or making credit decisions.
