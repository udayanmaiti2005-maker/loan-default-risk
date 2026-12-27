import modelMeta from "@/data/model_meta.json";

export type LgdOption = 0.4 | 0.6 | 0.8;
export type RiskBand = "Approve" | "Manual Review" | "Reject";

export interface ApplicationInput {
  AMT_INCOME_TOTAL: number;
  AMT_CREDIT: number;
  AMT_ANNUITY: number;
  AMT_GOODS_PRICE: number;
  AGE_YEARS: number;
  EMPLOYED_YEARS: number;
  NAME_EDUCATION_TYPE: string;
  NAME_INCOME_TYPE: string;
  EXT_SOURCE_1: number | null;
  EXT_SOURCE_2: number;
  EXT_SOURCE_3: number;
  lgd: LgdOption;
}

export interface ScoreDriver {
  feature: string;
  contribution: number;
}

export interface ScoreResponse {
  calibrated_pd: number;
  risk_band: RiskBand;
  cutoff_pd: number;
  lgd_scenario: number;
  top_drivers: ScoreDriver[];
  caveats?: Record<string, unknown>;
  mode: "live" | "offline_demo";
  notice?: string;
}

export const EDUCATION_OPTIONS = [
  "Secondary / secondary special",
  "Higher education",
  "Incomplete higher",
  "Lower secondary",
  "Academic degree",
] as const;

export const INCOME_TYPE_OPTIONS = [
  "Working",
  "Commercial associate",
  "Pensioner",
  "State servant",
  "Unemployed",
  "Student",
  "Businessman",
  "Maternity leave",
] as const;

export const LGD_OPTIONS: Array<{
  value: LgdOption;
  label: string;
  cutoffPd: number;
  approvalRatePct: number;
  badRatePct: number;
}> = modelMeta.lgd_sensitivity_oof.map((row) => ({
  value: row.lgd as LgdOption,
  label: `${Math.round(row.lgd * 100)}% LGD`,
  cutoffPd: row.cutoff_pd,
  approvalRatePct: row.approval_rate_pct,
  badRatePct: row.bad_rate_pct,
}));

export const DEFAULT_INPUT: ApplicationInput = {
  AMT_INCOME_TOTAL: 180000,
  AMT_CREDIT: 540000,
  AMT_ANNUITY: 27000,
  AMT_GOODS_PRICE: 450000,
  AGE_YEARS: 38,
  EMPLOYED_YEARS: 6,
  NAME_EDUCATION_TYPE: "Secondary / secondary special",
  NAME_INCOME_TYPE: "Working",
  EXT_SOURCE_1: null,
  EXT_SOURCE_2: 0.52,
  EXT_SOURCE_3: 0.5,
  lgd: 0.6,
};

export const PRESET_APPLICATIONS: Array<{
  name: string;
  description: string;
  values: Omit<ApplicationInput, "lgd">;
}> = [
  {
    name: "Prime Applicant",
    description: "Strong external scores, higher education, low credit-to-goods ratio",
    values: {
      AMT_INCOME_TOTAL: 270000,
      AMT_CREDIT: 450000,
      AMT_ANNUITY: 22500,
      AMT_GOODS_PRICE: 450000,
      AGE_YEARS: 42,
      EMPLOYED_YEARS: 9,
      NAME_EDUCATION_TYPE: "Higher education",
      NAME_INCOME_TYPE: "Working",
      EXT_SOURCE_1: 0.72,
      EXT_SOURCE_2: 0.74,
      EXT_SOURCE_3: 0.68,
    },
  },
  {
    name: "Borderline Review",
    description: "Moderate external scores and elevated credit term",
    values: {
      AMT_INCOME_TOTAL: 135000,
      AMT_CREDIT: 675000,
      AMT_ANNUITY: 28500,
      AMT_GOODS_PRICE: 540000,
      AGE_YEARS: 29,
      EMPLOYED_YEARS: 2.5,
      NAME_EDUCATION_TYPE: "Secondary / secondary special",
      NAME_INCOME_TYPE: "Working",
      EXT_SOURCE_1: 0.31,
      EXT_SOURCE_2: 0.34,
      EXT_SOURCE_3: 0.28,
    },
  },
  {
    name: "High-Risk Decline",
    description: "Weak external scores, high leverage, short employment tenure",
    values: {
      AMT_INCOME_TOTAL: 90000,
      AMT_CREDIT: 720000,
      AMT_ANNUITY: 36000,
      AMT_GOODS_PRICE: 500000,
      AGE_YEARS: 23,
      EMPLOYED_YEARS: 0.5,
      NAME_EDUCATION_TYPE: "Lower secondary",
      NAME_INCOME_TYPE: "Unemployed",
      EXT_SOURCE_1: 0.14,
      EXT_SOURCE_2: 0.16,
      EXT_SOURCE_3: 0.15,
    },
  },
];

export function bandForPd(pdVal: number, lgd: number): {
  band: RiskBand;
  cutoff: number;
  reviewHi: number;
} {
  const rounded = Math.round(lgd * 100) / 100;
  const cutoffMap: Record<number, number> = {
    0.4: 0.23,
    0.6: 0.165,
    0.8: 0.13,
  };
  const cutoff = cutoffMap[rounded] ?? 0.165;
  const reviewHi = Math.min(cutoff + 0.08, 0.95);

  if (pdVal <= cutoff) {
    return { band: "Approve", cutoff, reviewHi };
  }
  if (pdVal <= reviewHi) {
    return { band: "Manual Review", cutoff, reviewHi };
  }
  return { band: "Reject", cutoff, reviewHi };
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

/**
 * Deterministic offline demo fallback used ONLY when NEXT_PUBLIC_SCORING_API_URL
 * is unset. Produces a calibrated-scale PD heuristic and SHAP-style driver
 * breakdown aligned with the documented top features in reports/model_meta.json.
 */
export function computeOfflineDemoScore(input: ApplicationInput): ScoreResponse {
  const extValues = [input.EXT_SOURCE_1, input.EXT_SOURCE_2, input.EXT_SOURCE_3].filter(
    (v): v is number => v !== null && Number.isFinite(v)
  );
  const extMean =
    extValues.length > 0
      ? extValues.reduce((acc, v) => acc + v, 0) / extValues.length
      : 0.5;

  const creditGoodsRatio =
    input.AMT_GOODS_PRICE > 0 ? input.AMT_CREDIT / input.AMT_GOODS_PRICE : 1.2;
  const creditTerm =
    input.AMT_ANNUITY > 0 ? input.AMT_CREDIT / input.AMT_ANNUITY : 20;
  const annuityIncomeRatio =
    input.AMT_INCOME_TOTAL > 0 ? input.AMT_ANNUITY / input.AMT_INCOME_TOTAL : 0.25;

  // Baseline log-odds around ~8.07% dataset default rate (logit(0.0807) ≈ -2.43)
  const baseLogit = -2.43;

  const extMeanContrib = -2.85 * (extMean - 0.5);
  const ext3Contrib = -1.15 * (input.EXT_SOURCE_3 - 0.5);
  const ext1Contrib =
    input.EXT_SOURCE_1 !== null ? -0.65 * (input.EXT_SOURCE_1 - 0.5) : 0.08;
  const creditGoodsContrib = 0.72 * (creditGoodsRatio - 1.12);
  const creditTermContrib = 0.025 * (creditTerm - 20);
  const ageContrib = -0.018 * (input.AGE_YEARS - 38);
  const empContrib = -0.032 * (Math.min(input.EMPLOYED_YEARS, 20) - 5);
  const eduContrib =
    input.NAME_EDUCATION_TYPE === "Higher education" ||
    input.NAME_EDUCATION_TYPE === "Academic degree"
      ? -0.18
      : input.NAME_EDUCATION_TYPE === "Lower secondary"
        ? 0.22
        : 0.0;
  const incomeContrib =
    input.NAME_INCOME_TYPE === "Unemployed"
      ? 0.45
      : input.NAME_INCOME_TYPE === "State servant" ||
          input.NAME_INCOME_TYPE === "Pensioner"
        ? -0.12
        : 0.0;
  const dtiContrib = 0.65 * (annuityIncomeRatio - 0.18);

  const logit =
    baseLogit +
    extMeanContrib +
    ext3Contrib +
    ext1Contrib +
    creditGoodsContrib +
    creditTermContrib +
    ageContrib +
    empContrib +
    eduContrib +
    incomeContrib +
    dtiContrib;

  const calibratedPd = clamp(Number(sigmoid(logit).toFixed(4)), 0.005, 0.95);
  const { band, cutoff } = bandForPd(calibratedPd, input.lgd);

  const rawDrivers: ScoreDriver[] = [
    { feature: "EXT_SOURCE_MEAN", contribution: Number(extMeanContrib.toFixed(4)) },
    { feature: "EXT_SOURCE_3", contribution: Number(ext3Contrib.toFixed(4)) },
    { feature: "CREDIT_GOODS_RATIO", contribution: Number(creditGoodsContrib.toFixed(4)) },
    { feature: "CREDIT_TERM", contribution: Number(creditTermContrib.toFixed(4)) },
    { feature: "EXT_SOURCE_1", contribution: Number(ext1Contrib.toFixed(4)) },
    { feature: "AGE_YEARS", contribution: Number(ageContrib.toFixed(4)) },
    { feature: "EMPLOYED_YEARS", contribution: Number(empContrib.toFixed(4)) },
    { feature: "NAME_EDUCATION_TYPE", contribution: Number(eduContrib.toFixed(4)) },
    { feature: "NAME_INCOME_TYPE", contribution: Number(incomeContrib.toFixed(4)) },
    { feature: "ANNUITY_INCOME_RATIO", contribution: Number(dtiContrib.toFixed(4)) },
  ];

  const topDrivers = rawDrivers
    .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))
    .slice(0, 5);

  return {
    calibrated_pd: calibratedPd,
    risk_band: band,
    cutoff_pd: cutoff,
    lgd_scenario: input.lgd,
    top_drivers: topDrivers,
    caveats: modelMeta.caveats,
    mode: "offline_demo",
    notice:
      "Offline Demo Fallback: NEXT_PUBLIC_SCORING_API_URL is unset. Showing deterministic heuristic preview, not live LightGBM + Platt model output.",
  };
}

export function getConfiguredApiUrl(): string {
  return (process.env.NEXT_PUBLIC_SCORING_API_URL ?? "").trim().replace(/\/+$/, "");
}

export async function scoreApplication(input: ApplicationInput): Promise<ScoreResponse> {
  const apiUrl = getConfiguredApiUrl();

  if (!apiUrl) {
    return computeOfflineDemoScore(input);
  }

  const response = await fetch(`${apiUrl}/score`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(
      `Scoring API returned HTTP ${response.status}${text ? `: ${text}` : ""}`
    );
  }

  const data = (await response.json()) as Omit<ScoreResponse, "mode">;
  return {
    ...data,
    mode: "live",
  };
}
