from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

ROOT = Path(__file__).resolve().parent.parent
ARTIFACT_PATH = ROOT / "models" / "final_model.joblib"
META_PATH = ROOT / "reports" / "model_meta.json"

_raw_origins = os.getenv(
    "CORS_ORIGINS",
    "https://loan-default-risk-xi.vercel.app,http://localhost:3000",
)
_cors_origins = [o.strip() for o in _raw_origins.split(",") if o.strip()]

app = FastAPI(title="Loan Default Risk Scoring API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

artifact = joblib.load(ARTIFACT_PATH)
meta = json.loads(META_PATH.read_text()) if META_PATH.exists() else {}


class ApplicationInput(BaseModel):
    AMT_INCOME_TOTAL: float = 180000.0
    AMT_CREDIT: float = 540000.0
    AMT_ANNUITY: float = 27000.0
    AMT_GOODS_PRICE: float = 450000.0
    AGE_YEARS: float = 38.0
    EMPLOYED_YEARS: float = 6.0
    NAME_EDUCATION_TYPE: str = "Secondary / secondary special"
    NAME_INCOME_TYPE: str = "Working"
    EXT_SOURCE_1: float | None = None
    EXT_SOURCE_2: float = 0.52
    EXT_SOURCE_3: float = 0.50
    lgd: float = 0.60


def _band_for_pd(pd_val: float, lgd: float) -> tuple[str, float]:
    cutoff = {0.40: 0.230, 0.60: 0.165, 0.80: 0.130}.get(round(lgd, 2), 0.165)
    review_hi = min(cutoff + 0.08, 0.95)
    if pd_val <= cutoff:
        return "Approve", cutoff
    if pd_val <= review_hi:
        return "Manual Review", cutoff
    return "Reject", cutoff


@app.get("/health")
def health() -> dict[str, Any]:
    return {"status": "ok", "meta": meta}


@app.post("/score")
def score(payload: ApplicationInput) -> dict[str, Any]:
    row = {col: np.nan for col in artifact["feature_columns"]}
    row["AMT_INCOME_TOTAL"] = payload.AMT_INCOME_TOTAL
    row["AMT_CREDIT"] = payload.AMT_CREDIT
    row["AMT_ANNUITY"] = payload.AMT_ANNUITY
    row["AMT_GOODS_PRICE"] = payload.AMT_GOODS_PRICE
    row["DAYS_BIRTH"] = -payload.AGE_YEARS * 365.25
    row["DAYS_EMPLOYED"] = -payload.EMPLOYED_YEARS * 365.25
    row["NAME_EDUCATION_TYPE"] = payload.NAME_EDUCATION_TYPE
    row["NAME_INCOME_TYPE"] = payload.NAME_INCOME_TYPE
    row["EXT_SOURCE_1"] = np.nan if payload.EXT_SOURCE_1 is None else payload.EXT_SOURCE_1
    row["EXT_SOURCE_2"] = payload.EXT_SOURCE_2
    row["EXT_SOURCE_3"] = payload.EXT_SOURCE_3

    df_in = pd.DataFrame([row])
    X_fe = artifact["feature_engineer"].transform(artifact["cleaner"].transform(df_in))
    for col in artifact["feature_columns"]:
        if col not in X_fe.columns:
            X_fe[col] = np.nan
    X_fe = X_fe[artifact["feature_columns"]]
    for col in artifact["categorical_columns"]:
        X_fe[col] = X_fe[col].astype("category")

    pd_val = float(artifact["calibrated_model"].predict_proba(X_fe)[:, 1][0])
    contrib = artifact["shap_model"].predict(X_fe, pred_contrib=True)[0, :-1]
    top_idx = np.argsort(np.abs(contrib))[::-1][:5]
    drivers = [
        {"feature": artifact["feature_columns"][i], "contribution": round(float(contrib[i]), 4)}
        for i in top_idx
    ]

    band, cutoff = _band_for_pd(pd_val, payload.lgd)
    return {
        "calibrated_pd": round(pd_val, 4),
        "risk_band": band,
        "cutoff_pd": cutoff,
        "lgd_scenario": payload.lgd,
        "top_drivers": drivers,
        "caveats": meta.get("caveats", {}),
    }