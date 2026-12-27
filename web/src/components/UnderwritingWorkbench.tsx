"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CountUpNumber } from "@/components/CountUpNumber";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Info,
  Loader2,
  RotateCcw,
  Server,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react";
import {
  ApplicationInput,
  DEFAULT_INPUT,
  EDUCATION_OPTIONS,
  INCOME_TYPE_OPTIONS,
  LGD_OPTIONS,
  LgdOption,
  PRESET_APPLICATIONS,
  RiskBand,
  ScoreResponse,
  computeOfflineDemoScore,
  getConfiguredApiUrl,
  scoreApplication,
} from "@/lib/scoring";

const DRIVER_PLAIN_LABELS: Record<string, { label: string; hint: string }> = {
  EXT_SOURCE_MEAN: {
    label: "Average External Credit Score",
    hint: "Combined score across credit bureaus",
  },
  EXT_SOURCE_1: {
    label: "External Credit Score 1",
    hint: "First external bureau rating",
  },
  EXT_SOURCE_2: {
    label: "External Credit Score 2",
    hint: "Primary external bureau rating",
  },
  EXT_SOURCE_3: {
    label: "External Credit Score 3",
    hint: "Third external bureau rating",
  },
  CREDIT_TERM: {
    label: "Loan Repayment Duration",
    hint: "Requested loan divided by annual payment",
  },
  CREDIT_GOODS_RATIO: {
    label: "Loan-to-Asset Price Ratio",
    hint: "How much is borrowed vs. item price",
  },
  ANNUITY_INCOME_RATIO: {
    label: "Repayment-to-Income Burden",
    hint: "Share of annual income going to repayment",
  },
  AGE_YEARS: {
    label: "Applicant Age",
    hint: "Older applicants historically default less",
  },
  EMPLOYED_YEARS: {
    label: "Employment Stability",
    hint: "Years in current job",
  },
  NAME_EDUCATION_TYPE: {
    label: "Highest Education Level",
    hint: "Education tier at application",
  },
  NAME_INCOME_TYPE: {
    label: "Primary Income Source",
    hint: "Employment / income category",
  },
  CODE_GENDER: {
    label: "Applicant Gender",
    hint: "Excluded in fairness check",
  },
  ORGANIZATION_TYPE: {
    label: "Employer Industry",
    hint: "Sector of employment",
  },
  OWN_CAR_AGE: {
    label: "Vehicle Age",
    hint: "Age of owned car, if any",
  },
};

const PRESET_PLAIN_NAMES: Record<string, { title: string; subtitle: string }> = {
  "Prime Applicant": {
    title: "Strong Profile",
    subtitle: "High credit scores, steady job, low loan-to-price ratio",
  },
  "Borderline Review": {
    title: "Borderline Profile",
    subtitle: "Moderate credit scores, higher loan amount",
  },
  "High-Risk Decline": {
    title: "High-Risk Profile",
    subtitle: "Low credit scores, high debt burden, short tenure",
  },
};

const LGD_PLAIN_LABELS: Record<number, { title: string; desc: string }> = {
  0.4: { title: "40% Loss", desc: "Optimistic recovery" },
  0.6: { title: "60% Loss", desc: "Standard assumption" },
  0.8: { title: "80% Loss", desc: "Conservative buffer" },
};

function getPlainDriver(feature: string): { label: string; hint: string } {
  return (
    DRIVER_PLAIN_LABELS[feature] ?? {
      label: feature.replaceAll("_", " "),
      hint: "Application-time model factor",
    }
  );
}

function FieldLabel({
  label,
  info,
  align = "center",
}: {
  label: string;
  info: string;
  align?: "left" | "center" | "right";
}) {
  const posClass =
    align === "left"
      ? "left-0"
      : align === "right"
        ? "right-0"
        : "left-1/2 -translate-x-1/2";

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9EA5A8]">
      <span>{label}</span>
      <span className="group relative inline-flex items-center">
        <button
          type="button"
          onClick={(e) => e.preventDefault()}
          aria-label={`About ${label}`}
          className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[rgba(237,231,220,0.2)] text-[#9EA5A8] transition-colors hover:border-[#E8913C] hover:text-[#E8913C] focus:border-[#E8913C] focus:text-[#E8913C] focus:outline-none"
        >
          <Info className="h-2.5 w-2.5" strokeWidth={2} />
        </button>
        <span
          role="tooltip"
          className={`pointer-events-none absolute bottom-full z-30 mb-2 w-60 rounded-lg border border-[rgba(237,231,220,0.18)] bg-[#101317] p-2.5 text-[11px] font-normal leading-relaxed text-[#EDE7DC] opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 ${posClass}`}
        >
          {info}
        </span>
      </span>
    </span>
  );
}

function bandStyles(band: RiskBand) {
  switch (band) {
    case "Approve":
      return {
        badge: "bg-[#2E6B72]/25 text-[#EDE7DC] border-[#2E6B72]",
        bar: "bg-[#2E6B72]",
        icon: CheckCircle2,
        headline: "Low Default Risk — Recommended to Approve",
        summary:
          "The estimated chance of default is safely below the approval limit for your selected loss assumption.",
      };
    case "Manual Review":
      return {
        badge: "bg-[#E8913C]/20 text-[#E8913C] border-[#E8913C]/50",
        bar: "bg-[#E8913C]",
        icon: HelpCircle,
        headline: "Moderate Risk — Send for Human Review",
        summary:
          "This application sits in the +8% review buffer above the auto-approval limit and should be checked by an underwriter.",
      };
    case "Reject":
      return {
        badge: "bg-rose-500/15 text-rose-300 border-rose-500/40",
        bar: "bg-rose-500",
        icon: XCircle,
        headline: "High Default Risk — Recommended to Decline",
        summary:
          "The estimated chance of default exceeds both the approval limit and the manual-review buffer.",
      };
  }
}

export function UnderwritingWorkbench() {
  const [form, setForm] = useState<ApplicationInput>(DEFAULT_INPUT);
  const [ext1Enabled, setExt1Enabled] = useState<boolean>(
    DEFAULT_INPUT.EXT_SOURCE_1 !== null
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [result, setResult] = useState<ScoreResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const configuredApiUrl = useMemo(() => getConfiguredApiUrl(), []);

  useEffect(() => {
    let active = true;
    async function runInitial() {
      if (!configuredApiUrl) {
        if (active) setResult(computeOfflineDemoScore(DEFAULT_INPUT));
        return;
      }
      setLoading(true);
      try {
        const res = await scoreApplication(DEFAULT_INPUT);
        if (active) {
          setResult(res);
          setApiError(null);
        }
      } catch (err) {
        if (active) {
          setApiError(
            err instanceof Error ? err.message : "Failed to reach scoring API."
          );
          setResult(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void runInitial();
    return () => {
      active = false;
    };
  }, [configuredApiUrl]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setApiError(null);

    const payload: ApplicationInput = {
      ...form,
      EXT_SOURCE_1: ext1Enabled ? form.EXT_SOURCE_1 ?? 0.5 : null,
    };

    try {
      const res = await scoreApplication(payload);
      setResult(res);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Failed to reach scoring API."
      );
    } finally {
      setLoading(false);
    }
  }

  function applyPreset(name: string, values: Omit<ApplicationInput, "lgd">) {
    const next: ApplicationInput = {
      ...values,
      lgd: form.lgd,
    };
    setForm(next);
    setActivePreset(name);
    setExt1Enabled(values.EXT_SOURCE_1 !== null);
    setApiError(null);
    if (!configuredApiUrl) {
      setResult(computeOfflineDemoScore(next));
    }
  }

  function handleReset() {
    setForm(DEFAULT_INPUT);
    setActivePreset(null);
    setExt1Enabled(DEFAULT_INPUT.EXT_SOURCE_1 !== null);
    setApiError(null);
    if (!configuredApiUrl) {
      setResult(computeOfflineDemoScore(DEFAULT_INPUT));
    }
  }

  function handleLgdSelect(lgd: LgdOption) {
    const next = { ...form, lgd };
    setForm(next);
    if (!configuredApiUrl) {
      setResult(computeOfflineDemoScore(next));
    }
  }

  function handleOfflinePreviewFallback() {
    const payload: ApplicationInput = {
      ...form,
      EXT_SOURCE_1: ext1Enabled ? form.EXT_SOURCE_1 ?? 0.5 : null,
    };
    setResult({
      ...computeOfflineDemoScore(payload),
      notice:
        "Offline Demo Fallback (manual preview after live API error): Showing deterministic heuristic preview, not live LightGBM + Platt output.",
    });
  }

  const creditGoodsRatio =
    form.AMT_GOODS_PRICE > 0 ? form.AMT_CREDIT / form.AMT_GOODS_PRICE : 0;
  const creditTerm = form.AMT_ANNUITY > 0 ? form.AMT_CREDIT / form.AMT_ANNUITY : 0;
  const annuityIncomeRatio =
    form.AMT_INCOME_TOTAL > 0 ? form.AMT_ANNUITY / form.AMT_INCOME_TOTAL : 0;

  const activeLgdMeta =
    LGD_OPTIONS.find((item) => item.value === form.lgd) ?? LGD_OPTIONS[1];

  const maxAbsDriver =
    result && result.top_drivers.length > 0
      ? Math.max(...result.top_drivers.map((d) => Math.abs(d.contribution)), 0.01)
      : 1;

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-[rgba(237,231,220,0.13)] bg-[#0A0C0E] px-3.5 py-2.5 text-sm font-medium text-[#EDE7DC] transition focus:border-[#E8913C] focus:outline-none";

  return (
    <section
      id="calculator"
      className="animate-fade-slide-up grid gap-6 lg:grid-cols-12"
    >
      {/* Left: Plain-English Underwriting Form */}
      <div className="editorial-card p-5 lg:col-span-7 sm:p-6">
        <div
          className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b pb-4"
          style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
        >
          <div>
            <h2
              style={{ fontFamily: "var(--font-syne), sans-serif" }}
              className="text-xl font-bold tracking-[-0.02em] text-[#EDE7DC]"
            >
              Loan Application Simulator
            </h2>
            <p className="mt-0.5 text-xs text-[#9EA5A8]">
              Adjust applicant details or pick a sample profile to test the
              approval decision
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-[#EDE7DC] transition-colors hover:bg-white/[0.06]"
            style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
            Reset
          </motion.button>
        </div>

        {/* Presets */}
        <div className="mb-6">
          <div className="mb-2.5 text-xs font-medium text-[#9EA5A8]">
            Sample applicant profiles
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {PRESET_APPLICATIONS.map((preset) => {
              const plain = PRESET_PLAIN_NAMES[preset.name] ?? {
                title: preset.name,
                subtitle: preset.description,
              };
              const isActive = activePreset === preset.name;
              return (
                <motion.button
                  key={preset.name}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => applyPreset(preset.name, preset.values)}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    isActive
                      ? "border-[#E8913C] bg-[#E8913C]/10"
                      : "bg-[#0A0C0E]/70 hover:bg-white/[0.03]"
                  }`}
                  style={
                    isActive
                      ? undefined
                      : { borderColor: "rgba(237, 231, 220, 0.13)" }
                  }
                >
                  <div className="text-xs font-semibold text-[#EDE7DC]">
                    {plain.title}
                  </div>
                  <div className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#9EA5A8]">
                    {plain.subtitle}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Group 1: Income & Loan */}
          <div>
            <h3 className="mb-3 text-xs font-medium text-[#EDE7DC]">
              Income &amp; loan amount
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <FieldLabel
                  label="Annual Household Income"
                  align="left"
                  info="Total yearly income reported by the applicant. Higher income lowers the repayment-to-income burden and reduces default risk."
                />
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  required
                  value={form.AMT_INCOME_TOTAL}
                  onChange={(e) => {
                    setActivePreset(null);
                    setForm({ ...form, AMT_INCOME_TOTAL: Number(e.target.value) });
                  }}
                  className={inputClass}
                />
              </label>

              <label className="block">
                <FieldLabel
                  label="Requested Loan Amount"
                  align="right"
                  info="Total credit principal requested. Larger loans relative to income or asset price increase repayment burden and default risk."
                />
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  required
                  value={form.AMT_CREDIT}
                  onChange={(e) => {
                    setActivePreset(null);
                    setForm({ ...form, AMT_CREDIT: Number(e.target.value) });
                  }}
                  className={inputClass}
                />
              </label>

              <label className="block">
                <FieldLabel
                  label="Annual Loan Repayment (Installment)"
                  align="left"
                  info="Yearly scheduled loan payment. Used with loan amount to estimate repayment duration and with income to gauge affordability."
                />
                <input
                  type="number"
                  min={500}
                  step={500}
                  required
                  value={form.AMT_ANNUITY}
                  onChange={(e) => {
                    setActivePreset(null);
                    setForm({ ...form, AMT_ANNUITY: Number(e.target.value) });
                  }}
                  className={inputClass}
                />
              </label>

              <label className="block">
                <FieldLabel
                  label="Purchase / Asset Price"
                  align="right"
                  info="Price of the goods or asset being financed. Borrowing significantly more than the asset price signals higher leverage."
                />
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  required
                  value={form.AMT_GOODS_PRICE}
                  onChange={(e) => {
                    setActivePreset(null);
                    setForm({ ...form, AMT_GOODS_PRICE: Number(e.target.value) });
                  }}
                  className={inputClass}
                />
              </label>
            </div>
          </div>

          {/* Group 2: Applicant Profile */}
          <div>
            <h3 className="mb-3 text-xs font-medium text-[#EDE7DC]">
              Applicant background
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <FieldLabel
                  label="Applicant Age (Years)"
                  align="left"
                  info="Age of the applicant at submission. Historically, older applicants exhibit lower average default rates."
                />
                <input
                  type="number"
                  min={18}
                  max={80}
                  step={0.5}
                  required
                  value={form.AGE_YEARS}
                  onChange={(e) => {
                    setActivePreset(null);
                    setForm({ ...form, AGE_YEARS: Number(e.target.value) });
                  }}
                  className={inputClass}
                />
              </label>

              <label className="block">
                <FieldLabel
                  label="Years in Current Employment"
                  align="right"
                  info="Length of tenure at the current employer. Longer, stable employment generally lowers estimated default risk."
                />
                <input
                  type="number"
                  min={0}
                  max={60}
                  step={0.5}
                  required
                  value={form.EMPLOYED_YEARS}
                  onChange={(e) => {
                    setActivePreset(null);
                    setForm({ ...form, EMPLOYED_YEARS: Number(e.target.value) });
                  }}
                  className={inputClass}
                />
              </label>

              <label className="block">
                <FieldLabel
                  label="Highest Education Level"
                  align="left"
                  info="Applicant's education tier at application. Higher attainment correlates with lower historical default rates."
                />
                <select
                  value={form.NAME_EDUCATION_TYPE}
                  onChange={(e) => {
                    setActivePreset(null);
                    setForm({ ...form, NAME_EDUCATION_TYPE: e.target.value });
                  }}
                  className={inputClass}
                >
                  {EDUCATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#101317]">
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <FieldLabel
                  label="Primary Income Source"
                  align="right"
                  info="Employment or income category (such as Working, State servant, or Pensioner). Captures differences in income stability."
                />
                <select
                  value={form.NAME_INCOME_TYPE}
                  onChange={(e) => {
                    setActivePreset(null);
                    setForm({ ...form, NAME_INCOME_TYPE: e.target.value });
                  }}
                  className={inputClass}
                >
                  {INCOME_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#101317]">
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Group 3: External Credit Bureau Scores */}
          <div
            className="rounded-xl border bg-[#0A0C0E]/60 p-4"
            style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#EDE7DC]">
                External credit bureau scores (0 to 1)
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <div className="flex items-center justify-between">
                  <FieldLabel
                    label="Credit Score 1"
                    align="left"
                    info="Normalized external credit bureau score (0 to 1, optional). Higher values indicate stronger credit standing; uncheck Available if missing."
                  />
                  <label className="inline-flex items-center gap-1 text-[11px] text-[#9EA5A8]">
                    <input
                      type="checkbox"
                      checked={ext1Enabled}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setActivePreset(null);
                        setExt1Enabled(checked);
                        setForm({
                          ...form,
                          EXT_SOURCE_1: checked ? form.EXT_SOURCE_1 ?? 0.5 : null,
                        });
                      }}
                      className="rounded border-slate-600 accent-[#E8913C]"
                    />
                    Available
                  </label>
                </div>
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.01}
                  disabled={!ext1Enabled}
                  value={ext1Enabled ? (form.EXT_SOURCE_1 ?? 0.5) : ""}
                  placeholder="Not provided"
                  onChange={(e) => {
                    setActivePreset(null);
                    setForm({
                      ...form,
                      EXT_SOURCE_1:
                        e.target.value === "" ? null : Number(e.target.value),
                    });
                  }}
                  className="mt-1.5 w-full rounded-xl border border-[rgba(237,231,220,0.13)] bg-[#101317] px-3 py-2 text-sm font-medium text-[#EDE7DC] disabled:opacity-40 focus:border-[#E8913C] focus:outline-none"
                />
              </div>

              <label className="block">
                <FieldLabel
                  label="Credit Score 2"
                  align="center"
                  info="Primary normalized external credit bureau score (0 to 1). One of the strongest predictors—higher scores sharply lower default risk."
                />
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.01}
                  required
                  value={form.EXT_SOURCE_2}
                  onChange={(e) => {
                    setActivePreset(null);
                    setForm({ ...form, EXT_SOURCE_2: Number(e.target.value) });
                  }}
                  className="mt-1.5 w-full rounded-xl border border-[rgba(237,231,220,0.13)] bg-[#101317] px-3 py-2 text-sm font-medium text-[#EDE7DC] focus:border-[#E8913C] focus:outline-none"
                />
              </label>

              <label className="block">
                <FieldLabel
                  label="Credit Score 3"
                  align="right"
                  info="Third normalized external credit bureau score (0 to 1). Combined with the other scores to form the average external bureau rating."
                />
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.01}
                  required
                  value={form.EXT_SOURCE_3}
                  onChange={(e) => {
                    setActivePreset(null);
                    setForm({ ...form, EXT_SOURCE_3: Number(e.target.value) });
                  }}
                  className="mt-1.5 w-full rounded-xl border border-[rgba(237,231,220,0.13)] bg-[#101317] px-3 py-2 text-sm font-medium text-[#EDE7DC] focus:border-[#E8913C] focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Group 4: LGD Selector */}
          <div>
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#EDE7DC]">
                Expected loss if borrower defaults (hypothetical LGD)
              </span>
              <span className="font-mono text-xs tabular-nums text-[#9EA5A8]">
                Limit {(activeLgdMeta.cutoffPd * 100).toFixed(1)}% PD ·{" "}
                {activeLgdMeta.approvalRatePct.toFixed(1)}% approved
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {LGD_OPTIONS.map((opt) => {
                const selected = form.lgd === opt.value;
                const plainLgd = LGD_PLAIN_LABELS[opt.value] ?? {
                  title: opt.label,
                  desc: "Scenario",
                };
                return (
                  <motion.button
                    key={opt.value}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleLgdSelect(opt.value)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      selected
                        ? "border-[#E8913C] bg-[#E8913C]/10 text-[#EDE7DC]"
                        : "bg-[#0A0C0E]/70 text-[#9EA5A8] hover:bg-white/[0.03] hover:text-[#EDE7DC]"
                    }`}
                    style={
                      selected
                        ? undefined
                        : { borderColor: "rgba(237, 231, 220, 0.13)" }
                    }
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#EDE7DC]">
                        {plainLgd.title}
                      </span>
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          selected ? "text-[#E8913C]" : "text-[#9EA5A8]"
                        }`}
                      >
                        LGD {opt.value.toFixed(2)}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] tabular-nums text-[#9EA5A8]">
                      {plainLgd.desc} · Cutoff {(opt.cutoffPd * 100).toFixed(1)}%
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Derived Ratios & Submit */}
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-t pt-4"
            style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
          >
            <div className="flex flex-wrap gap-2 text-xs tabular-nums text-[#9EA5A8]">
              <span
                className="rounded-lg border bg-[#0A0C0E] px-2.5 py-1"
                style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
              >
                Loan / Asset{" "}
                <strong className="text-[#EDE7DC]">
                  {creditGoodsRatio.toFixed(2)}x
                </strong>
              </span>
              <span
                className="rounded-lg border bg-[#0A0C0E] px-2.5 py-1"
                style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
              >
                Span{" "}
                <strong className="text-[#EDE7DC]">
                  {creditTerm.toFixed(1)} yrs
                </strong>
              </span>
              <span
                className="rounded-lg border bg-[#0A0C0E] px-2.5 py-1"
                style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
              >
                Payment / Income{" "}
                <strong className="text-[#EDE7DC]">
                  {(annuityIncomeRatio * 100).toFixed(1)}%
                </strong>
              </span>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#EDE7DC] px-5 py-2.5 text-xs font-semibold text-[#0A0C0E] transition-colors hover:bg-[#E8913C] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                  Calculating
                </>
              ) : (
                <>
                  <Activity className="h-4 w-4" strokeWidth={1.5} />
                  Check Risk &amp; Decision
                </>
              )}
            </motion.button>
          </div>
        </form>
      </div>

      {/* Right: Decision & Plain-English Drivers */}
      <div className="space-y-4 lg:col-span-5">
        <div className="editorial-card sticky top-20 p-5 sm:p-6">
          <div
            className="mb-4 flex items-center justify-between gap-2 border-b pb-3"
            style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
          >
            <div>
              <h2
                style={{ fontFamily: "var(--font-syne), sans-serif" }}
                className="text-lg font-bold tracking-[-0.02em] text-[#EDE7DC]"
              >
                Risk Assessment Result
              </h2>
              <p className="text-xs text-[#9EA5A8]">
                Calibrated probability of default &amp; top reasons
              </p>
            </div>
            {result?.mode === "live" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2E6B72] bg-[#2E6B72]/25 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#EDE7DC]">
                <Server className="h-3 w-3 text-[#E8913C]" />
                Live API
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8913C]/40 bg-[#E8913C]/10 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#E8913C]">
                <FlaskConical className="h-3 w-3" />
                Offline Demo Fallback
              </span>
            )}
          </div>

          {/* Offline Demo Fallback Notice */}
          {(!configuredApiUrl || result?.mode === "offline_demo") && (
            <div className="mb-4 rounded-xl border border-[#E8913C]/30 bg-[#E8913C]/10 p-3 text-xs leading-relaxed text-[#EDE7DC]">
              <div className="flex items-start gap-2">
                <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-[#E8913C]" />
                <div>
                  <span className="font-semibold text-[#E8913C]">
                    Offline Demo Fallback Active:
                  </span>{" "}
                  {result?.notice ??
                    "NEXT_PUBLIC_SCORING_API_URL is unset. Showing a built-in demo estimate instead of the live LightGBM + Platt scoring server."}
                </div>
              </div>
            </div>
          )}

          {/* Live API Error */}
          {apiError && (
            <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <div className="space-y-2">
                  <p>
                    <span className="font-semibold">Live API Error:</span>{" "}
                    {apiError}
                  </p>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleOfflinePreviewFallback}
                    className="rounded-full border border-rose-400/50 bg-[#0A0C0E] px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-rose-200 transition-colors hover:bg-rose-500/20"
                  >
                    Preview with Offline Demo Fallback
                  </motion.button>
                </div>
              </div>
            </div>
          )}

          {result ? (
            <div className="space-y-5">
              {(() => {
                const style = bandStyles(result.risk_band);
                const BandIcon = style.icon;
                const reviewHi = Math.min(result.cutoff_pd + 0.08, 0.95);
                const gaugePct = Math.min(
                  100,
                  Math.max(0, (result.calibrated_pd / 0.4) * 100)
                );
                const cutoffPct = Math.min(100, (result.cutoff_pd / 0.4) * 100);
                const reviewHiPct = Math.min(100, (reviewHi / 0.4) * 100);

                return (
                  <>
                    <div
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-[#0A0C0E]/75 p-4"
                      style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
                    >
                      <div>
                        <div className="text-xs font-medium text-[#9EA5A8]">
                          Estimated chance of default
                        </div>
                        <div
                          style={{ fontFamily: "var(--font-syne), sans-serif" }}
                          className="mt-1 text-4xl font-bold tracking-tight text-[#EDE7DC]"
                        >
                          <CountUpNumber
                            value={result.calibrated_pd * 100}
                            decimals={2}
                            suffix="%"
                            duration={0.9}
                          />
                        </div>
                        <div className="font-mono text-xs tabular-nums text-[#9EA5A8]">
                          Calibrated PD{" "}
                          <CountUpNumber
                            value={result.calibrated_pd}
                            decimals={4}
                            duration={0.9}
                          />
                        </div>
                      </div>

                      <div
                        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all ${style.badge}`}
                      >
                        <BandIcon className="h-4 w-4" />
                        {result.risk_band}
                      </div>
                    </div>

                    <div
                      className="rounded-xl border bg-[#0A0C0E]/60 px-3.5 py-2.5"
                      style={{ borderColor: "rgba(237, 231, 220, 0.08)" }}
                    >
                      <div className="text-xs font-semibold text-[#EDE7DC]">
                        {style.headline}
                      </div>
                      <p className="mt-0.5 text-xs text-[#9EA5A8]">
                        {style.summary}
                      </p>
                    </div>

                    {/* Risk Meter Gauge */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-[11px] font-medium text-[#9EA5A8]">
                        <span>0%</span>
                        <span className="text-[#EDE7DC]">
                          Approve ≤ {(result.cutoff_pd * 100).toFixed(1)}%
                        </span>
                        <span className="text-[#E8913C]">
                          Review ≤ {(reviewHi * 100).toFixed(1)}%
                        </span>
                        <span className="text-rose-400">40%+</span>
                      </div>
                      <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-[#0A0C0E]">
                        <div
                          className="absolute inset-y-0 left-0 bg-[#2E6B72]/55"
                          style={{ width: `${cutoffPct}%` }}
                        />
                        <div
                          className="absolute inset-y-0 bg-[#E8913C]/50"
                          style={{
                            left: `${cutoffPct}%`,
                            width: `${Math.max(0, reviewHiPct - cutoffPct)}%`,
                          }}
                        />
                        <div
                          className="absolute inset-y-0 right-0 bg-rose-500/35"
                          style={{ left: `${reviewHiPct}%` }}
                        />
                        <div
                          className={`absolute top-0 h-full w-2 rounded-full shadow-xs transition-all duration-500 ${style.bar}`}
                          style={{ left: `calc(${gaugePct}% - 4px)` }}
                        />
                      </div>
                      <div className="text-[11px] text-[#9EA5A8]">
                        Active setting: {Math.round(result.lgd_scenario * 100)}%
                        loss assumption · Auto-approve limit{" "}
                        {(result.cutoff_pd * 100).toFixed(1)}%
                      </div>
                    </div>
                  </>
                );
              })()}

              {/* Top Drivers in Plain English */}
              <div
                className="border-t pt-4"
                style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-xs font-medium text-[#EDE7DC]">
                    Top decision drivers
                  </h3>
                  <span className="text-[11px] text-[#9EA5A8]">
                    Top 5 model factors
                  </span>
                </div>
                <div className="space-y-3">
                  {result.top_drivers.map((driver) => {
                    const isPositive = driver.contribution >= 0;
                    const widthPct = Math.max(
                      8,
                      Math.round(
                        (Math.abs(driver.contribution) / maxAbsDriver) * 100
                      )
                    );
                    const plain = getPlainDriver(driver.feature);
                    return (
                      <div key={driver.feature} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <div>
                            <span className="font-semibold text-[#EDE7DC]">
                              {plain.label}
                            </span>
                            <span className="ml-1.5 text-[11px] text-[#9EA5A8]">
                              ({plain.hint})
                            </span>
                          </div>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 font-semibold ${
                              isPositive ? "text-[#E8913C]" : "text-[#2E6B72]"
                            }`}
                          >
                            {isPositive ? (
                              <TrendingUp className="h-3 w-3" />
                            ) : (
                              <TrendingDown className="h-3 w-3" />
                            )}
                            {isPositive ? "Raises risk" : "Lowers risk"}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#0A0C0E]">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isPositive ? "bg-[#E8913C]" : "bg-[#2E6B72]"
                            }`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-[#9EA5A8]">
              <ShieldAlert className="mb-2 h-8 w-8 text-[#9EA5A8]" />
              Enter applicant details and click Check Risk &amp; Decision.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
