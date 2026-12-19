# AGENTS.md — Credit Risk Default Prediction Rules

## Collaboration & Phase-Gate Discipline
- The user writes the core modeling, EDA, and business logic code themselves so they can explain every decision in interviews.
- Do NOT generate the full project end-to-end or jump ahead to future phases.
- Only make local edits, debug errors, or refactor files inside the **current phase** after the user confirms the previous step passed.
- Explain *why* a fix works (methodology, interview, or business angle) when debugging.
- Keep `models/final_model.joblib` compact (~50–100 MB target); note that `models/*.joblib` is git-ignored so large artifacts are not pushed.

## Non-Negotiable Technical Rules
- **No data access:** Never load files inside `data/` (`*.csv`, `*.parquet`) into context unless the user explicitly pastes a small snippet or error traceback.
- **Leakage prevention:**
  - Use application-time features only; exclude any post-origination or outcome-derived information.
  - Lock a stratified 20% held-out test set on `TARGET` before fitting anything; record the exact split seed/indices and do NOT touch or evaluate on the test set until Phase 4 (Day 8).
  - Fit all imputers, scalers, and encoders strictly inside a scikit-learn `Pipeline` / `ColumnTransformer` on training folds only (5-fold stratified CV on the 80% train split).
- **Metrics & imbalance:**
  - Default rate is ~8.07% (`TARGET = 1`). Never use accuracy as a headline metric.
  - Report ROC-AUC, Gini (2 × AUC − 1), PR-AUC, KS statistic, Brier score, and reliability/calibration curve.
  - Prefer class weights (`class_weight="balanced"` / `scale_pos_weight`) and threshold tuning over SMOTE.

## Honesty & Scope Boundaries
- **Not India data:** Home Credit operates in several countries, not India. State this plainly; conclusions illustrate methodology, not Indian lending policy.
- **No unsupported rupee claims:** Profit/LGD assumptions are hypothetical placeholders. Never claim real-world rupee savings.
- **Separate projects:** Do NOT mix Home Credit data with the user's Banking Analytics Platform dataset (which flags 96 high-risk loans / 14.44% by rules). Treat any link between them as a design extension only.

## Tracked Artifacts Allowed in Context
- `README.md`
- `CONTEXT.md`
- `reports/summary.md`
- `src/*.py`
- `notebooks/*.ipynb` (markdown & cell outputs, not raw CSVs)
- `app/app.py`, `app/requirements.txt`

## Repo Structure
- `data/` — raw Kaggle files (git-ignored, keep out of context)
- `notebooks/` — `01_eda.ipynb`, `02_baseline.ipynb`, `03_features_models.ipynb`, `04_business_shap.ipynb`
- `src/` — `preprocessing.py`, `features.py`, `evaluate.py`
- `models/` — `final_model.joblib` (git-ignored; keep compact)
- `app/` — `app.py`, `requirements.txt`
- `reports/` — `figures/`, `summary.md`

## CONTEXT.md Update Rules (Automatic Edits)
- You may only edit `CONTEXT.md`, `reports/summary.md`, and `reports/notes_draft.md` automatically. Do NOT modify any other file unless explicitly requested.
- In `CONTEXT.md`: update **only** `## Live Status (Antigravity-managed)` fields and append one dated row to `## Change Log`.
- In `reports/summary.md`: append or update **only** the active phase's findings/tables under its existing section heading (Data-Quality Log, EDA charts/findings, baselines, models/calibration, business impact/SHAP, fairness/deployment/banking link). Never overwrite earlier sections, caveats (not-India data, no rupee-savings claims, separate banking dashboard), or previously verified tables.
- In `reports/notes_draft.md`: append concise notes under the active phase heading after confirmed steps. Keep it strictly as a scratchpad—do not copy unverified numbers into `README.md` or `reports/summary.md`.
- Require a verified source (pasted notebook/script output or explicit user confirmation) before writing or changing any metric or marking a step complete. Never guess or fill in placeholder metrics, then stop.