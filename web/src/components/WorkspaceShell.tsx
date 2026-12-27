"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Compass,
  Info,
  ShieldCheck,
} from "lucide-react";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { EditorialShowcase } from "@/components/EditorialShowcase";
import { MagnificationDock, DockItemData } from "@/components/MagnificationDock";
import { ChartsView, ScorecardView } from "@/components/ModelInsightsSection";
import { UnderwritingWorkbench } from "@/components/UnderwritingWorkbench";

type ViewTab = "overview" | "simulator" | "scorecard" | "charts" | "disclaimers";

const NAV_TABS: Array<{ id: ViewTab; label: string }> = [
  { id: "overview", label: "Editorial Story" },
  { id: "simulator", label: "Risk Simulator" },
  { id: "scorecard", label: "Model Scorecard" },
  { id: "charts", label: "Explore Charts" },
  { id: "disclaimers", label: "Scope & Notes" },
];

export function WorkspaceShell() {
  const [activeTab, setActiveTab] = useState<ViewTab>("overview");

  const dockItems: DockItemData[] = [
    {
      icon: <Compass className="h-5 w-5" />,
      label: "Editorial Story",
      active: activeTab === "overview",
      onClick: () => setActiveTab("overview"),
    },
    {
      icon: <Activity className="h-5 w-5" />,
      label: "Risk Simulator",
      active: activeTab === "simulator",
      onClick: () => setActiveTab("simulator"),
    },
    {
      icon: <CheckCircle2 className="h-5 w-5" />,
      label: "Model Scorecard",
      active: activeTab === "scorecard",
      onClick: () => setActiveTab("scorecard"),
    },
    {
      icon: <BarChart3 className="h-5 w-5" />,
      label: "Explore Charts",
      active: activeTab === "charts",
      onClick: () => setActiveTab("charts"),
    },
    {
      icon: <Info className="h-5 w-5" />,
      label: "Scope & Disclaimers",
      active: activeTab === "disclaimers",
      onClick: () => setActiveTab("disclaimers"),
    },
  ];

  return (
    <div className="min-h-screen bg-[#0A0C0E] pb-28 text-[#EDE7DC]">
      {/* Fixed/Sticky Dark Glassmorphism Top Navigation (58px, 14px blur) */}
      <header
        className="sticky top-0 z-30 h-[58px] border-b"
        style={{
          borderColor: "rgba(237, 231, 220, 0.13)",
          backgroundColor: "rgba(10, 12, 14, 0.78)",
          backdropFilter: "blur(14px)",
        }}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab("overview")}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8913C]/40 bg-[#E8913C]/15 text-[#E8913C]">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <span
                style={{ fontFamily: "var(--font-syne), sans-serif" }}
                className="text-base font-extrabold tracking-[-0.03em] text-[#EDE7DC] sm:text-lg"
              >
                CREDITRISK
              </span>
              <span className="ml-2 hidden text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#9EA5A8] lg:inline">
                UNDERWRITING EXPLORER
              </span>
            </div>
          </motion.button>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 350, damping: 22 }}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                    active
                      ? "bg-[#EDE7DC] text-[#0A0C0E]"
                      : "text-[#9EA5A8] hover:bg-white/[0.05] hover:text-[#EDE7DC]"
                  }`}
                >
                  {tab.label}
                </motion.button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.12em]">
            <span className="rounded-full border border-[#2E6B72]/50 bg-[#2E6B72]/20 px-3 py-1 text-[#EDE7DC]">
              AUC 0.7697
            </span>
          </div>
        </div>
      </header>

      {/* Main Focused View */}
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        {/* Always-present compact scope notice */}
        {activeTab !== "disclaimers" && (
          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-[#101317] px-4 py-2.5 text-xs text-[#9EA5A8]"
            style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
          >
            <span>
              <strong className="text-[#E8913C]">Methodology Demo:</strong> Home
              Credit is{" "}
              <strong className="text-[#EDE7DC]">not Indian lending data</strong>
              ; LGD &amp; margin are hypothetical placeholders; no rupee savings
              claimed; Banking Analytics link deferred.
            </span>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveTab("disclaimers")}
              className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#E8913C] underline decoration-[#E8913C]/40 underline-offset-4 hover:text-[#EDE7DC]"
            >
              Read full notes
            </motion.button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <EditorialShowcase onNavigate={(tab) => setActiveTab(tab)} />
            </motion.div>
          )}

          {activeTab === "simulator" && (
            <motion.div
              key="simulator"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <UnderwritingWorkbench />
            </motion.div>
          )}

          {activeTab === "scorecard" && (
            <motion.div
              key="scorecard"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <ScorecardView />
            </motion.div>
          )}

          {activeTab === "charts" && (
            <motion.div
              key="charts"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <ChartsView />
            </motion.div>
          )}

          {activeTab === "disclaimers" && (
            <motion.div
              key="disclaimers"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <DisclaimerBanner />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating macOS-inspired Magnification Dock */}
      <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2">
        <MagnificationDock
          items={dockItems}
          panelHeight={64}
          baseItemSize={46}
          magnification={68}
          distance={160}
        />
      </div>
    </div>
  );
}
