# Loan Default Risk — Project Summary

## 1. Problem Framing (Phase 1)
- **Objective:** Predict application-time probability of default (PD) on the Home Credit Default Risk dataset (`application_train.csv`).
- **Target definition:** `TARGET = 1` indicates the client had late-payment difficulties on the loan; `0` otherwise (base default rate: ~8.07%).
- **Decision supported:** Three-way lending action at application time — **Approve / Manual Review / Reject**.
- **Leakage boundary:** Use only information available when the loan application is submitted. Exclude post-origination/outcome-derived fields, lock a stratified 20% held-out test split before fitting any preprocessing or models, and fit all imputers/encoders/scalers inside training folds only.
- **Cost / LGD assumptions (placeholders — not real bank data):**
  - Interest margin earned on repaid loans: fixed % of `AMT_CREDIT` (to be swept/stated in Phase 4).
  - Loss given default (LGD): 40% / 60% / 80% sensitivity scenarios on `AMT_CREDIT`.
- **Scope & honesty caveat:** Home Credit operates in several countries, **not India**. These results illustrate credit-risk modeling methodology, not Indian lending policy, and no real-world rupee savings are claimed. This model is kept completely separate from the Banking Analytics Platform dashboard.

## 2. Dataset Audit (Verified Step 1)
- **Shape:** `(307511, 122)`
- **Default rate (`TARGET` mean):** `0.080729` (~8.07%)
- **Duplicate `SK_ID_CURR`:** `0`
- **Data dictionary (`HomeCredit_columns_description.csv`):** `196` unique rows

## 3. Data-Quality Log (Phase 1, Step 2 — Verified)
| Column / Quirk | Observation | Planned Handling |
| :--- | :--- | :--- |
| Missing values (67 columns > 0%) | Heavy missingness (~59–70%) in building/housing fields (`COMMONAREA_*`, `NONLIVINGAPARTMENTS_*`, `LIVINGAPARTMENTS_*`, `FLOORSMIN_*`, `YEARS_BUILD_*`, `LANDAREA_*`) and `OWN_CAR_AGE` (65.99%). | Keep inside `ColumnTransformer` (median imputation for numeric; consider missingness flags for key signals in Phase 3 rather than blindly dropping before testing). |
| `DAYS_EMPLOYED == 365243` | 55,374 rows (18.01%) contain the sentinel value. | Replace `365243` with `NaN` inside pipeline/preprocessing and add a binary `DAYS_EMPLOYED_ANOM` flag. |
| `CODE_GENDER == 'XNA'` | 4 rows (`F`: 202,448; `M`: 105,059; `XNA`: 4; 0 `NaN`). | Document rare category; handle as unknown/rare level in encoder and run a no-`CODE_GENDER` fairness ablation in Phase 4. |
| `DAYS_BIRTH` (negative day counts) | Age in years spans min 20.5, median 43.12, mean 43.91, max 69.07 (`std`: 11.95). | Convert `-DAYS_BIRTH / 365.25` to positive age in years during preprocessing. |

## 4. EDA Findings & Charts
- **Missingness ([01_missing_top20.png](figures/01_missing_top20.png)):** 67 of 122 columns have missing values; the top 20 missing columns are dominated by housing/building attributes (`COMMONAREA_*` at 69.87%, `NONLIVINGAPARTMENTS_*` at 69.43%, `FONDKAPREMONT_MODE` at 68.39%, `LIVINGAPARTMENTS_*` at 68.35%, `FLOORSMIN_*` at 67.85%, `YEARS_BUILD_*` at 66.50%, `LANDAREA_*` at 59.38%) alongside `OWN_CAR_AGE` (65.99%).

  ![Top 20 Missing Columns in application_train.csv](figures/01_missing_top20.png)

- **Age & Education Segments ([02_segments_age_edu.png](figures/02_segments_age_edu.png)):**
  - **Age band (`AGE_BAND`):** Default rate decreases monotonically with age, from above 12% in the `18-25` band down to below 4% in the `65+` band.
  - **Education (`NAME_EDUCATION_TYPE`):** Default rate decreases monotonically with higher educational attainment, from `Lower secondary` (~11%) and `Secondary / secondary special` (~9%) down to `Higher education` (~5.4%) and `Academic degree` (<2%).

  ![Default Rate by Age Band and Education](figures/02_segments_age_edu.png)

- **External Credit Score ([03_ext_source_2_deciles.png](figures/03_ext_source_2_deciles.png)):** `EXT_SOURCE_2` shows a strong monotonic inverse relationship with default across deciles (`0.0` = lowest score to `9.0` = highest score), dropping from >18% default in decile `0.0` to ~3% in decile `9.0`.

  ![Default Rate Across EXT_SOURCE_2 Deciles](figures/03_ext_source_2_deciles.png)

## 5. Baselines & Evaluation
5-fold stratified OOF evaluation on the 80% training split (20% held-out test set remains locked):

| Model | ROC-AUC | Gini | PR-AUC | KS | Brier | Acc@0.5 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Dummy (prior) | 0.5000 | -0.0000 | 0.0807 | 0.0000 | 0.0742 | 0.9193 |
| Logistic Regression (`class_weight="balanced"`) | 0.7454 | 0.4908 | 0.2180 | 0.3656 | 0.2036 | 0.6878 |

- **Calibration caveat:** `class_weight="balanced"` improves ranking (ROC-AUC `0.7454`, KS `0.3656`) but shifts predicted probabilities upward toward 50% rather than the ~8.07% base rate (raising Brier to `0.2036`), so probability calibration is required before applying expected-profit cut-offs.
- **Calibration curve ([04_baseline_calibration.png](figures/04_baseline_calibration.png)):**

  ![5-Fold OOF Calibration Curve (Training Pool Only)](figures/04_baseline_calibration.png)

## 6. Models & Calibration
5-fold stratified OOF evaluation on the 80% training split (20% held-out test set remains locked):

| Model | ROC-AUC | Brier |
| :--- | :---: | :---: |
| LightGBM (raw) | 0.7636 | — |
| LightGBM + Platt (Sigmoid) | 0.7623 | 0.0677 |
| LightGBM + Isotonic | 0.7620 | 0.0676 |

- **Calibration choice:** Platt/Sigmoid is preferred over Isotonic for smooth out-of-range and live scoring while achieving virtually identical Brier (`0.0677` vs `0.0676`) and slightly higher ROC-AUC (`0.7623` vs `0.7620`).
- **Calibration comparison ([05_lgb_calibration.png](figures/05_lgb_calibration.png)):**

  ![Phase 3 Calibration Comparison (Training Pool OOF)](figures/05_lgb_calibration.png)

## 7. Business Impact & SHAP
*All margin and LGD assumptions below are hypothetical placeholders for methodology illustration only (Home Credit is not Indian lending data; no real-world rupee savings are claimed).*

- **LGD Sensitivity (5-Fold OOF, Placeholder Assumptions):**

  | LGD | Best Cut-off PD | Approval Rate (%) | Approved Bad Rate (%) | Approve-All Bad Rate (%) |
  | :---: | :---: | :---: | :---: | :---: |
  | 0.40 | 0.230 | 93.92 | 6.52 | 8.07 |
  | 0.60 | 0.165 | 87.90 | 5.64 | 8.07 |
  | 0.80 | 0.130 | 82.22 | 5.00 | 8.07 |

  ![Expected-Profit Sweep & LGD Sensitivity](figures/06_profit_lgd_sensitivity.png)

- **Three-Way Risk Band OOF Distribution:**
  - **Approve:** `87.90%`
  - **Manual Review:** `6.94%`
  - **Reject:** `5.16%`

- **Explainability ([07_shap_summary.png](figures/07_shap_summary.png)):** Top global drivers include `EXT_SOURCE_MEAN`, `CREDIT_TERM`, `EXT_SOURCE_3`, `CREDIT_GOODS_RATIO`, and `CODE_GENDER`.

  ![SHAP Summary Plot](figures/07_shap_summary.png)

- **`CODE_GENDER` Fairness Ablation (5-Fold OOF):**
  - With `CODE_GENDER`: ROC-AUC `0.7644`
  - Without `CODE_GENDER`: ROC-AUC `0.7634`

- **One-Shot Held-Out Test Metrics (20% Locked Split):**
  - **ROC-AUC:** `0.7697`
  - **Gini:** `0.5394`
  - **PR-AUC:** `0.2633`
  - **KS:** `0.3995`
  - **Brier:** `0.0669`

## 8. Fairness, Deployment & Banking Link
- **Deployment Architecture (Option A — Streamlit Replaced):**
  - Replaced the standalone Streamlit prototype with a decoupled **Next.js/React frontend** (`web/`, live on Vercel at (https://loan-default-risk-xi.vercel.app) with `NEXT_PUBLIC_SCORING_API_URL` configured) and a **FastAPI scoring service** (`api/main.py` + compact `models/final_model.joblib` at ~4.59 MB, online on Railway via `Dockerfile`).
  - `api/main.py` exposes `GET /health` and `POST /score` with `CORS_ORIGINS` set to `https://loan-default-risk-xi.vercel.app` to restrict cross-origin requests to the live Vercel frontend.
  - When `NEXT_PUBLIC_SCORING_API_URL` is unset, `web/` runs with an explicitly labeled **Offline Demo Fallback** so UI reviewers can still inspect the 3-band decisioning flow.
- **Fairness, Monitoring & Human Review:**
  - `CODE_GENDER` ablation showed minimal ranking impact (`0.7644` with vs. `0.7634` without on 5-fold OOF), supporting exclusion or strict governance in regulated underwriting.
  - Production operation requires periodic PSI/CSI drift monitoring, Platt probability recalibration when portfolio base rates shift, and human-in-the-loop underwriting for the `Manual Review` band (`6.94%` OOF).
- **Scope & Honesty Caveats:**
  - **Not Indian lending data:** Home Credit operates in several countries, not India; conclusions illustrate methodology, not Indian lending policy.
  - **Hypothetical LGD & margin:** LGD (`0.40 / 0.60 / 0.80`) and margin assumptions are illustrative placeholders; no real-world rupee savings are claimed.
  - **Deferred Banking Analytics Platform link:** Integration with the separate Banking Analytics Platform (`loan_risk_scores` / Power BI) remains a deferred design extension only; datasets are never mixed.
