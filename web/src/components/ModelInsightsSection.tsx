"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CountUpNumber } from "@/components/CountUpNumber";
import modelMeta from "@/data/model_meta.json";
import { BarChart3, CheckCircle2, Layers } from "lucide-react";

const FIGURES = [
  {
    file: "05_lgb_calibration.png",
    title: "How Well Do Predicted Risks Match Reality?",
    category: "Calibration",
    caption:
      "Platt calibration aligns predicted default chances with actual observed default rates.",
  },
  {
    file: "06_profit_lgd_sensitivity.png",
    title: "How Loss Assumptions Shift Approval Limits",
    category: "Economics",
    caption:
      "Higher expected loss (40% → 80%) tightens the approval cutoff to protect portfolio quality.",
  },
  {
    file: "07_shap_summary.png",
    title: "Which Factors Matter Most Overall?",
    category: "Drivers",
    caption:
      "External credit scores, repayment span, and loan-to-asset ratio lead global model decisions.",
  },
  {
    file: "03_ext_source_2_deciles.png",
    title: "Default Rate by External Credit Score",
    category: "Data Trends",
    caption:
      "Higher external credit scores (decile 0 → 9) consistently correspond to much lower default rates.",
  },
  {
    file: "02_segments_age_edu.png",
    title: "Default Rate by Age & Education",
    category: "Data Trends",
    caption:
      "Default rates decline steadily with applicant age and higher educational attainment.",
  },
  {
    file: "04_baseline_calibration.png",
    title: "Simple Baseline Model Calibration",
    category: "Baseline",
    caption:
      "5-fold cross-validation reliability check for the balanced logistic regression baseline.",
  },
  {
    file: "01_missing_top20.png",
    title: "Top 20 Fields with Missing Information",
    category: "Data Audit",
    caption:
      "Audit of missingness rates across housing and asset columns handled safely inside the pipeline.",
  },
] as const;

const TOP_SHAP_PLAIN: Record<string, string> = {
  EXT_SOURCE_MEAN: "Average External Credit Score",
  CREDIT_TERM: "Loan Repayment Duration",
  EXT_SOURCE_3: "External Credit Score 3",
  CREDIT_GOODS_RATIO: "Loan-to-Asset Price Ratio",
  CODE_GENDER: "Gender (checked in fairness test)",
  ORGANIZATION_TYPE: "Employer Industry",
  OWN_CAR_AGE: "Vehicle Age",
  EXT_SOURCE_1: "External Credit Score 1",
};

export function ScorecardView() {
  const metrics = modelMeta.verified_holdout_test_20pct;
  const bands = modelMeta.risk_bands_oof_pct;

  const plainMetrics = [
    {
      label: "Ranking Score",
      sub: "ROC-AUC",
      value: metrics.roc_auc.toFixed(4),
    },
    {
      label: "Risk Separation",
      sub: "Gini Index",
      value: metrics.gini.toFixed(4),
    },
    {
      label: "Default Precision",
      sub: "PR-AUC",
      value: metrics.pr_auc.toFixed(4),
    },
    {
      label: "Max Class Gap",
      sub: "KS Statistic",
      value: metrics.ks.toFixed(4),
    },
    {
      label: "Probability Error",
      sub: "Brier Score (lower is better)",
      value: metrics.brier.toFixed(4),
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="groww-card p-5 lg:col-span-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e6f7f2] text-[#00b386]">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Model Accuracy Scorecard
            </h2>
            <p className="text-xs text-slate-500">
              Tested once on 20% unseen applications
            </p>
          </div>
        </div>
        <p className="mb-4 text-xs leading-relaxed text-slate-500">
          Because only ~8.07% of loans default, plain accuracy is misleading. We
          measure ranking power and probability calibration instead.
        </p>

        <div className="grid grid-cols-2 gap-3">
          {plainMetrics.map((m) => (
            <motion.div
              key={m.label}
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ type: "spring", stiffness: 320, damping: 20 }}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 hover:border-[#00b386]/50 hover:bg-white"
            >
              <div className="text-xs font-semibold text-slate-700">
                {m.label}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                <CountUpNumber
                  value={Number(m.value)}
                  decimals={4}
                  duration={0.85}
                />
              </div>
              <div className="text-[11px] text-slate-400">{m.sub}</div>
            </motion.div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
          <div className="mb-2 text-xs font-semibold text-slate-800">
            Typical Decision Split (Standard 60% Loss Scenario)
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[#e6f7f2] p-2.5 text-[#007a5a]">
              <div className="text-base font-extrabold">
                <CountUpNumber value={bands.approve} decimals={1} suffix="%" />
              </div>
              <div className="text-[11px] font-medium">Approved</div>
            </div>
            <div className="rounded-lg bg-amber-100/80 p-2.5 text-amber-900">
              <div className="text-base font-extrabold">
                <CountUpNumber
                  value={bands.manual_review}
                  decimals={2}
                  suffix="%"
                />
              </div>
              <div className="text-[11px] font-medium">Manual Review</div>
            </div>
            <div className="rounded-lg bg-rose-100/80 p-2.5 text-rose-900">
              <div className="text-base font-extrabold">
                <CountUpNumber value={bands.reject} decimals={2} suffix="%" />
              </div>
              <div className="text-[11px] font-medium">Declined</div>
            </div>
          </div>
        </div>
      </div>

      {/* LGD Sensitivity Table & Top Global Factors */}
      <div className="groww-card p-5 lg:col-span-7 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              How Loss Assumptions Affect Approvals
            </h2>
            <p className="text-xs text-slate-500">
              Stricter loss assumptions lower the approval limit and reduce bad
              loans
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4">Expected Loss (LGD)</th>
                <th className="py-2.5 pr-4">Max Default Risk Allowed</th>
                <th className="py-2.5 pr-4">Applications Approved</th>
                <th className="py-2.5">Default Rate Among Approved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {modelMeta.lgd_sensitivity_oof.map((row) => (
                <tr
                  key={row.lgd}
                  className="text-slate-800 transition hover:bg-slate-50/80"
                >
                  <td className="py-3 pr-4 font-bold">
                    {Math.round(row.lgd * 100)}% Loss{" "}
                    <span className="text-xs font-normal text-slate-400">
                      ({row.lgd.toFixed(2)})
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-semibold text-[#008f6b]">
                    {(row.cutoff_pd * 100).toFixed(1)}%
                  </td>
                  <td className="py-3 pr-4">
                    {row.approval_rate_pct.toFixed(2)}%
                  </td>
                  <td className="py-3">{row.bad_rate_pct.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Top Factors the Model Uses Most
          </h3>
          <div className="flex flex-wrap gap-2">
            {modelMeta.top_shap_features.map((feat, idx) => (
              <motion.span
                key={feat}
                whileHover={{ scale: 1.04, y: -1 }}
                transition={{ type: "spring", stiffness: 320, damping: 20 }}
                className="inline-flex cursor-default items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-[#00b386]/50 hover:bg-[#e6f7f2]/40"
              >
                <span className="text-[11px] font-bold text-[#00b386]">
                  #{idx + 1}
                </span>
                {TOP_SHAP_PLAIN[feat] ?? feat}
              </motion.span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChartsView() {
  const [selectedFigure, setSelectedFigure] = useState<string>(FIGURES[0].file);
  const activeFigure =
    FIGURES.find((f) => f.file === selectedFigure) ?? FIGURES[0];

  return (
    <div className="groww-card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e6f7f2] text-[#00b386]">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Explore Model Charts &amp; Diagnostics
            </h2>
            <p className="text-xs text-slate-500">
              Select any diagnostic chart below to inspect how the model behaves
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-2 lg:col-span-4">
          {FIGURES.map((fig) => {
            const active = fig.file === selectedFigure;
            return (
              <motion.button
                key={fig.file}
                type="button"
                whileHover={{ scale: 1.02, x: 2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 340, damping: 22 }}
                onClick={() => setSelectedFigure(fig.file)}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? "border-[#00b386] bg-[#e6f7f2] text-slate-900 shadow-2xs"
                    : "border-slate-200 bg-slate-50/60 text-slate-800 hover:border-slate-300 hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{fig.title}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      active
                        ? "bg-[#00b386] text-white"
                        : "bg-slate-200/80 text-slate-600"
                    }`}
                  >
                    {fig.category}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFigure.file}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  {activeFigure.title}
                </h3>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-500 shadow-2xs">
                  {activeFigure.category}
                </span>
              </div>
              <p className="mb-3 text-xs leading-relaxed text-slate-600">
                {activeFigure.caption}
              </p>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2">
                <img
                  src={`/figures/${activeFigure.file}`}
                  alt={activeFigure.title}
                  className="h-auto w-full object-contain"
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export function ModelInsightsSection() {
  return (
    <section className="space-y-6">
      <ScorecardView />
      <ChartsView />
    </section>
  );
}
