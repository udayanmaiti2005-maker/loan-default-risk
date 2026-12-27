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
    { label: "Ranking Score", sub: "ROC-AUC", value: metrics.roc_auc },
    { label: "Risk Separation", sub: "Gini Index", value: metrics.gini },
    { label: "Default Precision", sub: "PR-AUC", value: metrics.pr_auc },
    { label: "Max Class Gap", sub: "KS Statistic", value: metrics.ks },
    {
      label: "Probability Error",
      sub: "Brier Score (lower is better)",
      value: metrics.brier,
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="editorial-card p-5 lg:col-span-5 sm:p-6">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2E6B72]/50 bg-[#2E6B72]/20 text-[#EDE7DC]">
            <CheckCircle2 className="h-4 w-4 text-[#E8913C]" />
          </div>
          <div>
            <h2
              style={{ fontFamily: "var(--font-syne), sans-serif" }}
              className="text-lg font-bold tracking-[-0.02em] text-[#EDE7DC]"
            >
              Model Accuracy Scorecard
            </h2>
            <p className="text-xs text-[#9EA5A8]">
              Tested once on 20% unseen applications
            </p>
          </div>
        </div>
        <p className="mb-4 text-xs leading-relaxed text-[#9EA5A8]">
          Because only ~8.07% of loans default, plain accuracy is misleading. We
          measure ranking power and probability calibration instead.
        </p>

        <div className="grid grid-cols-2 gap-3">
          {plainMetrics.map((m) => (
            <div
              key={m.label}
              className="rounded-xl border bg-[#0A0C0E]/70 p-3.5 transition-colors hover:border-[#EDE7DC]/25"
              style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
            >
              <div className="text-xs font-medium text-[#9EA5A8]">
                {m.label}
              </div>
              <div
                style={{ fontFamily: "var(--font-syne), sans-serif" }}
                className="mt-1 text-2xl font-bold tabular-nums text-[#EDE7DC]"
              >
                <CountUpNumber value={m.value} decimals={4} duration={0.85} />
              </div>
              <div className="text-[11px] text-[#9EA5A8]/70">{m.sub}</div>
            </div>
          ))}
        </div>

        <div
          className="mt-4 rounded-xl border bg-[#0A0C0E]/70 p-3.5"
          style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
        >
          <div className="mb-2.5 text-xs font-medium text-[#9EA5A8]">
            Typical decision split (standard 60% loss scenario)
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs tabular-nums">
            <div className="rounded-lg border border-[#2E6B72]/50 bg-[#2E6B72]/20 p-2.5 text-[#EDE7DC]">
              <div className="text-base font-bold text-[#EDE7DC]">
                <CountUpNumber value={bands.approve} decimals={1} suffix="%" />
              </div>
              <div className="text-[11px] text-[#9EA5A8]">Approved</div>
            </div>
            <div className="rounded-lg border border-[#E8913C]/40 bg-[#E8913C]/15 p-2.5 text-[#E8913C]">
              <div className="text-base font-bold">
                <CountUpNumber
                  value={bands.manual_review}
                  decimals={2}
                  suffix="%"
                />
              </div>
              <div className="text-[11px]">Manual Review</div>
            </div>
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-rose-300">
              <div className="text-base font-bold">
                <CountUpNumber value={bands.reject} decimals={2} suffix="%" />
              </div>
              <div className="text-[11px]">Declined</div>
            </div>
          </div>
        </div>
      </div>

      {/* LGD Sensitivity Table & Top Global Factors */}
      <div className="editorial-card p-5 lg:col-span-7 sm:p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8913C]/40 bg-[#E8913C]/10 text-[#E8913C]">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h2
              style={{ fontFamily: "var(--font-syne), sans-serif" }}
              className="text-lg font-bold tracking-[-0.02em] text-[#EDE7DC]"
            >
              How Loss Assumptions Affect Approvals
            </h2>
            <p className="text-xs text-[#9EA5A8]">
              Stricter loss assumptions lower the approval limit and reduce bad
              loans
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr
                className="border-b text-xs font-medium text-[#9EA5A8]"
                style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
              >
                <th className="py-2.5 pr-4">Expected loss (LGD)</th>
                <th className="py-2.5 pr-4">Max default risk allowed</th>
                <th className="py-2.5 pr-4">Applications approved</th>
                <th className="py-2.5">Default rate among approved</th>
              </tr>
            </thead>
            <tbody
              className="divide-y tabular-nums"
              style={{ borderColor: "rgba(237, 231, 220, 0.08)" }}
            >
              {modelMeta.lgd_sensitivity_oof.map((row) => (
                <tr
                  key={row.lgd}
                  className="text-[#EDE7DC] transition hover:bg-white/[0.02]"
                >
                  <td className="py-3 pr-4 font-bold">
                    {Math.round(row.lgd * 100)}% Loss{" "}
                    <span className="text-xs font-normal text-[#9EA5A8]">
                      ({row.lgd.toFixed(2)})
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-semibold text-[#E8913C]">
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

        <div
          className="mt-6 border-t pt-4"
          style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
        >
          <h3 className="mb-3 text-xs font-medium text-[#9EA5A8]">
            Top factors the model uses most
          </h3>
          <div className="flex flex-wrap gap-2">
            {modelMeta.top_shap_features.map((feat, idx) => (
              <span
                key={feat}
                className="inline-flex items-center gap-1.5 rounded-lg border bg-[#0A0C0E]/70 px-3 py-1.5 text-xs font-medium text-[#EDE7DC] transition-colors hover:border-[#E8913C]/60"
                style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
              >
                <span className="font-mono text-[11px] font-semibold text-[#E8913C]">
                  #{idx + 1}
                </span>
                {TOP_SHAP_PLAIN[feat] ?? feat}
              </span>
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
    <div className="editorial-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2E6B72]/50 bg-[#2E6B72]/20 text-[#E8913C]">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h2
              style={{ fontFamily: "var(--font-syne), sans-serif" }}
              className="text-lg font-bold tracking-[-0.02em] text-[#EDE7DC]"
            >
              Explore Model Charts &amp; Diagnostics
            </h2>
            <p className="text-xs text-[#9EA5A8]">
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
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedFigure(fig.file)}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? "border-[#E8913C] bg-[#E8913C]/10 text-[#EDE7DC]"
                    : "bg-[#0A0C0E]/60 text-[#9EA5A8] hover:bg-white/[0.03] hover:text-[#EDE7DC]"
                }`}
                style={
                  active
                    ? undefined
                    : { borderColor: "rgba(237, 231, 220, 0.13)" }
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{fig.title}</span>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                      active
                        ? "bg-[#E8913C] text-[#0A0C0E]"
                        : "bg-white/[0.06] text-[#9EA5A8]"
                    }`}
                  >
                    {fig.category}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        <div
          className="rounded-xl border bg-[#0A0C0E]/70 p-4 lg:col-span-8"
          style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFigure.file}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <h3
                  style={{ fontFamily: "var(--font-syne), sans-serif" }}
                  className="text-base font-bold text-[#EDE7DC]"
                >
                  {activeFigure.title}
                </h3>
                <span className="rounded-full border border-[#2E6B72]/50 bg-[#2E6B72]/20 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#EDE7DC]">
                  {activeFigure.category}
                </span>
              </div>
              <p className="mb-3 text-xs leading-relaxed text-[#9EA5A8]">
                {activeFigure.caption}
              </p>
              <div
                className="overflow-hidden rounded-xl border bg-white p-2"
                style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
              >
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
