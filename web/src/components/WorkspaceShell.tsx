"use client";

import { useEffect, useRef, useState } from "react";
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

export function WorkspaceShell() {
  const [activeTab, setActiveTab] = useState<ViewTab>("overview");
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = spotlightRef.current;
    if (!el) return;

    const handleMove = (e: PointerEvent) => {
      el.style.setProperty("--mx", `${e.clientX}px`);
      el.style.setProperty("--my", `${e.clientY}px`);
      el.style.opacity = "1";
    };

    const handleLeave = () => {
      el.style.opacity = "0";
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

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
    <div className="relative min-h-screen bg-[#0A0C0E] pb-28 text-[#EDE7DC]">
      {/* Faint greyish mouse spotlight overlay */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 opacity-0 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(158, 165, 168, 0.09), rgba(158, 165, 168, 0.03) 42%, transparent 72%)",
        }}
      />

      {/* Fixed/Sticky Dark Glassmorphism Top Navigation (56px, 14px blur) */}
      <header
        className="sticky top-0 z-30 h-14 border-b"
        style={{
          borderColor: "rgba(237, 231, 220, 0.09)",
          backgroundColor: "rgba(10, 12, 14, 0.82)",
          backdropFilter: "blur(14px)",
        }}
      >
        <div className="relative mx-auto flex h-full max-w-7xl items-center justify-center px-4 sm:px-6 lg:px-8">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab("overview")}
            className="flex items-center gap-2.5 text-center transition-opacity hover:opacity-90"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8913C]/30 bg-[#E8913C]/10 text-[#E8913C]">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <div className="flex flex-wrap items-baseline justify-center gap-2">
              <span
                style={{ fontFamily: "var(--font-syne), sans-serif" }}
                className="text-base font-bold tracking-[-0.02em] text-[#EDE7DC] sm:text-lg"
              >
                CREDITRISK
              </span>
              <span className="text-xs font-medium tracking-wide text-[#9EA5A8]">
                Underwriting Explorer
              </span>
            </div>
          </motion.button>
        </div>
      </header>

      {/* Main Focused View */}
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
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
