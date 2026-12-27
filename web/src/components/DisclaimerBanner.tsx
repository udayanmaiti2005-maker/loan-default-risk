import { AlertTriangle, Info } from "lucide-react";

export function DisclaimerBanner() {
  return (
    <section
      aria-label="Scope and Methodology Disclaimers"
      className="animate-fade-slide-up editorial-card p-6 sm:p-8"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8913C]/40 bg-[#E8913C]/10 text-[#E8913C]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="space-y-4 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <h2
              style={{ fontFamily: "var(--font-syne), sans-serif" }}
              className="text-xl font-bold tracking-[-0.02em] text-[#EDE7DC]"
            >
              Scope &amp; Methodology Disclaimers
            </h2>
            <span className="rounded-full border border-[#E8913C]/30 bg-[#E8913C]/10 px-3 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#E8913C]">
              Methodology Demo
            </span>
          </div>
          <ul className="grid gap-4 text-xs leading-relaxed text-[#9EA5A8] sm:grid-cols-2">
            <li
              className="flex items-start gap-2.5 rounded-lg border bg-[#0A0C0E]/60 p-4"
              style={{ borderColor: "rgba(237, 231, 220, 0.1)" }}
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E8913C]" />
              <span>
                <strong className="text-[#EDE7DC]">
                  Not Indian lending data:
                </strong>{" "}
                Home Credit operates in several countries, not India. Results
                illustrate credit-risk methodology, not Indian lending policy.
              </span>
            </li>
            <li
              className="flex items-start gap-2.5 rounded-lg border bg-[#0A0C0E]/60 p-4"
              style={{ borderColor: "rgba(237, 231, 220, 0.1)" }}
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2E6B72]" />
              <span>
                <strong className="text-[#EDE7DC]">
                  Hypothetical loss &amp; margin:
                </strong>{" "}
                Loss-given-default scenarios (40% / 60% / 80%) and profit
                margins are illustrative placeholders.
              </span>
            </li>
            <li
              className="flex items-start gap-2.5 rounded-lg border bg-[#0A0C0E]/60 p-4"
              style={{ borderColor: "rgba(237, 231, 220, 0.1)" }}
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E8913C]" />
              <span>
                <strong className="text-[#EDE7DC]">
                  No rupee savings claimed:
                </strong>{" "}
                No real-world rupee or currency savings are claimed from these
                approval cutoffs.
              </span>
            </li>
            <li
              className="flex items-start gap-2.5 rounded-lg border bg-[#0A0C0E]/60 p-4"
              style={{ borderColor: "rgba(237, 231, 220, 0.1)" }}
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2E6B72]" />
              <span>
                <strong className="text-[#EDE7DC]">
                  Banking Analytics link deferred:
                </strong>{" "}
                Integration with the separate Banking Analytics Platform is a
                deferred design extension only; datasets are never mixed.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
