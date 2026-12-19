from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin


class HomeCreditFeatureEngineer(BaseEstimator, TransformerMixin):
    """Deterministic application-time lending ratios and EXT_SOURCE aggregates."""

    def fit(self, X: pd.DataFrame, y=None):
        return self

    def transform(self, X: pd.DataFrame) -> pd.DataFrame:
        df = X.copy()
        eps = 1e-6

        if {"AMT_CREDIT", "AMT_INCOME_TOTAL"}.issubset(df.columns):
            denom = df["AMT_INCOME_TOTAL"].replace(0, np.nan)
            df["CREDIT_INCOME_RATIO"] = df["AMT_CREDIT"] / (denom + eps)

        if {"AMT_ANNUITY", "AMT_INCOME_TOTAL"}.issubset(df.columns):
            denom = df["AMT_INCOME_TOTAL"].replace(0, np.nan)
            df["ANNUITY_INCOME_RATIO"] = df["AMT_ANNUITY"] / (denom + eps)

        if {"AMT_ANNUITY", "AMT_CREDIT"}.issubset(df.columns):
            denom = df["AMT_CREDIT"].replace(0, np.nan)
            df["CREDIT_TERM"] = df["AMT_ANNUITY"] / (denom + eps)

        if {"AMT_CREDIT", "AMT_GOODS_PRICE"}.issubset(df.columns):
            denom = df["AMT_GOODS_PRICE"].replace(0, np.nan)
            df["CREDIT_GOODS_RATIO"] = df["AMT_CREDIT"] / (denom + eps)

        if "DAYS_BIRTH" in df.columns and "AGE_YEARS" not in df.columns:
            df["AGE_YEARS"] = -df["DAYS_BIRTH"] / 365.25

        if "DAYS_EMPLOYED" in df.columns:
            emp_years = -df["DAYS_EMPLOYED"] / 365.25
            df["EMPLOYED_YEARS"] = emp_years
            if "AGE_YEARS" in df.columns:
                age_safe = df["AGE_YEARS"].replace(0, np.nan)
                df["EMPLOYED_TO_AGE_RATIO"] = df["EMPLOYED_YEARS"] / (age_safe + eps)

        ext_cols = [c for c in ["EXT_SOURCE_1", "EXT_SOURCE_2", "EXT_SOURCE_3"] if c in df.columns]
        if ext_cols:
            ext_vals = df[ext_cols]
            df["EXT_SOURCE_MEAN"] = ext_vals.mean(axis=1)
            df["EXT_SOURCE_MIN"] = ext_vals.min(axis=1)
            df["EXT_SOURCE_PROD"] = ext_vals.prod(axis=1, skipna=True)
            df["EXT_SOURCE_NA_COUNT"] = ext_vals.isna().sum(axis=1)

        return df