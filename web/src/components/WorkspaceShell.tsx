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

type ViewTab = "simulator" | "scorecard" | "charts" | "overview" | "disclaimers";

const NAV_TABS: Array<{ id: ViewTab; label: string }> = [
  { id: "simulator", label: "Risk Simulator" },
  { id: "scorecard", label: "Model Scorecard" },
  { id: "charts", label: "Explore Charts" },
  { id: "overview", label: "Editorial Story" },
  { id: "disclaimers", label: "Scope & Notes" },
];

export function WorkspaceShell() {
  const [activeTab, setActiveTab] = useState<ViewTab>("simulator");

  const dockItems: DockItemData[] = [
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
      icon: <Compass className="h-5 w-5" />,
      label: "Editorial Story",
      active: activeTab === "overview",
      onClick: () => setActiveTab("overview"),
    },
    {
      icon: <Info className="h-5 w-5" />,
      label: "Scope & Disclaimers",
      active: activeTab === "disclaimers",
      onClick: () => setActiveTab("disclaimers"),
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fa] pb-28">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab("simulator")}
            className="flex items-center gap-3 text-left"
          >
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
          </motion.button>

          <nav className="hidden items-center gap-1.5 md:flex">
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  whileHover={{ scale: 1.04, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 350, damping: 22 }}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#e6f7f2] text-[#007a5a]"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </motion.button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full border border-[#99e2ce] bg-[#e6f7f2] px-3 py-1 font-semibold text-[#007a5a]">
              Ranking Score: 0.7697
            </span>
            <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-600 sm:inline-flex">
              87.9% Auto-Approved
            </span>
          </div>
        </div>
      </header>

      {/* Main Focused View */}
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        {/* Always-present compact scope notice */}
        {activeTab !== "disclaimers" && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/75 px-4 py-2.5 text-xs text-amber-950">
            <span>
              <strong>Methodology Demo:</strong> Home Credit is{" "}
              <strong>not Indian lending data</strong>; LGD &amp; margin are
              hypothetical placeholders; no rupee savings claimed; Banking
              Analytics link deferred.
            </span>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveTab("disclaimers")}
              className="font-semibold text-amber-800 underline decoration-amber-400 underline-offset-2 hover:text-amber-950"
            >
              Read full notes
            </motion.button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {activeTab === "simulator" && (
            <motion.div
              key="simulator"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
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
              transition={{ duration: 0.2 }}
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
              transition={{ duration: 0.2 }}
            >
              <ChartsView />
            </motion.div>
          )}

          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <EditorialShowcase onNavigate={(tab) => setActiveTab(tab)} />
            </motion.div>
          )}

          {activeTab === "disclaimers" && (
            <motion.div
              key="disclaimers"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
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
