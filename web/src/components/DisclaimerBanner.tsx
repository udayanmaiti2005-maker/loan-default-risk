import { AlertTriangle, Info } from "lucide-react";

export function DisclaimerBanner() {
  return (
    <section
      aria-label="Methodology and Scope Disclaimers"
      className="rounded-xl border border-amber-300 bg-amber-50/90 p-4 text-amber-950 shadow-xs"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div className="space-y-1.5 text-sm">
          <p className="font-semibold text-amber-950">
            Important Scope &amp; Methodology Disclaimers
          </p>
          <ul className="grid gap-1.5 text-amber-900 sm:grid-cols-2">
            <li className="flex items-start gap-1.5">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                <strong>Not Indian lending data:</strong> Home Credit operates in
                several countries, not India. Results illustrate credit-risk
                methodology, not Indian lending policy.
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                <strong>Hypothetical LGD &amp; margin:</strong> LGD scenarios
                (0.40 / 0.60 / 0.80) and margin assumptions are illustrative
                placeholders.
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                <strong>No rupee savings claimed:</strong> No real-world rupee
                or currency savings are claimed from these cutoffs.
              </span>
            </li>
            <li className="flex items-start gap-1.5">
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
