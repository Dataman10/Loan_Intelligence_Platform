from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from app.schemas import ApplicantInput, PredictionResponse
from app.service import load_prediction_models, predict_applicant


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        app.state.classifier, app.state.regressor = load_prediction_models()
        app.state.model_error = None
    except Exception as exc:
        app.state.classifier = app.state.regressor = None
        app.state.model_error = str(exc)
    yield


app = FastAPI(
    title="Loan Intelligence API",
    description="Two-stage loan approval classification and amount prediction API.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", "http://127.0.0.1:5173",
        "http://localhost:8080", "http://127.0.0.1:8080",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/api/v1/health")
def health(request: Request):
    ready = request.app.state.classifier is not None and request.app.state.regressor is not None
    return {
        "status": "ok" if ready else "model_unavailable",
        "models_loaded": ready,
        "detail": request.app.state.model_error,
    }


@app.post("/api/v1/predict", response_model=PredictionResponse)
def predict(payload: ApplicantInput, request: Request):
    classifier = request.app.state.classifier
    regressor = request.app.state.regressor
    if classifier is None or regressor is None:
        raise HTTPException(status_code=503, detail="Prediction models are unavailable. Check model files and backend logs.")
    try:
        return predict_applicant(classifier, regressor, payload.model_dump())
    except (ValueError, KeyError) as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {exc}") from exc
