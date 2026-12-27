import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { ModelInsightsSection } from "@/components/ModelInsightsSection";
import { UnderwritingWorkbench } from "@/components/UnderwritingWorkbench";
import { ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Credit Risk Underwriting &amp; PD Workbench
              </h1>
              <p className="text-xs text-slate-500">
                Home Credit Default Risk · Leakage-Free LightGBM + Platt
                Calibration · 3-Band Decisioning
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium">
              Test ROC-AUC: 0.7697
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium">
              Brier: 0.0669
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <DisclaimerBanner />
        <UnderwritingWorkbench />
        <ModelInsightsSection />
      </main>
    </div>
  );
}
