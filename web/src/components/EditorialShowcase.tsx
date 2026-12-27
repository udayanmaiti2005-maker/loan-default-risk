"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface EditorialShowcaseProps {
  onNavigate?: (tab: "simulator" | "scorecard" | "charts") => void;
}

interface DeckCard {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  image: string;
}

const DECK_CARDS: DeckCard[] = [
  {
    id: "calibration",
    tag: "CALIBRATION · BRIER 0.0669",
    title: "Platt Probability Calibration",
    subtitle: "Aligns raw tree scores to true 8.07% default base rates.",
    image: "/figures/05_lgb_calibration.png",
  },
  {
    id: "lgd",
    tag: "ECONOMICS · LGD 0.40 / 0.60 / 0.80",
    title: "Expected-Profit Cutoff Sweep",
    subtitle: "Hypothetical loss scenarios calibrate Approve / Review / Reject bands.",
    image: "/figures/06_profit_lgd_sensitivity.png",
  },
  {
    id: "shap",
    tag: "EXPLAINABILITY · REASON CODES",
    title: "Global & Local SHAP Drivers",
    subtitle: "Transparent per-applicant risk drivers for human underwriters.",
    image: "/figures/07_shap_summary.png",
  },
  {
    id: "ext",
    tag: "SIGNAL AUDIT · MONOTONICITY",
    title: "External Bureau Decile Lift",
    subtitle: "EXT_SOURCE_2 drops default rates from >18% to ~3% across deciles.",
    image: "/figures/03_ext_source_2_deciles.png",
  },
];

const PROCESS_ROSTER = [
  {
    phase: "PHASE 01 · DATA AUDIT",
    accent: "amber" as const,
    title: "Target & Leakage Framing",
    seq: "01",
    detail: "307,511 applications · 55,374 sentinel employment anomalies flagged",
  },
  {
    phase: "PHASE 02 · BASELINES",
    accent: "teal" as const,
    title: "Stratified 5-Fold Pipeline",
    seq: "02",
    detail: "Locked 20% test split · Balanced LogReg ROC-AUC 0.7454",
  },
  {
    phase: "PHASE 03 · CALIBRATION",
    accent: "amber" as const,
    title: "LightGBM + Platt Sigmoid",
    seq: "03",
    detail: "OOF ROC-AUC 0.7623 · Brier 0.0677 · Smooth live scoring",
  },
  {
    phase: "PHASE 04 · ECONOMICS",
    accent: "teal" as const,
    title: "3-Band Underwriting & SHAP",
    seq: "04",
    detail: "Held-out Test ROC-AUC 0.7697 · Gini 0.5394 · KS 0.3995",
  },
];

const EASE_EDITORIAL = "cubic-bezier(0.23, 1, 0.32, 1)";

export function EditorialShowcase({ onNavigate }: EditorialShowcaseProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end end"],
  });

  const leftPanelX = useTransform(heroProgress, [0, 0.85], ["0%", "-100%"]);
  const rightPanelX = useTransform(heroProgress, [0, 0.85], ["0%", "100%"]);
  const centerScale = useTransform(heroProgress, [0, 1], [1.15, 1.0]);
  const wordLeftX = useTransform(heroProgress, [0, 0.85], ["0px", "-90px"]);
  const wordRightX = useTransform(heroProgress, [0, 0.85], ["0px", "90px"]);
  const dotAmberX = useTransform(heroProgress, [0, 1], ["0px", "-140px"]);
  const dotAmberY = useTransform(heroProgress, [0, 1], ["0px", "-100px"]);
  const dotTealX = useTransform(heroProgress, [0, 1], ["0px", "140px"]);
  const dotTealY = useTransform(heroProgress, [0, 1], ["0px", "100px"]);

  const { scrollYProgress: statementProgress } = useScroll({
    target: statementRef,
    offset: ["start end", "end start"],
  });
  const circleDriftY = useTransform(statementProgress, [0, 1], [35, -35]);
  const circleRotate = useTransform(statementProgress, [0, 1], [-8, 10]);

  // Throwable Deck state
  const [cards, setCards] = useState<DeckCard[]>(DECK_CARDS);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [throwingId, setThrowingId] = useState<{
    id: string;
    dir: 1 | -1;
  } | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (throwingId) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging || !pointerStartRef.current) return;
    setDragOffset({
      x: e.clientX - pointerStartRef.current.x,
      y: e.clientY - pointerStartRef.current.y,
    });
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    setIsDragging(false);
    pointerStartRef.current = null;
    const width = e.currentTarget.offsetWidth || 400;
    const threshold = width * 0.15;

    if (Math.abs(dragOffset.x) >= threshold && cards.length > 0) {
      const topCard = cards[0];
      const dir: 1 | -1 = dragOffset.x >= 0 ? 1 : -1;
      setThrowingId({ id: topCard.id, dir });
      setDragOffset({ x: 0, y: 0 });
      window.setTimeout(() => {
        setCards((prev) => prev.slice(1));
        setThrowingId(null);
      }, 600);
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  }

  function resetDeck() {
    setThrowingId(null);
    setDragOffset({ x: 0, y: 0 });
    setCards(DECK_CARDS);
  }

  return (
    <div
      className="relative overflow-x-clip rounded-2xl border bg-[#0A0C0E] text-[#EDE7DC]"
      style={{
        borderColor: "rgba(237, 231, 220, 0.13)",
        fontFamily: "var(--font-sora), sans-serif",
      }}
    >
      {/* Editorial Glassmorphism Sub-Nav (58px height, 14px blur) */}
      <div
        className="sticky top-0 z-20 flex h-[58px] items-center justify-between border-b px-6"
        style={{
          borderColor: "rgba(237, 231, 220, 0.13)",
          backgroundColor: "rgba(10, 12, 14, 0.72)",
          backdropFilter: "blur(14px)",
        }}
      >
        <span
          className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#9EA5A8]"
        >
          EDITORIAL EDITION · HOME CREDIT PD
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate?.("simulator")}
            className="rounded-full border px-[1.5rem] py-[0.6rem] text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#EDE7DC] transition-all duration-300 ease-in-out hover:bg-[#EDE7DC] hover:text-[#0A0C0E]"
            style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
          >
            Open Simulator
          </button>
        </div>
      </div>

      {/* 1. Sticky Portal Hero (160vh) */}
      <section ref={heroRef} className="relative h-[160vh]">
        <div className="sticky top-[58px] flex h-[calc(100vh-58px)] w-full items-center justify-center overflow-hidden bg-[#0A0C0E]">
          {/* Centerpiece behind splitting panels */}
          <motion.div
            style={{ scale: centerScale }}
            className="relative flex h-[72%] w-[82%] max-w-4xl items-center justify-center overflow-hidden rounded border bg-[#101317]"
          >
            <img
              src="/figures/06_profit_lgd_sensitivity.png"
              alt="LGD Sensitivity & Expected Profit Centerpiece"
              className="h-full w-full object-cover opacity-35 mix-blend-luminosity"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at center, rgba(16,19,23,0.15) 0%, #0A0C0E 85%)",
              }}
            />
          </motion.div>

          {/* Split Wordmark */}
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center gap-6 px-4">
            <motion.span
              style={{
                x: wordLeftX,
                fontFamily: "var(--font-syne), sans-serif",
              }}
              className="text-4xl font-extrabold tracking-[-0.03em] text-[#EDE7DC] sm:text-7xl"
            >
              CREDIT
            </motion.span>
            <motion.span
              style={{
                x: wordRightX,
                fontFamily: "var(--font-syne), sans-serif",
              }}
              className="text-4xl font-extrabold tracking-[-0.03em] text-[#E8913C] sm:text-7xl"
            >
              RISK
            </motion.span>
          </div>

          {/* Floating Accent Dots */}
          <motion.div
            style={{ x: dotAmberX, y: dotAmberY }}
            className="pointer-events-none absolute left-1/3 top-1/3 z-10 h-3 w-3 rounded-full bg-[#E8913C] opacity-80"
          />
          <motion.div
            style={{ x: dotTealX, y: dotTealY }}
            className="pointer-events-none absolute bottom-1/3 right-1/3 z-10 h-3.5 w-3.5 rounded-full bg-[#2E6B72] opacity-85"
          />

          {/* Front Splitting Panels */}
          <motion.div
            style={{ x: leftPanelX }}
            className="pointer-events-none absolute inset-y-0 left-0 z-20 flex w-1/2 items-end justify-start border-r bg-[#0A0C0E] p-8"
          >
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#9EA5A8]">
              SCROLL TO OPEN PORTAL ↓
            </span>
          </motion.div>
          <motion.div
            style={{ x: rightPanelX }}
            className="pointer-events-none absolute inset-y-0 right-0 z-20 flex w-1/2 items-end justify-end bg-[#0A0C0E] p-8"
          >
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#E8913C]">
              ROC-AUC 0.7697 · TEST LOCKED
            </span>
          </motion.div>
        </div>
      </section>

      {/* 2. Statement Fold (70vh, 12-col grid) */}
      <section
        ref={statementRef}
        className="grid min-h-[70vh] grid-cols-1 items-center gap-10 border-t px-6 py-16 lg:grid-cols-12 lg:px-14"
        style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
      >
        <div className="space-y-6 lg:col-span-8">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#2E6B72]">
            METHODOLOGY STATEMENT
          </p>
          <h2
            style={{
              fontFamily: "var(--font-syne), sans-serif",
              fontSize: "clamp(24px, 3.6vw, 52px)",
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
            }}
            className="font-bold text-[#EDE7DC]"
          >
            Leakage-free default prediction,{" "}
            <em className="italic text-[#E8913C]">calibrated</em> for
            transparent three-band underwriting.
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[#9EA5A8]">
            Built on 307,511 Home Credit applications (non-India dataset).
            Every imputer, ratio, and Platt sigmoid calibrator is fit strictly
            inside training folds before one-shot held-out test evaluation.
          </p>
        </div>

        <div className="relative flex items-center justify-center lg:col-span-4">
          <span
            aria-hidden="true"
            style={{
              fontFamily: "var(--font-syne), sans-serif",
              WebkitTextStroke: "1px rgba(237, 231, 220, 0.22)",
              color: "transparent",
            }}
            className="select-none text-[140px] font-extrabold leading-none"
          >
            01
          </span>
          <motion.div
            style={{ y: circleDriftY, rotate: circleRotate }}
            className="absolute h-48 w-48 overflow-hidden rounded-full border bg-[#101317] shadow-2xl"
          >
            <img
              src="/figures/05_lgb_calibration.png"
              alt="Platt Calibration Curve"
              className="h-full w-full object-cover opacity-90"
            />
          </motion.div>
        </div>
      </section>

      {/* 3. Interactive Services Deck (2-col: Pill Buttons + Throwable 400x400 Cards) */}
      <section
        className="grid grid-cols-1 items-center gap-12 border-t px-6 py-20 lg:grid-cols-12 lg:px-14"
        style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
      >
        <div className="space-y-6 lg:col-span-5">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#E8913C]">
            INTERACTIVE DIAGNOSTIC DECK
          </p>
          <h2
            style={{ fontFamily: "var(--font-syne), sans-serif" }}
            className="text-3xl font-extrabold tracking-[-0.03em] text-[#EDE7DC] sm:text-4xl"
          >
            Grab &amp; Throw to Inspect Model Evidence
          </h2>
          <p className="text-sm leading-relaxed text-[#9EA5A8]">
            Drag any card left or right past 15% of its width to dismiss it and
            reveal the next diagnostic artifact underneath.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={resetDeck}
              className="rounded-full border px-[1.5rem] py-[0.6rem] text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#EDE7DC] transition-all duration-300 ease-in-out hover:bg-[#EDE7DC] hover:text-[#0A0C0E]"
              style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
            >
              Reset Deck ({cards.length}/{DECK_CARDS.length})
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.("charts")}
              className="rounded-full border px-[1.5rem] py-[0.6rem] text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#EDE7DC] transition-all duration-300 ease-in-out hover:bg-[#EDE7DC] hover:text-[#0A0C0E]"
              style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
            >
              View All Charts
            </button>
          </div>
        </div>

        <div className="flex min-h-[440px] items-center justify-center lg:col-span-7">
          {cards.length === 0 ? (
            <div
              className="flex h-[400px] w-full max-w-[400px] flex-col items-center justify-center gap-4 rounded-[4px] border bg-[#101317] p-8 text-center"
              style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
            >
              <p
                style={{ fontFamily: "var(--font-syne), sans-serif" }}
                className="text-2xl font-bold text-[#EDE7DC]"
              >
                All Cards Reviewed
              </p>
              <p className="text-xs text-[#9EA5A8]">
                Reset the stack to inspect calibration, LGD sensitivity, and
                SHAP drivers again.
              </p>
              <button
                type="button"
                onClick={resetDeck}
                className="rounded-full border px-[1.5rem] py-[0.6rem] text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#EDE7DC] transition-all duration-300 ease-in-out hover:bg-[#EDE7DC] hover:text-[#0A0C0E]"
                style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
              >
                Restore Stack
              </button>
            </div>
          ) : (
            <div className="relative h-[400px] w-full max-w-[400px]">
              {cards
                .slice(0, 4)
                .reverse()
                .map((card, revIdx, arr) => {
                  const stackIndex = arr.length - 1 - revIdx;
                  const isTop = stackIndex === 0;
                  const isThrowing = throwingId?.id === card.id;

                  const baseOffset = stackIndex * 5;
                  const baseRotate = stackIndex * 2.5;

                  const transformStyle = isThrowing
                    ? `translate(${throwingId.dir * 600}px, -100px) rotate(${
                        throwingId.dir * 45
                      }deg)`
                    : isTop && isDragging
                      ? `translate(${dragOffset.x}px, ${dragOffset.y * 0.35}px) rotate(${
                          dragOffset.x * 0.05
                        }deg)`
                      : `translate(${baseOffset}px, ${baseOffset}px) rotate(${baseRotate}deg)`;

                  return (
                    <div
                      key={card.id}
                      onPointerDown={isTop ? handlePointerDown : undefined}
                      onPointerMove={isTop ? handlePointerMove : undefined}
                      onPointerUp={isTop ? handlePointerUp : undefined}
                      onPointerCancel={isTop ? handlePointerUp : undefined}
                      style={{
                        zIndex: 10 - stackIndex,
                        borderRadius: "4px",
                        border: "1px solid rgba(237, 231, 220, 0.13)",
                        backgroundImage: `url(${card.image})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        transform: transformStyle,
                        opacity: isThrowing ? 0 : 1,
                        transition: isDragging
                          ? "none"
                          : `transform 0.6s ${EASE_EDITORIAL}, opacity 0.6s ${EASE_EDITORIAL}`,
                        cursor: isTop
                          ? isDragging
                            ? "grabbing"
                            : "grab"
                          : "default",
                        touchAction: "none",
                      }}
                      className="absolute inset-0 select-none overflow-hidden bg-[#101317] shadow-2xl"
                    >
                      <div
                        className="flex h-full w-full flex-col justify-end p-6"
                        style={{
                          background:
                            "linear-gradient(to bottom, transparent 0%, rgba(16, 19, 23, 0.92) 100%)",
                        }}
                      >
                        <span className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#E8913C]">
                          {card.tag}
                        </span>
                        <h3
                          style={{ fontFamily: "var(--font-syne), sans-serif" }}
                          className="mt-1.5 text-2xl font-bold tracking-[-0.02em] text-[#EDE7DC]"
                        >
                          {card.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#9EA5A8]">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </section>

      {/* 4. Process Roster */}
      <section>
        {PROCESS_ROSTER.map((row) => (
          <div
            key={row.seq}
            className="flex flex-wrap items-center justify-between gap-4 border-t p-8 transition-colors duration-300 hover:bg-white/[0.02] lg:px-14"
            style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
          >
            <div className="space-y-1.5">
              <div
                className={`text-[10.5px] font-semibold uppercase tracking-[0.15em] ${
                  row.accent === "amber" ? "text-[#E8913C]" : "text-[#2E6B72]"
                }`}
              >
                {row.phase}
              </div>
              <h3
                style={{ fontFamily: "var(--font-syne), sans-serif" }}
                className="text-2xl font-bold tracking-[-0.03em] text-[#EDE7DC] sm:text-4xl"
              >
                {row.title}
              </h3>
              <p className="text-xs text-[#9EA5A8]">{row.detail}</p>
            </div>
            <span
              style={{ fontFamily: "var(--font-syne), sans-serif" }}
              className="text-3xl font-extrabold text-[#9EA5A8]/40 sm:text-5xl"
            >
              {row.seq}
            </span>
          </div>
        ))}
      </section>

      {/* 5. Giant Typography Footer */}
      <footer
        className="relative overflow-hidden border-t px-6 pt-16 lg:px-14"
        style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
      >
        <div className="flex flex-wrap items-end justify-between gap-6 pb-12">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#9EA5A8]">
              INTERACTIVE UNDERWRITING WORKBENCH
            </p>
            <h2
              style={{ fontFamily: "var(--font-syne), sans-serif" }}
              className="mt-2 text-4xl font-extrabold tracking-[-0.03em] text-[#EDE7DC] sm:text-6xl"
            >
              Ready to deploy?
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate?.("simulator")}
              className="rounded-full border px-[1.5rem] py-[0.6rem] text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#EDE7DC] transition-all duration-300 ease-in-out hover:bg-[#EDE7DC] hover:text-[#0A0C0E]"
              style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
            >
              Launch Risk Simulator
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.("scorecard")}
              className="rounded-full border px-[1.5rem] py-[0.6rem] text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#EDE7DC] transition-all duration-300 ease-in-out hover:bg-[#EDE7DC] hover:text-[#0A0C0E]"
              style={{ borderColor: "rgba(237, 231, 220, 0.13)" }}
            >
              Inspect Scorecard
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9EA5A8]">
          <span>
            Home Credit Default Risk · Not Indian lending data · Hypothetical
            LGD/margin placeholders · No rupee savings claimed
          </span>
          <span>Banking Analytics link deferred</span>
        </div>

        {/* Massive 22vw Watermark half-clipped at bottom */}
        <div
          aria-hidden="true"
          style={{
            fontFamily: "var(--font-syne), sans-serif",
            fontSize: "22vw",
            lineHeight: 0.78,
            opacity: 0.03,
          }}
          className="pointer-events-none mt-6 select-none whitespace-nowrap text-center font-extrabold tracking-[-0.04em] text-[#EDE7DC]"
        >
          CREDITRISK
        </div>
      </footer>
    </div>
  );
}
