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
*Pending Phase 2.*

## 6. Models & Calibration
*Pending Phase 3.*

## 7. Business Impact & SHAP
*Pending Phase 4.*

## 8. Fairness, Deployment & Banking Link
*Pending Phase 4–5.*
