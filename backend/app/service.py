from pathlib import Path
import yaml
from app.loader import load_models
from app.predict import two_stage_predict
from app.utils import build_applicant_from_dict

ROOT_DIR = Path(__file__).resolve().parents[2]


def load_prediction_models():
    config_path = ROOT_DIR / "config.yaml"
    with config_path.open("r", encoding="utf-8") as file:
        config = yaml.safe_load(file)
    # Resolve model paths relative to the project root, not the shell's cwd.
    config["models"]["classifier"] = str(ROOT_DIR / config["models"]["classifier"])
    config["models"]["regressor"] = str(ROOT_DIR / config["models"]["regressor"])
    return load_models(config)


def predict_applicant(classifier, regressor, applicant: dict):
    expected_columns = list(classifier.feature_names_in_)
    applicant_df = build_applicant_from_dict(applicant, expected_columns)
    raw_result = two_stage_predict(classifier, regressor, applicant_df)
    if not raw_result:
        raise RuntimeError("The prediction pipeline returned no result.")

    result = raw_result[0]
    approved = bool(result["approved"] == 1)
    probability = float(result["approved_prob"])
    loan_amount = result["reg_pred"]
    return {
        "success": True,
        "approved": approved,
        "approval_probability": max(0.0, min(1.0, probability)),
        "predicted_loan_amount": float(loan_amount) if loan_amount is not None else None,
        "message": "Applicant classified as approved." if approved else "Applicant classified as rejected.",
    }
