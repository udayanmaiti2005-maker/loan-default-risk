# Credit Risk Default Prediction & Underwriting Workbench

End-to-end, leakage-free probability-of-default (PD) pipeline built on the Home Credit Default Risk dataset (`application_train.csv`, 307,511 applications, ~8.07% default rate), paired with a decoupled **Next.js/React underwriting frontend** and **FastAPI scoring backend**.

## Live Deployment (Option A — Streamlit Replaced)
- **Frontend (Vercel, Root Directory `web/`):** `https://<your-vercel-app>.vercel.app` *(placeholder — replace after Vercel deploy)*
- **Scoring API (Railway via `Dockerfile`):** `https://<your-railway-app>.up.railway.app` *(placeholder — replace after Railway deploy)*
- **Offline Demo Mode:** If `NEXT_PUBLIC_SCORING_API_URL` is unset in `web/`, the UI runs an explicitly labeled **Offline Demo Fallback** heuristic so the 3-band underwriting flow (`Approve` / `Manual Review` / `Reject`) and LGD sensitivity can still be explored.

> **Important Scope & Honesty Caveats**
> - **Not Indian lending data:** Home Credit operates in several countries, **not India**. Results illustrate credit-risk methodology, not Indian lending policy.
> - **Hypothetical LGD & margin:** LGD scenarios (`0.40` / `0.60` / `0.80`) and margin assumptions are placeholders for methodology illustration. **No real-world rupee savings are claimed.**
> - **Deferred Banking Analytics Platform link:** Integration with the separate Banking Analytics Platform (which flags 96 high-risk loans / 14.44% by rules) is a deferred design extension only; datasets are never mixed.

---

## Verified Model Performance (CV vs. Held-Out 20% Test)

All preprocessing, missingness handling (`DAYS_EMPLOYED == 365243`), feature engineering, and calibration were fit strictly inside training folds on the 80% training split, with the 20% stratified test split evaluated **once** on Day 8 lock. Accuracy is omitted as a headline metric due to ~8.07% class imbalance.

| Split / Model | ROC-AUC | Gini | PR-AUC | KS | Brier |
| :--- | :---: | :---: | :---: | :---: | :---: |
| 5-Fold OOF — Dummy (prior) | 0.5000 | -0.0000 | 0.0807 | 0.0000 | 0.0742 |
| 5-Fold OOF — Balanced Logistic Regression | 0.7454 | 0.4908 | 0.2180 | 0.3656 | 0.2036 |
| 5-Fold OOF — LightGBM (raw) | 0.7636 | — | — | — | — |
| 5-Fold OOF — LightGBM + Platt (Sigmoid) | 0.7623 | — | — | — | 0.0677 |
| **Held-Out Test (20%) — Final Pipeline** | **0.7697** | **0.5394** | **0.2633** | **0.3995** | **0.0669** |

### `CODE_GENDER` Fairness Ablation (5-Fold OOF)
- **With `CODE_GENDER`:** ROC-AUC `0.7644`
- **Without `CODE_GENDER`:** ROC-AUC `0.7634` (0.0010 delta — demonstrates minimal ranking reliance on gender)

### LGD Sensitivity & 3-Way Decision Bands (OOF, Placeholder Assumptions)
- **LGD `0.40`:** Cutoff PD `0.230` (Approval `93.92%`, Bad Rate `6.52%`)
- **LGD `0.60`:** Cutoff PD `0.165` (Approval `87.90%`, Bad Rate `5.64%`; 3-band split: `87.90%` Approve / `6.94%` Manual Review / `5.16%` Reject)
- **LGD `0.80`:** Cutoff PD `0.130` (Approval `82.22%`, Bad Rate `5.00%`)

---

## Governance: Monitoring, Recalibration & Human Review
- **Drift Monitoring:** Track Population Stability Index (PSI) on `EXT_SOURCE_*`, `CREDIT_TERM`, and `CREDIT_GOODS_RATIO`, plus predicted PD score distribution shifts.
- **Recalibration:** Re-fit Platt (sigmoid) calibration if portfolio default base rates shift away from ~8.07% so Brier score and LGD cutoffs remain aligned.
- **Human-in-the-Loop Review:** Applications in the `Manual Review` band (`6.94%` OOF, +8 pp above the LGD cutoff) are routed to underwriters with local SHAP reason codes rather than auto-declined.

---

## Repository Structure
- `web/` — Vercel-ready Next.js/React underwriting workbench (`web/src/data/model_meta.json`, `web/public/figures/*.png`)
- `api/main.py` — FastAPI `/health` and `/score` service with `CORS_ORIGINS` env configuration
- `src/` — `preprocessing.py`, `features.py`, `evaluate.py`
- `notebooks/` — `01_eda.ipynb` through `04_business_shap.ipynb`
- `models/final_model.joblib` — Compact serialized pipeline + calibrated model + SHAP explainer
- `reports/` — `summary.md`, `model_meta.json`, and `figures/`
