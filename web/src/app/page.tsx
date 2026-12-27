import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { ModelInsightsSection } from "@/components/ModelInsightsSection";
import { UnderwritingWorkbench } from "@/components/UnderwritingWorkbench";
import { ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#00b386] text-white shadow-xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                Loan Risk Explorer
              </h1>
              <p className="text-xs text-slate-500">
                Simple, transparent loan default risk &amp; approval simulator
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-1.5 sm:flex">
            <a
              href="#calculator"
              className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Risk Simulator
            </a>
            <a
              href="#scorecard"
              className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Model Scorecard
            </a>
            <a
              href="#charts"
              className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Charts
            </a>
          </nav>

          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full border border-[#99e2ce] bg-[#e6f7f2] px-3 py-1 font-semibold text-[#007a5a]">
              Ranking Score: 0.7697
            </span>
            <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-600 md:inline-flex">
              87.9% Auto-Approved
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <DisclaimerBanner />
        <UnderwritingWorkbench />
        <ModelInsightsSection />
      </main>
    </div>
  );
}
