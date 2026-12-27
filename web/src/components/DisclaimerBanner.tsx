import { AlertTriangle, Info } from "lucide-react";

export function DisclaimerBanner() {
  return (
    <section
      aria-label="Scope and Methodology Disclaimers"
      className="animate-fade-slide-up rounded-2xl border border-amber-200/90 bg-amber-50/75 p-4 text-amber-950 shadow-2xs sm:p-5"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-amber-950">
              Before You Explore: Important Scope &amp; Methodology Notes
            </p>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
              Methodology Demo
            </span>
          </div>
          <ul className="grid gap-2 text-xs leading-relaxed text-amber-900 sm:grid-cols-2">
            <li className="flex items-start gap-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                <strong>Not Indian lending data:</strong> Home Credit operates in
                several countries, not India. Results illustrate credit-risk
                methodology, not Indian lending policy.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                <strong>Hypothetical loss &amp; margin:</strong> Loss-given-default
                scenarios (40% / 60% / 80%) and profit margins are illustrative
                placeholders.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                <strong>No rupee savings claimed:</strong> No real-world rupee
                or currency savings are claimed from these approval cutoffs.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                <strong>Banking Analytics link deferred:</strong> Integration with
                the separate Banking Analytics Platform is a deferred design
                extension only; datasets are never mixed.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
