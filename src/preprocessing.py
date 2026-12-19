from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

DAYS_EMPLOYED_SENTINEL = 365243
DROP_COLS = ["TARGET", "SK_ID_CURR"]


class HomeCreditDomainCleaner(BaseEstimator, TransformerMixin):
    """Deterministic, stateless application-time cleaning (no fold fitting)."""

    def fit(self, X: pd.DataFrame, y=None):
        return self

    def transform(self, X: pd.DataFrame) -> pd.DataFrame:
        df = X.copy()

        cols_to_drop = [c for c in DROP_COLS if c in df.columns]
        if cols_to_drop:
            df = df.drop(columns=cols_to_drop)

        if "DAYS_EMPLOYED" in df.columns:
            df["DAYS_EMPLOYED_ANOM"] = (df["DAYS_EMPLOYED"] == DAYS_EMPLOYED_SENTINEL).astype(int)
            df["DAYS_EMPLOYED"] = df["DAYS_EMPLOYED"].replace(DAYS_EMPLOYED_SENTINEL, np.nan)

        if "DAYS_BIRTH" in df.columns:
            df["AGE_YEARS"] = -df["DAYS_BIRTH"] / 365.25

        return df


def build_preprocessor(X_clean: pd.DataFrame, scale_numeric: bool = True) -> ColumnTransformer:
    """Build a ColumnTransformer to be fit strictly inside CV/train folds."""
    num_cols = X_clean.select_dtypes(include=[np.number, "bool"]).columns.tolist()
    cat_cols = X_clean.select_dtypes(exclude=[np.number, "bool"]).columns.tolist()

    num_steps = [("imputer", SimpleImputer(strategy="median"))]
    if scale_numeric:
        num_steps.append(("scaler", StandardScaler()))

    numeric_pipe = Pipeline(steps=num_steps)
    categorical_pipe = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("ohe", OneHotEncoder(handle_unknown="ignore", sparse_output=True)),
        ]
    )

    return ColumnTransformer(
        transformers=[
            ("num", numeric_pipe, num_cols),
            ("cat", categorical_pipe, cat_cols),
        ],
        remainder="drop",
    )