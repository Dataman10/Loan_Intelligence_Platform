from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class ApplicantInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    no_of_dependents: int = Field(ge=0, le=20)
    education: Literal["Graduate", "Not Graduate"]
    self_employed: Literal["Yes", "No"]
    income_annum: float = Field(gt=0)
    loan_amount: float = Field(gt=0)
    loan_term: int = Field(gt=0, le=600, description="Loan term in the same unit used during model training")
    cibil_score: int = Field(ge=300, le=900)
    residential_assets_value: float = Field(ge=0)
    commercial_assets_value: float = Field(ge=0)
    luxury_assets_value: float = Field(ge=0)
    bank_asset_value: float = Field(ge=0)


class PredictionResponse(BaseModel):
    success: bool
    approved: bool
    approval_probability: float = Field(ge=0, le=1)
    predicted_loan_amount: float | None
    message: str
