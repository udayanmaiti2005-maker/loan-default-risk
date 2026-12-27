# Credit Risk & Loan Default Prediction Workbench

[![Live Workbench](https://img.shields.io/badge/Live%20App-Vercel-black?style=for-the-badge&logo=vercel)](https://loan-default-risk-xi.vercel.app/) [![Scoring API](https://img.shields.io/badge/Scoring%20API-Railway-0B0D0E?style=for-the-badge&logo=railway)](https://loan-default-risk-production.up.railway.app/docs) [![Model](https://img.shields.io/badge/Model-LightGBM%20%2B%20Platt%20Calibration-blue?style=for-the-badge)](#6-modeling-calibration--evaluation-math) [![Test ROC-AUC](https://img.shields.io/badge/Test%20ROC--AUC-0.7697-success?style=for-the-badge)](#7-results--verified-scorecard)

An end-to-end, leakage-free **Probability of Default (PD)** credit-risk system built on the **Home Credit Default Risk** dataset (`307,511` loan applications, `122` features, `8.07%` default rate). This project takes a raw lending dataset all the way from exploratory data analysis and domain-driven feature engineering to probability calibration, expected-profit decisioning, SHAP explainability, and a live full-stack underwriting web application.

> **Live Demo:** **<https://loan-default-risk-xi.vercel.app/>**  
> **Interactive API Docs:** **<https://loan-default-risk-production.up.railway.app/docs>**

---

## Important Scope & Honesty Disclaimers

Before reading the results, please note four non-negotiable boundaries of this project:

1. **Not Indian Lending Data:** The dataset comes from Home Credit Group's international consumer lending portfolio, **not** Indian banks or NBFCs. All findings demonstrate credit-risk methodology rather than Indian underwriting policy.
2. **Hypothetical Economics (`LGD` & Margin):** Loss Given Default (`LGD` scenarios of `0.40`, `0.60`, and `0.80`) and net interest margin assumptions are illustrative placeholders used to demonstrate how PD converts into profit-maximizing approval cut-offs.
3. **No Real-World Rupee Savings Claimed:** Because the dataset and cost assumptions are illustrative, no real-world rupee or currency savings are claimed.

---

## Table of Contents

 1. [What Is This Project? (Plain-English Guide)](#1-what-is-this-project-plain-english-guide)
 2. [Business Problem & Decision Framework](#2-business-problem--decision-framework)
 3. [Dataset Overview & Data-Quality Audit](#3-dataset-overview--data-quality-audit)
 4. [Anti-Leakage Strategy & Data Splitting](#4-anti-leakage-strategy--data-splitting)
 5. [Preprocessing & Feature Engineering](#5-preprocessing--feature-engineering)
 6. [Modeling, Calibration & Evaluation Math](#6-modeling-calibration--evaluation-math)
 7. [Results & Verified Scorecard](#7-results--verified-scorecard)
 8. [Expected-Profit Decisioning & Risk Bands](#8-expected-profit-decisioning--risk-bands)
 9. [Explainability (SHAP) & Fairness Check](#9-explainability-shap--fairness-check)
10. [System Architecture & Deployment](#10-system-architecture--deployment)
11. [Repository Structure & How to Run Locally](#11-repository-structure--how-to-run-locally)
12. [Limitations & Production Next Steps](#12-limitations--production-next-steps)

---

## 1. What Is This Project? (Plain-English Guide)

When someone applies for a loan, the lender faces a simple but expensive question: **Will this person pay the loan back on time?**

* If the lender **approves** someone who later fails to pay (**default**), the lender loses money.
* If the lender **rejects** someone who would have paid on time, the lender loses potential interest income.

Instead of relying on a blunt yes/no rule, this project trains a machine learning model to output a **Probability of Default (PD)**—for example, `0.06` (`6%` chance of repayment difficulty) or `0.28` (`28%` chance). That calibrated probability is then fed into a simple economic rule to assign the application to one of three actions:

* **Approve** — Low default risk; expected profit is positive.
* **Manual Review** — Borderline risk; a human credit officer should inspect documents.
* **Reject** — High default risk; expected loss outweighs expected interest margin.

---

## 2. Business Problem & Decision Framework

* **Target Variable (`TARGET`):**
  * `0`: Client repaid without severe payment difficulties.
  * `1`: Client experienced repayment difficulties / default (`8.07%` of all applications).
* **Application-Time Constraint:** Only information known *at the moment the application is submitted* is allowed as model input. Any post-application outcome (like late-payment history on the current loan) would cause **data leakage** and make the model useless in the real world.
* **Why Accuracy Is a Trap Here:** Because `91.93%` of applicants repay on time, a useless model that blindly predicts *"no default"* for everyone achieves **91.93% accuracy** while catching **0% of actual defaults**. Therefore, this project focuses on ranking quality (`ROC-AUC`, `Gini`, `PR-AUC`, `KS`) and probability accuracy (`Brier Score`).

---

## 3. Dataset Overview & Data-Quality Audit

* **Source:** Home Credit Default Risk (Kaggle) — `application_train.csv`
* **Size:** `307,511` rows × `122` columns (`0` duplicate `SK_ID_CURR` IDs)
* **Target Base Rate:** `0.080729` (~`8.07%` defaults)
* **Data Dictionary:** `196` unique variable descriptions (`HomeCredit_columns_description.csv`)

### Key Data Quirks Discovered During EDA

| Column / Pattern | Issue Discovered | Cleaning Rule Applied |
| :--- | :--- | :--- |
| `DAYS_EMPLOYED` | Contains a sentinel placeholder value of `365243` for pensioners/unemployed applicants (`55,374` rows / `18.01%`) | Replaced `365243` with `NaN` and added a binary `DAYS_EMPLOYED_ANOM` indicator flag |
| `DAYS_BIRTH` | Stored as negative days before the application date (`20.5`–`69.07` years) | Converted to positive `AGE_YEARS = -DAYS_BIRTH / 365.25` |
| `DAYS_EMPLOYED` | Stored as negative days before the application date | Converted to positive `EMPLOYED_YEARS = -DAYS_EMPLOYED / 365.25` |
| `CODE_GENDER` | Contains rare `XNA` category (`4` rows) | Handled gracefully via categorical encoding; also audited in fairness ablation |
| `EXT_SOURCE_1/2/3` | External credit bureau scores with notable missingness | Retained `NaN` (informative in tree models) and imputed inside `Pipeline` for linear models |
| Building-related fields | `67` columns with `>0%` missingness (up to `69.87%`) | Missingness patterns treated systematically via imputation inside training folds |

---

## 4. Anti-Leakage Strategy & Data Splitting

The single most common mistake in tabular machine learning is fitting imputers, scalers, or encoders on the full dataset *before* splitting into train and test sets. To prevent this:

1. **Locked 80/20 Stratified Holdout:** Before any feature fitting or model training, `application_train.csv` was split once using `stratify=TARGET` and saved to `data/splits/split_80_20_seed42.json`:
   * **Training Pool (80%):** `246,008` rows (`~8.07%` default rate) — used for 5-fold stratified cross-validation.
   * **Held-Out Test Set (20%):** `61,503` rows (`~8.07%` default rate) — locked and untouched until the single one-shot final evaluation.
   * **Train/Test Overlap:** `0` rows.
2. **Pipeline Isolation:** Every imputer, scaler, and encoder runs **inside** scikit-learn `Pipeline` / `ColumnTransformer` objects so statistics are learned strictly from each training fold.

```text
Raw Data (307,511 rows)
        │
        ▼
[ Stratified 80/20 Split — Locked Seed 42 ]
   ├── 80% Train Pool (246,008 rows) ──► 5-Fold Stratified CV
   │       ├── Fit Cleaner & Feature Engineer (per fold)
   │       ├── Train Dummy / LogReg / LightGBM
   │       └── Fit Platt Probability Calibration (OOF)
   └── 20% Test Set (61,503 rows) ──────► Untouched until final one-shot eval
```

---

## 5. Preprocessing & Feature Engineering

Raw dollar amounts alone rarely tell the full credit story—a `$500,000` loan means something very different for someone earning `$40,000/yr` versus `$400,000/yr`. I engineered domain-specific ratios (`src/features.py`) that mirror real-world underwriting:

| Engineered Feature | Formula | Business Intuition |
| :--- | :--- | :--- |
| `CREDIT_INCOME_RATIO` | $\frac{\text{AMT\_CREDIT}}{\text{AMT\_INCOME\_TOTAL}}$ | Total loan size relative to annual income (leverage proxy) |
| `ANNUITY_INCOME_RATIO` | $\frac{\text{AMT\_ANNUITY}}{\text{AMT\_INCOME\_TOTAL}}$ | Annual debt-service burden relative to income |
| `CREDIT_TERM` | $\frac{\text{AMT\_ANNUITY}}{\text{AMT\_CREDIT}}$ | Implied repayment pace / inverse loan term |
| `CREDIT_GOODS_RATIO` | $\frac{\text{AMT\_CREDIT}}{\text{AMT\_GOODS\_PRICE}}$ | Whether the client is borrowing more than the financed asset's value |
| `AGE_YEARS` | $\frac{-\text{DAYS\_BIRTH}}{365.25}$ | Applicant age in readable years |
| `EMPLOYED_YEARS` | $\frac{-\text{DAYS\_EMPLOYED}}{365.25}$ | Employment tenure in years (after fixing `365243` sentinel) |
| `EMPLOYED_TO_AGE_RATIO` | $\frac{\text{EMPLOYED\_YEARS}}{\text{AGE\_YEARS}}$ | Career stability relative to age |
| `EXT_SOURCE_MEAN / MIN / PROD / NA_COUNT` | Aggregates of `EXT_SOURCE_1/2/3` | Combined external credit score signal (mean, worst-case, interaction, and missingness count) |

### Preprocessing Rules

* **Linear Benchmark (Logistic Regression):** Median imputation + missingness flags + feature scaling + one-hot encoding for categoricals (`src/preprocessing.py`), trained with `class_weight="balanced"`.
* **Performance Model (LightGBM):** Native categorical handling and missing-value split routing, trained with `scale_pos_weight` to handle the `8.07%` default imbalance.

---

## 6. Modeling, Calibration & Evaluation Math

### 6.1 Models Compared

1. **Dummy Classifier (Prior Baseline):** Always predicts the training base default rate ($\approx 0.0807$). Establishes the floor for all metrics.
2. **Logistic Regression (Interpretable Scorecard Benchmark):** Models the log-odds of default as a linear combination of features:

   $$
   \text{logit}(p) = \ln\left(\frac{p}{1-p}\right) = \beta_0 + \sum_{j=1}^{k} \beta_j x_j, \quad p = \sigma(z) = \frac{1}{1 + e^{-z}}
   $$

3. **LightGBM (Gradient Boosted Decision Trees):** Builds an ensemble of decision trees sequentially, where each tree minimizes the residual log-loss error of the previous ensemble.

### 6.2 Evaluation Metrics

Because the target is imbalanced, I evaluate models on five complementary metrics:

* **ROC-AUC:** Probability that a randomly chosen defaulter receives a higher risk score than a randomly chosen non-defaulter (`0.5` = random, `1.0` = perfect).
* **Gini Coefficient:** Standard banking summary of ranking power derived directly from ROC-AUC:

  $$
  \text{Gini} = 2 \times \text{ROC-AUC} - 1
  $$

* **PR-AUC (Average Precision):** Area under the Precision–Recall curve, far more sensitive to false positives under an `8%` default rate.
* **KS Statistic (Kolmogorov–Smirnov):** Maximum vertical separation between the cumulative distribution functions (CDFs) of defaulters ($F_1$) and non-defaulters ($F_0$):

  $$
  \text{KS} = \max_{t} \left| F_1(t) - F_0(t) \right|
  $$

* **Brier Score:** Mean squared error between predicted probabilities $\hat{p}_i$ and actual binary outcomes $y_i \in \{0, 1\}$ (lower is better):

  $$
  \text{Brier} = \frac{1}{N} \sum_{i=1}^{N} (\hat{p}_i - y_i)^2
  $$

### 6.3 Why Probability Calibration Was Essential

Training LightGBM with `scale_pos_weight` improves ranking, but it **artificially inflates predicted probabilities** (pushing raw Brier Score up to `0.1795`, worse than predicting the constant base rate `0.0742`).

To make the model's output a **true Probability of Default (PD)** suitable for expected-profit math, I applied **Platt Scaling (Sigmoid Calibration)**, fitting a logistic curve over the model's raw scores $s$:

$$
\hat{p}_{\text{cal}} = \frac{1}{1 + \exp(A \cdot s + B)}
$$

Platt scaling preserved nearly identical ranking power while dropping the out-of-fold Brier Score from `0.1795` down to **`0.0677`** (and **`0.0669`** on the held-out test set), producing smooth, well-calibrated probabilities across the full range.

---

## 7. Results & Verified Scorecard

### 7.1 5-Fold Stratified Cross-Validation (80% Training Pool)

| Model | ROC-AUC | Gini | PR-AUC | KS | Brier | Notes |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Dummy (Prior Baseline) | `0.5000` | `0.0000` | `0.0807` | `0.0000` | `0.0742` | Imbalance reference floor |
| Logistic Regression (balanced) | `0.7454` | `0.4908` | `0.2180` | `0.3656` | `0.2036` | Linear scorecard benchmark |
| LightGBM Raw (`scale_pos_weight`) | `0.7636` | `0.5271` | `0.2473` | `0.3943` | `0.1795` | Strong ranking, over-predicted PD |
| **LightGBM + Platt/Sigmoid** | **`0.7623`** | **`0.5246`** | **`0.2475`** | **`0.3932`** | **`0.0677`** | **Selected for smooth calibration** |
| LightGBM + Isotonic | `0.7620` | `0.5240` | `0.2472` | `0.3921` | `0.0676` | Nearly tied, more step-like |

### 7.2 One-Shot Held-Out Test Evaluation (20% Locked Split)

Evaluated **exactly once** on the untouched `61,503`-row test set:

| Metric | Verified Held-Out Test Score |
| :--- | :---: |
| **ROC-AUC** | **`0.7697`** |
| **Gini** | **`0.5394`** |
| **PR-AUC** | **`0.2633`** |
| **KS Statistic** | **`0.3995`** |
| **Brier Score** | **`0.0669`** |

*(With `application_train.csv` alone, well-built public benchmarks typically land in the mid-`0.7`s ROC-AUC. Adding secondary tables such as `bureau.csv` and `previous_application.csv` is documented as a future stretch improvement.)*

---

## 8. Expected-Profit Decisioning & Risk Bands

A predicted PD is only useful once it drives a lending decision. For an individual loan application with calibrated probability of default $\text{PD}$, hypothetical interest margin $m$, and hypothetical Loss Given Default $\text{LGD}$, the expected profit per unit lent is:

$$
\mathbb{E}[\text{Profit}] = (1 - \text{PD}) \cdot m - \text{PD} \cdot \text{LGD}
$$

Setting $\mathbb{E}[\text{Profit}] = 0$ defines the break-even PD cut-off $c^*$. Because `LGD` depends on collateral recovery and economic conditions, I evaluate sensitivity across **three hypothetical LGD scenarios** (out-of-fold estimates):

| Hypothetical LGD Scenario | Approve Cut-Off (`PD <= cutoff`) | Approval Rate (%) | Bad Rate Among Approved (%) |
| :---: | :---: | :---: | :---: |
| **0.40** (Optimistic recovery) | `0.230` (`23.0%`) | `93.92%` | `6.52%` |
| **0.60** (Base illustration) | `0.165` (`16.5%`) | `87.90%` | `5.64%` |
| **0.80** (Conservative / harsh) | `0.130` (`13.0%`) | `82.22%` | `5.00%` |

### Three-Band Policy Mapping (Live App & OOF Split)

* **Approve:** $\text{PD} \le c^*$ (`87.90%` OOF at `LGD = 0.60`)
* **Manual Review:** $c^* < \text{PD} \le \min(c^* + 0.08,\ 0.95)$ (`6.94%` OOF at `LGD = 0.60`)
* **Reject:** $\text{PD} > \min(c^* + 0.08,\ 0.95)$ (`5.16%` OOF at `LGD = 0.60`)

---

## 9. Explainability (SHAP) & Fairness Check

* **Local & Global Explanations (`SHAP`):** For every loan scored in the live API, LightGBM computes exact TreeSHAP feature contributions (`pred_contrib=True`) and returns the **top 5 positive/negative drivers** pushing that specific applicant's risk score up or down (such as `EXT_SOURCE_MEAN`, `CREDIT_TERM`, `EXT_SOURCE_3`, `CREDIT_GOODS_RATIO`, `CODE_GENDER`, `ORGANIZATION_TYPE`, `OWN_CAR_AGE`, and `EXT_SOURCE_1`).
* **Fairness / Sensitive Attribute Ablation (`CODE_GENDER`):** Because attributes such as gender and age are sensitive in regulated lending, I trained a comparison model **without** `CODE_GENDER` and confirmed negligible ranking difference (`0.7644` vs `0.7634` ROC-AUC). Note that a minimal AUC drop alone does not replace formal subgroup parity and calibration-by-group audits.

---

## 10. System Architecture & Deployment

```text
[ User Browser ]
       │
       ▼
[ Next.js 15 Frontend (web/) — Deployed on Vercel ]
  • https://loan-default-risk-xi.vercel.app/
  • Env Var: NEXT_PUBLIC_SCORING_API_URL
       │  POST /score (JSON payload + LGD scenario)
       ▼
[ FastAPI Backend (api/main.py) — Dockerized on Railway ]
  • https://loan-default-risk-production.up.railway.app
  • Env Var: CORS_ORIGINS
  • Loads models/final_model.joblib (~4.59 MB)
    (Cleaner + Feature Engineer + Calibrated LightGBM + SHAP Model)
       │
       ▼
  Returns: { calibrated_pd, risk_band, cutoff_pd, top_drivers, caveats }
```

* **Compact Inference Artifact:** `models/final_model.joblib` (~`4.59 MB`) bundles the fitted cleaner, feature engineer, feature column list, Platt-calibrated LightGBM model, and TreeSHAP contributor.
* **Verified Metadata:** `reports/model_meta.json` and `web/src/data/model_meta.json` keep the UI's displayed metrics, LGD cut-offs, and disclaimers synchronized.

---

## 11. Repository Structure & How to Run Locally

```text
loan-default-risk/
├── api/
│   ├── main.py                  # FastAPI scoring microservice (/health, /score)
│   └── requirements.txt         # Backend Python dependencies for Railway/Docker
├── data/                        # Raw Kaggle CSVs and locked split indices (git-ignored)
├── models/
│   └── final_model.joblib       # Compact inference artifact (~4.59 MB, git-ignored)
├── notebooks/
│   ├── 01_eda.ipynb             # Data audit, missingness & segment analysis
│   ├── 02_baseline.ipynb        # Locked 80/20 split, Dummy & Logistic Regression
│   ├── 03_features_models.ipynb # Feature engineering, LightGBM & Platt calibration
│   └── 04_business_shap.ipynb   # Profit/LGD sweep, SHAP, fairness & one-shot test eval
├── references/                  # Reference credit-risk and loan-default papers (PDFs)
├── reports/
│   ├── figures/                 # EDA, calibration, profit & SHAP charts (01–07)
│   ├── model_meta.json          # Verified test metrics, cut-offs & caveats
│   └── summary.md               # Project summary & governance log
├── src/
│   ├── __init__.py
│   ├── evaluate.py              # Evaluation helpers
│   ├── export_artifact.py       # Compact joblib artifact export script
│   ├── features.py              # HomeCreditFeatureEngineer (ratios & EXT_SOURCE aggregates)
│   └── preprocessing.py         # HomeCreditDomainCleaner & ColumnTransformer builder
├── web/                         # Next.js 15 underwriting workbench (Vercel)
├── AGENTS.md                    # Collaboration, anti-leakage & honesty rules
├── CONTEXT.md                   # Live project state & change log
├── Dockerfile                   # Container image for Railway FastAPI deployment
├── LICENSE
├── NOTES_DRAFT.md               # Phase-by-phase methodology & interview notes
└── README.md
```

### Run the FastAPI Backend Locally

```bash
python -m pip install -r api/requirements.txt
python -m uvicorn api.main:app --reload --host 127.0.0.1 --port 8000
```

* Health check: `http://127.0.0.1:8000/health`
* Swagger docs: `http://127.0.0.1:8000/docs`

### Run the Next.js Frontend Locally

```bash
cd web
npm install
# Create .env.local with:
# NEXT_PUBLIC_SCORING_API_URL=http://127.0.0.1:8000
npm run dev
```

* Open: `http://localhost:3000`

### Required Production Environment Variables

* **Vercel (`web/`):** `NEXT_PUBLIC_SCORING_API_URL=https://loan-default-risk-production.up.railway.app`
* **Railway (`api/`):** `CORS_ORIGINS=https://loan-default-risk-xi.vercel.app` (optionally append `,http://localhost:3000` for local testing)

---

## 12. Limitations & Production Next Steps

Real-world credit-risk deployment requires continuous governance beyond a single offline model:

* **Data Drift & Population Shift:** Applicant income, macroeconomic conditions, and credit scores shift over time; production systems require PSI/CSI monitoring.
* **Periodic Recalibration:** Even if ranking (`ROC-AUC`) remains stable, default base rates move across credit cycles, requiring periodic Platt/intercept recalibration.
* **Human-in-the-Loop Review:** High-stakes borderline rejections must route through human credit officers with clear adverse-action reason codes.
* **Future Data Enrichment:** Joining Home Credit's secondary relational tables (`bureau.csv`, `previous_application.csv`, `installments_payments.csv`) is the natural next step to push ROC-AUC toward `0.78–0.80+`.
