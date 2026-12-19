# CONTEXT.md — Project State & Roadmap Snapshot

## Project Overview
- **Goal:** End-to-end, leakage-free credit-risk probability-of-default (PD) pipeline on Home Credit Default Risk (`application_train.csv`).
- **Decision supported:** Three-way lending band at application time — **Approve / Manual Review / Reject**.
- **Target:** `TARGET = 1` (client had late-payment difficulties on the loan); `0` otherwise.

## Verified Dataset Facts (from Phase 1, Step 1)
- `application_train.csv` shape: `(307511, 122)`
- `TARGET` mean (default rate): `0.080729` (~8.07%)
- Duplicate `SK_ID_CURR`: `0`
- `HomeCredit_columns_description.csv` unique rows: `196`

## 5 Working Phases
1. **Framing & Data Audit (Days 1–3)** — Target/leakage framing, missingness audit, quirks (`DAYS_EMPLOYED == 365243`, `CODE_GENDER == 'XNA'`, negative day counts), `EXT_SOURCE_*`, 6–8 question-driven charts in `01_eda.ipynb`.
2. **Split, Preprocessing & Baselines (Days 3–4)** — Locked stratified 80/20 split, 5-fold CV, `src/preprocessing.py`, `src/evaluate.py`, dummy & balanced logistic regression scorecard.
3. **Features, Models & Calibration (Days 5–6)** — Lending ratios & `EXT_SOURCE` aggregates, LightGBM + light tuning, Platt/isotonic calibration, feature-impact table.
4. **Economics, SHAP & Fairness (Days 7–8)** — Expected profit `(1 - PD) * margin - PD * LGD`, cut-off sweep & LGD sensitivity (40% / 60% / 80%), 3 risk bands, global/local SHAP reason codes, `CODE_GENDER` ablation, one-shot held-out test evaluation.
5. **App, Banking Link & Ship (Days 9–10)** — Compact `joblib` pipeline, ~10-input Streamlit app + disclaimer, MySQL `loan_risk_scores` & Power BI design extension, README, CV bullets, LinkedIn draft.

## Live Status (Antigravity-managed)
- Current Phase: Phase 1 (Framing & Data Audit)
- Current Step: Step 4 (Remaining EDA charts / Phase 2 prep)
- Last Completed Step: Step 3 (EDA charts: 01_missing_top20.png, 02_segments_age_edu.png, 03_ext_source_2_deciles.png; reports/summary.md updated)
- Test Set Status: Locked / Untouched
- Key Metrics Snapshot: pending
- Open Blockers: none
- Evening Note: Phase 1 Step 3 EDA charts (missingness, age/education segments, EXT_SOURCE_2 deciles) documented in reports/summary.md.

## Change Log
| Date | Phase / Step | Summary | Source |
| :--- | :--- | :--- | :--- |
| 2026-12-18 | Phase 1 / Step 1 | Verified `application_train.csv` `(307511, 122)`, `TARGET` `0.080729`, `0` duplicate IDs, `196` dictionary rows. | User notebook output |
| 2026-12-19 | Phase 1 / Step 2 | Audited missingness (67 columns up to 69.87%), `DAYS_EMPLOYED == 365243` (55,374 / 18.01%), `CODE_GENDER == 'XNA'` (4), age range 20.5–69.07 years; updated `reports/summary.md`. | User confirmation |
| 2026-12-19 | Phase 1 / Step 3 | Documented confirmed EDA charts (`01_missing_top20.png`, `02_segments_age_edu.png`, `03_ext_source_2_deciles.png`) under `## 4. EDA Findings & Charts` in `reports/summary.md`. | `reports/figures/*.png` & `notebooks/01_eda.ipynb` |