"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Loader2,
  RotateCcw,
  Server,
  ShieldAlert,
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

function bandStyles(band: RiskBand) {
  switch (band) {
    case "Approve":
      return {
        badge: "bg-emerald-100 text-emerald-900 border-emerald-300",
        bar: "bg-emerald-600",
        icon: CheckCircle2,
        summary: "PD is at or below the LGD-optimal approval cutoff.",
      };
    case "Manual Review":
      return {
        badge: "bg-amber-100 text-amber-900 border-amber-300",
        bar: "bg-amber-500",
        icon: HelpCircle,
        summary: "PD falls in the +8 pp manual-review buffer above the cutoff.",
      };
    case "Reject":
      return {
        badge: "bg-rose-100 text-rose-900 border-rose-300",
        bar: "bg-rose-600",
        icon: XCircle,
        summary: "PD exceeds the manual-review upper bound for this LGD.",
      };
  }
}

export function UnderwritingWorkbench() {
  const [form, setForm] = useState<ApplicationInput>(DEFAULT_INPUT);
  const [ext1Enabled, setExt1Enabled] = useState<boolean>(
    DEFAULT_INPUT.EXT_SOURCE_1 !== null
  );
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

  function applyPreset(values: Omit<ApplicationInput, "lgd">) {
    const next: ApplicationInput = {
      ...values,
      lgd: form.lgd,
    };
    setForm(next);
    setExt1Enabled(values.EXT_SOURCE_1 !== null);
    setApiError(null);
    if (!configuredApiUrl) {
      setResult(computeOfflineDemoScore(next));
    }
  }

  function handleReset() {
    setForm(DEFAULT_INPUT);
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

  return (
    <section className="grid gap-6 lg:grid-cols-12">
      {/* Left: Underwriting Form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7 sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Application Underwriting Inputs
            </h2>
            <p className="text-sm text-slate-500">
              11 application-time features + hypothetical LGD scenario
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
        </div>

        {/* Presets */}
        <div className="mb-5">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
            Quick Scenario Presets
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {PRESET_APPLICATIONS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => applyPreset(preset.values)}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-left transition hover:border-slate-300 hover:bg-slate-100"
              >
                <div className="text-xs font-semibold text-slate-800">
                  {preset.name}
                </div>
                <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                  {preset.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Financials */}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                Total Annual Income (AMT_INCOME_TOTAL)
              </span>
              <input
                type="number"
                min={1000}
                step={1000}
                required
                value={form.AMT_INCOME_TOTAL}
                onChange={(e) =>
                  setForm({ ...form, AMT_INCOME_TOTAL: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                Credit Amount (AMT_CREDIT)
              </span>
              <input
                type="number"
                min={1000}
                step={1000}
                required
                value={form.AMT_CREDIT}
                onChange={(e) =>
                  setForm({ ...form, AMT_CREDIT: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                Loan Annuity (AMT_ANNUITY)
              </span>
              <input
                type="number"
                min={500}
                step={500}
                required
                value={form.AMT_ANNUITY}
                onChange={(e) =>
                  setForm({ ...form, AMT_ANNUITY: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                Goods Price (AMT_GOODS_PRICE)
              </span>
              <input
                type="number"
                min={1000}
                step={1000}
                required
                value={form.AMT_GOODS_PRICE}
                onChange={(e) =>
                  setForm({ ...form, AMT_GOODS_PRICE: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </label>
          </div>

          {/* Demographics & Employment */}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                Applicant Age (Years)
              </span>
              <input
                type="number"
                min={18}
                max={80}
                step={0.5}
                required
                value={form.AGE_YEARS}
                onChange={(e) =>
                  setForm({ ...form, AGE_YEARS: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                Employment Tenure (Years)
              </span>
              <input
                type="number"
                min={0}
                max={60}
                step={0.5}
                required
                value={form.EMPLOYED_YEARS}
                onChange={(e) =>
                  setForm({ ...form, EMPLOYED_YEARS: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                Education Level (NAME_EDUCATION_TYPE)
              </span>
              <select
                value={form.NAME_EDUCATION_TYPE}
                onChange={(e) =>
                  setForm({ ...form, NAME_EDUCATION_TYPE: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                {EDUCATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                Income Type (NAME_INCOME_TYPE)
              </span>
              <select
                value={form.NAME_INCOME_TYPE}
                onChange={(e) =>
                  setForm({ ...form, NAME_INCOME_TYPE: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                {INCOME_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* External Sources */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
              External Bureau Scores (0.00 – 1.00)
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-700">
                    EXT_SOURCE_1
                  </span>
                  <label className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                    <input
                      type="checkbox"
                      checked={ext1Enabled}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setExt1Enabled(checked);
                        setForm({
                          ...form,
                          EXT_SOURCE_1: checked ? form.EXT_SOURCE_1 ?? 0.5 : null,
                        });
                      }}
                      className="rounded border-slate-300"
                    />
                    Provided
                  </label>
                </div>
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.01}
                  disabled={!ext1Enabled}
                  value={ext1Enabled ? (form.EXT_SOURCE_1 ?? 0.5) : ""}
                  placeholder="Missing (null)"
                  onChange={(e) =>
                    setForm({
                      ...form,
                      EXT_SOURCE_1:
                        e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <label className="block">
                <span className="text-xs font-medium text-slate-700">
                  EXT_SOURCE_2
                </span>
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.01}
                  required
                  value={form.EXT_SOURCE_2}
                  onChange={(e) =>
                    setForm({ ...form, EXT_SOURCE_2: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-700">
                  EXT_SOURCE_3
                </span>
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.01}
                  required
                  value={form.EXT_SOURCE_3}
                  onChange={(e) =>
                    setForm({ ...form, EXT_SOURCE_3: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* LGD Selector */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Hypothetical LGD Scenario
              </span>
              <span className="text-xs text-slate-500">
                Cutoff PD: {(activeLgdMeta.cutoffPd * 100).toFixed(1)}% | OOF
                Approval: {activeLgdMeta.approvalRatePct.toFixed(2)}%
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {LGD_OPTIONS.map((opt) => {
                const selected = form.lgd === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleLgdSelect(opt.value)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition ${
                      selected
                        ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="text-sm font-semibold">
                      LGD {opt.value.toFixed(2)}
                    </div>
                    <div
                      className={`text-[11px] ${
                        selected ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      Cutoff {(opt.cutoffPd * 100).toFixed(1)}% · Bad{" "}
                      {opt.badRatePct.toFixed(2)}%
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-xs text-slate-500">
              Derived ratios: Credit/Goods{" "}
              <span className="font-medium text-slate-700">
                {creditGoodsRatio.toFixed(2)}x
              </span>{" "}
              · Term{" "}
              <span className="font-medium text-slate-700">
                {creditTerm.toFixed(1)}
              </span>{" "}
              · Annuity/Income{" "}
              <span className="font-medium text-slate-700">
                {(annuityIncomeRatio * 100).toFixed(1)}%
              </span>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Scoring...
                </>
              ) : (
                <>
                  <Activity className="h-4 w-4" />
                  Score Application
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Right: Decision & Top Drivers */}
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h2 className="text-lg font-semibold text-slate-900">
              Underwriting Decision
            </h2>
            {result?.mode === "live" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                <Server className="h-3 w-3" />
                Live Scoring API
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
                <FlaskConical className="h-3 w-3" />
                Offline Demo Fallback
              </span>
            )}
          </div>

          {/* Offline Demo Fallback Notice */}
          {(!configuredApiUrl || result?.mode === "offline_demo") && (
            <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50/80 p-3 text-xs text-indigo-950">
              <div className="flex items-start gap-2">
                <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700" />
                <div>
                  <span className="font-semibold">
                    Offline Demo Fallback Active:
                  </span>{" "}
                  {result?.notice ??
                    "NEXT_PUBLIC_SCORING_API_URL is unset. Displaying a deterministic heuristic preview rather than live LightGBM + Platt API output."}
                </div>
              </div>
            </div>
          )}

          {/* Live API Error */}
          {apiError && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                <div className="space-y-2">
                  <p>
                    <span className="font-semibold">Live API Error:</span>{" "}
                    {apiError}
                  </p>
                  <button
                    type="button"
                    onClick={handleOfflinePreviewFallback}
                    className="rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-medium text-rose-800 hover:bg-rose-100"
                  >
                    Preview with Offline Demo Fallback
                  </button>
                </div>
              </div>
            </div>
          )}

          {result ? (
            <div className="space-y-5">
              {/* Band Badge + PD */}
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
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <div>
                        <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
                          Calibrated PD
                        </div>
                        <div className="mt-0.5 text-3xl font-bold tracking-tight text-slate-900">
                          {(result.calibrated_pd * 100).toFixed(2)}%
                        </div>
                        <div className="text-xs text-slate-500">
                          Raw probability: {result.calibrated_pd.toFixed(4)}
                        </div>
                      </div>

                      <div
                        className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold ${style.badge}`}
                      >
                        <BandIcon className="h-5 w-5" />
                        {result.risk_band}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600">{style.summary}</p>

                    {/* PD Threshold Gauge */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-medium text-slate-500">
                        <span>0% PD</span>
                        <span>
                          Approve ≤ {(result.cutoff_pd * 100).toFixed(1)}%
                        </span>
                        <span>
                          Review ≤ {(reviewHi * 100).toFixed(1)}%
                        </span>
                        <span>40%+</span>
                      </div>
                      <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="absolute inset-y-0 left-0 bg-emerald-200/70"
                          style={{ width: `${cutoffPct}%` }}
                        />
                        <div
                          className="absolute inset-y-0 bg-amber-200/80"
                          style={{
                            left: `${cutoffPct}%`,
                            width: `${Math.max(0, reviewHiPct - cutoffPct)}%`,
                          }}
                        />
                        <div
                          className="absolute inset-y-0 right-0 bg-rose-200/70"
                          style={{ left: `${reviewHiPct}%` }}
                        />
                        <div
                          className={`absolute top-0 h-full w-1.5 rounded-full ${style.bar}`}
                          style={{ left: `calc(${gaugePct}% - 3px)` }}
                        />
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Scenario: LGD {result.lgd_scenario.toFixed(2)} · Cutoff{" "}
                        {(result.cutoff_pd * 100).toFixed(1)}%
                      </div>
                    </div>
                  </>
                );
              })()}

              {/* Top Drivers */}
              <div className="border-t border-slate-100 pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Top Risk Drivers
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    + increases PD · − reduces PD
                  </span>
                </div>
                <div className="space-y-2.5">
                  {result.top_drivers.map((driver) => {
                    const isPositive = driver.contribution >= 0;
                    const widthPct = Math.max(
                      6,
                      Math.round((Math.abs(driver.contribution) / maxAbsDriver) * 100)
                    );
                    return (
                      <div key={driver.feature} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-medium text-slate-800">
                            {driver.feature}
                          </span>
                          <span
                            className={`font-mono font-semibold ${
                              isPositive ? "text-rose-700" : "text-emerald-700"
                            }`}
                          >
                            {isPositive ? "+" : ""}
                            {driver.contribution.toFixed(4)}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              isPositive ? "bg-rose-500" : "bg-emerald-500"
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
            <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-slate-500">
              <ShieldAlert className="mb-2 h-8 w-8 text-slate-400" />
              Submit the application form to score PD and view drivers.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
