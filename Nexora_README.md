# Nexora — Loan Intelligence Platform

<p align="center">
  <strong>An end-to-end, two-stage machine learning application for loan eligibility assessment and loan amount estimation.</strong>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-20232A?logo=react&logoColor=61DAFB" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" />
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white" />
  <img alt="Python" src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" />
  <img alt="Scikit-learn" src="https://img.shields.io/badge/scikit--learn-1.9.1-F7931E?logo=scikitlearn&logoColor=white" />
  <img alt="Docker" src="https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white" />
</p>

---

## Overview

**Nexora — Loan Intelligence Platform** connects a React-based fintech dashboard to a FastAPI service that serves a trained two-stage machine learning pipeline.

The system first evaluates an applicant's loan eligibility using a Random Forest classifier. If the applicant is classified as approved, a second Random Forest regression pipeline estimates the loan amount. The application presents the output through an interactive dashboard and a structured assessment workflow.

> **Project type:** Full-stack machine learning application / portfolio project  
> **Primary workflow:** Applicant input → API validation → feature alignment → classification → conditional regression → prediction response

## Product preview

The screenshots below are loaded from the image files in `frontend/src/assets/`. Keep these files in the repository at the listed paths so GitHub can render them in this README.

<p align="center">
  <img src="frontend/src/assets/Screenshot%20(765).png" alt="Nexora loan intelligence dashboard overview" width="92%" />
</p>
<p align="center"><em>Dashboard — model status, assessment activity and prediction pipeline overview.</em></p>

<p align="center">
  <img src="frontend/src/assets/Screenshot%20(766).png" alt="Nexora applicant assessment form" width="92%" />
</p>
<p align="center"><em>Applicant assessment — applicant profile, financial information and asset portfolio.</em></p>

<p align="center">
  <img src="frontend/src/assets/Screenshot%20(767).png" alt="Nexora loan prediction result and risk insights" width="92%" />
</p>
<p align="center"><em>Prediction experience — classification outcome, approval probability and conditional loan estimate.</em></p>

---

## Key capabilities

### Machine learning

- **Stage 1 — Eligibility classification:** Random Forest classifier predicts the applicant's approval class and approval probability.
- **Stage 2 — Loan amount estimation:** Random Forest regressor runs only when Stage 1 classifies the applicant as approved.
- **Feature alignment:** Input data is assembled in the exact feature order exposed by the classifier pipeline.
- **Model lifecycle:** Trained model artifacts are loaded when the FastAPI application starts.

### Web application

- Responsive dark fintech dashboard built with React 18 and Vite.
- Applicant form grouped into profile, financial information and asset portfolio sections.
- Client-side form state and API request handling with Axios.
- Animated page transitions with Framer Motion.
- Prediction result view with approval probability and estimated loan amount.
- Session-level assessment counts and recent prediction history.
- Model health indicator backed by the API health endpoint.

### Backend and API

- FastAPI REST API with Pydantic v2 request and response schemas.
- Input constraints and rejection of unexpected request fields.
- Health endpoint for model readiness checks.
- Explicit handling for unavailable models, invalid inputs and prediction failures.
- CORS middleware for local frontend development (configure the deployed frontend origin before production use).

### Developer experience

- Separate frontend and backend applications.
- Dockerfiles and Docker Compose for local containerized execution.
- Interactive OpenAPI documentation through Swagger UI.

---

## System architecture

```mermaid
flowchart TD
    A[Applicant] --> B[React + Vite Frontend]
    B -->|JSON request| C[FastAPI REST API]
    C --> D[Pydantic Validation]
    D --> E[Feature Builder]
    E --> F[Stage 1: Random Forest Classifier]
    F --> G{Predicted class is approved?}
    G -->|Yes| H[Stage 2: Random Forest Regressor]
    G -->|No| I[Skip regression]
    H --> J[Structured prediction response]
    I --> J
    J --> C
    C -->|JSON response| B
```

### Prediction sequence

1. The applicant enters the required financial and profile attributes in the frontend.
2. React sends the values to `POST /api/v1/predict` as JSON.
3. FastAPI validates the payload using the `ApplicantInput` Pydantic model.
4. The service creates a one-row DataFrame and aligns it to the classifier's `feature_names_in_` order.
5. The classifier returns a class prediction and class probability.
6. If the predicted class is `1`, the service adds the `loan_status` feature expected by the supplied regression pipeline and predicts the loan amount.
7. FastAPI returns a structured response for the frontend to render.

---

## Technology stack

| Layer              | Technologies                                        |
| ------------------ | --------------------------------------------------- |
| Frontend           | React 18, Vite 6, JavaScript                        |
| UI and animation   | CSS, Framer Motion, Lucide React                    |
| Data visualization | Recharts                                            |
| HTTP client        | Axios                                               |
| Backend            | Python 3.12, FastAPI, Uvicorn                       |
| Validation         | Pydantic v2                                         |
| Machine learning   | scikit-learn, Random Forest, joblib                 |
| Data processing    | pandas                                              |
| Configuration      | YAML                                                |
| Containerization   | Docker, Docker Compose, Nginx                       |
| Deployment target  | Render or another container/static hosting provider |

---

## Repository structure

```text
loan-intelligence-platform/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py             # FastAPI application and routes
│   │   ├── schemas.py          # Pydantic request/response schemas
│   │   ├── service.py          # Model loading and prediction orchestration
│   │   ├── loader.py           # Serialized model loading
│   │   ├── predict.py          # Two-stage prediction logic
│   │   └── utils.py            # Applicant DataFrame construction
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── assets/             # README screenshots and frontend assets
│   │   ├── App.jsx             # Dashboard and assessment experience
│   │   ├── main.jsx            # React entry point
│   │   └── styles.css          # Application styling
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── models/
│   ├── stage_1_rf_classifier_pipeline.pkl
│   └── stage_2_rf_regression_pipeline.pkl
├── config.yaml
├── docker-compose.yml
└── README.md
```

---

## Getting started

### Prerequisites

Install the following before running the project:

- Python **3.12**
- Node.js and npm (use a currently supported LTS release)
- Git
- Optional: Docker Desktop with Docker Compose

**Model compatibility matters:** the supplied serialized model artifacts were created with scikit-learn `1.9.1`. Use the matching version when loading them. Pickle/joblib model files are Python-version and dependency-version sensitive; loading them with a different scikit-learn version can produce warnings or failures.

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd loan-intelligence-platform
```

### 2. Start the backend

From the project root:

```bash
python -m venv .venv
```

Activate the environment.

**Windows PowerShell**

```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux**

```bash
source .venv/bin/activate
```

Install backend dependencies and start the API:

```bash
pip install -r backend/requirements.txt
cd backend
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend endpoints:

- API base URL: `http://localhost:8000`
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- Health check: `http://localhost:8000/api/v1/health`

Keep this terminal running.

### 3. Start the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

Create `frontend/.env` if you need to override the API URL:

```env
VITE_API_URL=http://localhost:8000
```

Restart the Vite development server after changing environment variables.

---

## Docker deployment

From the repository root, run:

```bash
docker compose up --build
```

Local container URLs:

| Service         | URL                          |
| --------------- | ---------------------------- |
| React frontend  | `http://localhost:8080`      |
| FastAPI backend | `http://localhost:8000`      |
| Swagger UI      | `http://localhost:8000/docs` |

To stop the services:

```bash
docker compose down
```

---

## API reference

### Health check

`GET /api/v1/health`

Example response:

```json
{
  "status": "ok",
  "models_loaded": true,
  "detail": null
}
```

`models_loaded` indicates whether both model artifacts were loaded successfully by the backend process.

### Run a prediction

`POST /api/v1/predict`

Example request:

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

Example response shape (values are illustrative):

```json
{
  "success": true,
  "approved": true,
  "approval_probability": 0.92,
  "predicted_loan_amount": 1250000.0,
  "message": "Applicant classified as approved."
}
```

The actual prediction values depend on the supplied model artifacts and applicant input.

### Validation behavior

The API schema validates fields such as education category, employment status, non-negative asset values, positive income/loan values and the CIBIL score range. Invalid payloads are rejected with HTTP `422`. If the model artifacts cannot be loaded, the prediction endpoint returns HTTP `503`.

---

## Configuration

Model artifact paths are defined in the root `config.yaml`:

```yaml
models:
  classifier: "models/stage_1_rf_classifier_pipeline.pkl"
  regressor: "models/stage_2_rf_regression_pipeline.pkl"
```

Keep the model files at these paths, or update the configuration and deployment packaging together. Do not commit credentials, API keys or private applicant information.

### Frontend environment variable

| Variable       | Description                     | Local example           |
| -------------- | ------------------------------- | ----------------------- |
| `VITE_API_URL` | Base URL of the FastAPI backend | `http://localhost:8000` |

Vite embeds `VITE_` variables into the frontend bundle at build time. Set the production value in the hosting provider before building the static site, and trigger a new deployment whenever it changes.

---

## Deploying to Render

This repository is a monorepo. Deploy the frontend as a **Static Site** and the backend as a **Web Service** from the same GitHub repository.

### Frontend — Static Site

1. Push the project to GitHub.
2. In Render, choose **New → Static Site** and connect the repository.
3. Set the root directory to `frontend`.
4. Set the build command to `npm install && npm run build`.
5. Set the publish directory to `dist`.
6. Add `VITE_API_URL` with the public URL of the deployed FastAPI service.
7. Deploy the site.

### Backend — Web Service

1. In Render, choose **New → Web Service** and connect the same repository.
2. Leave the root directory at the repository root so the root `config.yaml` and `models/` directory remain available to the service.
3. Set the build command to `pip install -r backend/requirements.txt`.
4. Set the start command to `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
5. Deploy the service and copy its public HTTPS URL into the frontend's `VITE_API_URL` setting.

### CORS configuration

Before deploying the backend, add the exact deployed frontend origin to the `allow_origins` list in `backend/app/main.py`. For example:

```python
allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://YOUR-FRONTEND.onrender.com",
]
```

Use your actual Render frontend URL. Do not use a wildcard origin for an application that sends credentials. Redeploy the backend after changing CORS settings.

> Render services, build minutes, memory limits and free-tier behavior can change. Check the current Render plan limits before deploying serialized ML models; model loading and inference need enough memory for both artifacts.

---

## Model and data contract notes

These details are important when interpreting or extending the current implementation:

1. The classifier artifact exposes classes `[0, 1]`. The supplied prediction logic interprets class `1` as approved and uses probability column `1`. Verify that the training target encoding maps `1` to **Approved** before using the result in any real decision process.
2. The regression pipeline expects an additional `loan_status` feature with the value `Approve`. The current service preserves that prediction contract.
3. The supplied regression pipeline does not use `loan_amount` as an input feature; the classifier does. Feature selection and order are derived from the classifier's `feature_names_in_` attribute.
4. The `loan_term` field is described as “as trained” because the original project files do not establish whether its unit is months or years. Confirm the training convention.
5. The frontend's weekly activity chart is illustrative. Assessment history and summary counts are stored only in React state for the current browser session; there is no persistent database or audit log.
6. The interface formats monetary values as INR. Confirm that the model training data and regression target use INR before interpreting displayed amounts.
7. The model's approval probability is a classifier probability, not necessarily a calibrated probability of repayment or a measure of model certainty.

---

## Testing and verification

Run these checks before publishing a release:

### Backend

```bash
# From the backend directory, with its virtual environment active
python -m compileall app
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Then open `/docs`, call the health endpoint and submit a known test applicant. Verify the output against the model's class mapping and training conventions.

### Frontend

```bash
cd frontend
npm install
npm run build
```

A successful Vite build confirms that the frontend bundle compiles. Also test the deployed site in a browser and inspect the Network tab for API, CORS and runtime errors.

### End-to-end checks

- [ ] Both model artifacts load with the expected dependency versions.
- [ ] Health endpoint reports `models_loaded: true`.
- [ ] Valid applicant payload returns a structured prediction.
- [ ] Invalid values return HTTP `422` with useful validation details.
- [ ] Regression is skipped for applicants classified as rejected.
- [ ] Frontend displays the API result and handles API failures gracefully.
- [ ] Production frontend can reach the deployed backend over HTTPS.

Do not describe the application as production-validated until these checks have been run in the target deployment environment.

---

## Security, privacy and responsible use

This repository is an engineering and portfolio demonstration. It is **not** a complete or certified lending decision platform.

Before processing real applicant data or using predictions in lending workflows, implement and review at least:

- Authentication, authorization and role-based access control.
- Encryption in transit and appropriate protection at rest.
- Secure secrets and environment-variable management.
- Data minimization, retention policies and applicant privacy controls.
- Rate limiting, abuse protection, structured logging and monitoring.
- Persistent, access-controlled audit records for model inputs and outputs.
- Model validation, calibration, drift monitoring and reproducibility controls.
- Fairness and bias assessment across legally and ethically relevant groups.
- Explainability and documented human review / appeal processes.
- Legal, compliance and lending-policy review for the deployment jurisdiction.

A model prediction must not be treated as a final credit decision or a guarantee of loan approval.

---

## Roadmap

Potential next engineering milestones:

- [ ] Persist assessment history in a database.
- [ ] Add authentication and user roles.
- [ ] Add automated backend and frontend tests in CI.
- [ ] Add structured application logging and monitoring.
- [ ] Add model metadata, versioning and reproducible training documentation.
- [ ] Add model explainability with validated feature-attribution methods.
- [ ] Add a deployment pipeline with environment-specific configuration.
- [ ] Add accessibility checks and end-to-end browser tests.

---

## Contributing

Contributions, bug reports and improvement suggestions are welcome. For substantial changes, open an issue describing the problem and proposed approach before submitting a pull request.

## License

No license has been specified yet. Add a `LICENSE` file before presenting this repository as open source or granting reuse rights.

---

<p align="center">
  <strong>Nexora — Loan Intelligence Platform</strong><br />
  <sub>Built as a full-stack machine learning engineering project.</sub>
</p>
