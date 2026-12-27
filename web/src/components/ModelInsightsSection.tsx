"use client";

import { useState } from "react";
import modelMeta from "@/data/model_meta.json";
import { BarChart3, CheckCircle2, Layers } from "lucide-react";

const FIGURES = [
  {
    file: "01_missing_top20.png",
    title: "Top 20 Missingness Features",
    category: "EDA",
    caption: "Audit of missingness rates across the 122 application_train columns.",
  },
  {
    file: "02_segments_age_edu.png",
    title: "Default Rates by Age & Education",
    category: "EDA",
    caption: "Segment-level default rates across age bands and education tiers.",
  },
  {
    file: "03_ext_source_2_deciles.png",
    title: "EXT_SOURCE_2 Decile Monotonicity",
    category: "EDA",
    caption: "Strong monotonic relationship between external bureau score and default.",
  },
  {
    file: "04_baseline_calibration.png",
    title: "Baseline Logistic Regression Calibration",
    category: "Baselines",
    caption: "5-fold OOF reliability curve for balanced logistic regression baseline.",
  },
  {
    file: "05_lgb_calibration.png",
    title: "LightGBM Platt vs Isotonic Calibration",
    category: "Models",
    caption: "Platt (sigmoid) calibration selected for smooth, well-calibrated PDs.",
  },
  {
    file: "06_profit_lgd_sensitivity.png",
    title: "Expected Profit & LGD Sensitivity",
    category: "Economics",
    caption: "Hypothetical cutoff sweep across LGD 0.40, 0.60, and 0.80 scenarios.",
  },
  {
    file: "07_shap_summary.png",
    title: "Global SHAP Feature Importance",
    category: "Explainability",
    caption: "Top global drivers including EXT_SOURCE_MEAN, CREDIT_TERM, and ratios.",
  },
] as const;

export function ModelInsightsSection() {
  const [selectedFigure, setSelectedFigure] = useState<string>(FIGURES[4].file);
  const activeFigure =
    FIGURES.find((f) => f.file === selectedFigure) ?? FIGURES[0];

  const metrics = modelMeta.verified_holdout_test_20pct;
  const bands = modelMeta.risk_bands_oof_pct;

  return (
    <section className="space-y-6">
      {/* Verified Metrics + LGD Sensitivity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              Verified Held-Out Test (20%)
            </h2>
          </div>
          <p className="mb-4 text-xs text-slate-500">
            One-shot evaluation on locked stratified 20% test split (
            {modelMeta.dataset}). Accuracy is intentionally omitted due to ~8.07%
            default imbalance.
          </p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
            {[
              { label: "ROC-AUC", value: metrics.roc_auc.toFixed(4) },
              { label: "Gini", value: metrics.gini.toFixed(4) },
              { label: "PR-AUC", value: metrics.pr_auc.toFixed(4) },
              { label: "KS Statistic", value: metrics.ks.toFixed(4) },
              { label: "Brier Score", value: metrics.brier.toFixed(4) },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
              >
                <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  {m.label}
                </div>
                <div className="mt-0.5 text-xl font-bold text-slate-900">
                  {m.value}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="mb-2 text-xs font-semibold text-slate-800">
              OOF 3-Band Portfolio Split (LGD 0.60)
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-emerald-100/80 p-2 text-emerald-900">
                <div className="font-bold">{bands.approve}%</div>
                <div className="text-[11px]">Approve</div>
              </div>
              <div className="rounded-lg bg-amber-100/80 p-2 text-amber-900">
                <div className="font-bold">{bands.manual_review}%</div>
                <div className="text-[11px]">Manual Review</div>
              </div>
              <div className="rounded-lg bg-rose-100/80 p-2 text-rose-900">
                <div className="font-bold">{bands.reject}%</div>
                <div className="text-[11px]">Reject</div>
              </div>
            </div>
          </div>
        </div>

        {/* LGD Sensitivity Table & Top SHAP */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <Layers className="h-5 w-5 text-slate-700" />
            <h2 className="text-lg font-semibold text-slate-900">
              LGD Sensitivity &amp; Top Global SHAP Features
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-2 pr-4">Hypothetical LGD</th>
                  <th className="py-2 pr-4">Cutoff PD</th>
                  <th className="py-2 pr-4">OOF Approval Rate</th>
                  <th className="py-2">OOF Bad Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {modelMeta.lgd_sensitivity_oof.map((row) => (
                  <tr key={row.lgd} className="text-slate-800">
                    <td className="py-2.5 pr-4 font-semibold">
                      {row.lgd.toFixed(2)}
                    </td>
                    <td className="py-2.5 pr-4 font-mono">
                      {(row.cutoff_pd * 100).toFixed(1)}%
                    </td>
                    <td className="py-2.5 pr-4">
                      {row.approval_rate_pct.toFixed(2)}%
                    </td>
                    <td className="py-2.5">{row.bad_rate_pct.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Top Global SHAP Drivers (reports/model_meta.json)
            </h3>
            <div className="flex flex-wrap gap-2">
              {modelMeta.top_shap_features.map((feat, idx) => (
                <span
                  key={feat}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-800"
                >
                  <span className="text-[10px] font-sans font-semibold text-slate-400">
                    #{idx + 1}
                  </span>
                  {feat}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Figures Gallery */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-slate-700" />
            <h2 className="text-lg font-semibold text-slate-900">
              Notebook Diagnostic &amp; Calibration Charts
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Source: reports/figures/*.png
          </span>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-2 lg:col-span-4">
            {FIGURES.map((fig) => {
              const active = fig.file === selectedFigure;
              return (
                <button
                  key={fig.file}
                  type="button"
                  onClick={() => setSelectedFigure(fig.file)}
                  className={`rounded-xl border p-3 text-left transition ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{fig.title}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                        active
                          ? "bg-slate-700 text-slate-200"
                          : "bg-slate-200/70 text-slate-600"
                      }`}
                    >
                      {fig.category}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 lg:col-span-8">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                {activeFigure.title}
              </h3>
              <span className="font-mono text-[11px] text-slate-500">
                {activeFigure.file}
              </span>
            </div>
            <p className="mb-3 text-xs text-slate-600">{activeFigure.caption}</p>
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <img
                src={`/figures/${activeFigure.file}`}
                alt={activeFigure.title}
                className="h-auto w-full object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
