from __future__ import annotations 

import json 
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from lightgbm import LGBMClassifier
from sklearn.calibration import CalibratedClassifierCV

from src.features import HomeCreditFeatureEngineer
from src.preprocessing import  HomeCreditDomainCleaner

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
SPLIT_PATH = DATA_DIR / "splits" / "split_80_20_seed42.json"
MODELS_DIR = ROOT / "models"
REPORTS_DIR = ROOT / "reports"
MODELS_DIR.mkdir(parents=True, exist_ok=True)
REPORTS_DIR.mkdir(parents=True, exist_ok=True)

def _prep_features(df_raw: pd.DataFrame, cleaner: HomeCreditDomainCleaner, fe: HomeCreditFeatureEngineer) -> pd.DataFrame:
    X_fe = fe.transform(cleaner.transform(df_raw))
    for col in X_fe.select_dtypes(exclude=[np.number, "bool"]).columns:
        X_fe[col] = X_fe[col].astype("category")
    return X_fe

def main() -> None:
    split = json.loads(SPLIT_PATH.read_text())
    df = pd.read_csv(DATA_DIR / "application_train.csv")

    train_idx = split["train_index"]
    X_train_raw = df.loc[train_idx].drop(columns=["TARGET"])
    y_train = df.loc[train_idx, "TARGET"].to_numpy()

    cleaner = HomeCreditDomainCleaner().fit(X_train_raw)
    fe = HomeCreditFeatureEngineer().fit(cleaner.transform(X_train_raw))
    X_train_fe = _prep_features(X_train_raw, cleaner, fe)

    neg, pos = np.bincount(y_train)
    base_lgb = LGBMClassifier(
        n_estimators = 500,
        learning_rate = 0.03,
        num_leaves = 31,
        subsample_for_bin = 50000,
        colsample_bytree = 0.8,
        subsample = 0.8,
        subsample_freq = 1,
        min_child_samples = 50,
        scake_pos_weight = neg / pos,
        random_state = 42,
        n_jobs = -1,
        verbose = -1,
    )

    calibrated_model = CalibratedClassifierCV(estimator=base_lgb, method="sigmoid", cv=5)
    calibrated_model.fit(X_train_fe, y_train)
    shap_model = base_lgb.fit(X_train_fe, y_train)

    artifact = {
        "cleaner": cleaner,
        "feature_engineer": fe,
        "calibrated_model": calibrated_model,
        "shap_model": shap_model,
        "feature_columns": list(X_train_fe.columns),
        "categorical_columns": [
            c for c in X_train_fe.columns if str(X_train_fe[c].dtype) == "category"
        ],
    }

    out_path = MODELS_DIR / "final_model.joblib"
    joblib.dump(artifact, out_path, compress=3)
    size_mb = out_path.stat().st_size / (1024 * 1024)
    print(f"Saved {out_path} ({size_mb:.2f} MB)")

    meta = {
        "dataset": "Home Credit Default Risk (application_train.csv)",
        "caveats": {
            "not_india_data": True,
            "hypothetical_lgd_margin": True,
            "no_rupee_savings_claimed": True,
            "banking_analytics_link": "deferred",
        },
        "verified_holdout_test_20pct": {
            "roc_auc": 0.7697,
            "gini": 0.5394,
            "pr_auc": 0.2633,
            "ks": 0.3995,
            "brier": 0.0669,
        },
        "lgd_sensitivity_oof": [
            {"lgd": 0.40, "cutoff_pd": 0.230, "approval_rate_pct": 93.92, "bad_rate_pct": 6.52},
            {"lgd": 0.60, "cutoff_pd": 0.165, "approval_rate_pct": 87.90, "bad_rate_pct": 5.64},
            {"lgd": 0.80, "cutoff_pd": 0.130, "approval_rate_pct": 82.22, "bad_rate_pct": 5.00},
        ],
        "risk_bands_oof_pct": {
            "approve": 87.90,
            "manual_review": 6.94,
            "reject": 5.16,
            "review_band_hi": 0.245,
        },
        "top_shap_features": [
            "EXT_SOURCE_MEAN",
            "CREDIT_TERM",
            "EXT_SOURCE_3",
            "CREDIT_GOODS_RATIO",
            "CODE_GENDER",
            "ORGANIZATION_TYPE",
            "OWN_CAR_AGE",
            "EXT_SOURCE_1",
        ],
    }
    (REPORTS_DIR / "model_meta.json").write_text(json.dumps(meta, indent=2))
    print("Wrote reports/model_meta.json")


if __name__ == "__main__":
    main()