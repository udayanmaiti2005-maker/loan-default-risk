"use client";

import {
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";

interface HoldToResetButtonProps {
  onReset: () => void;
  holdDurationSec?: number;
}

export function HoldToResetButton({
  onReset,
  holdDurationSec = 0.85,
}: HoldToResetButtonProps) {
  const progress = useMotionValue(0);
  const fillHeight = useTransform(progress, [0, 1], ["0%", "115%"]);
  const animRef = useRef<ReturnType<typeof animate> | null>(null);
  const [holding, setHolding] = useState(false);
  const [completed, setCompleted] = useState(false);

  function startHold() {
    if (completed) return;
    setHolding(true);
    animRef.current?.stop();
    animRef.current = animate(progress, 1, {
      duration: holdDurationSec * (1 - progress.get()),
      ease: "linear",
      onComplete: () => {
        setHolding(false);
        setCompleted(true);
        onReset();
        window.setTimeout(() => {
          progress.set(0);
          setCompleted(false);
        }, 700);
      },
    });
  }

  function cancelHold() {
    if (completed) return;
    setHolding(false);
    animRef.current?.stop();
    animRef.current = animate(progress, 0, {
      duration: 0.25,
      ease: [0.23, 1, 0.32, 1],
    });
  }

  return (
    <motion.button
      type="button"
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          cancelHold();
        }
      }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 360, damping: 22 }}
      aria-label="Hold to reset form defaults"
      className="relative inline-flex select-none items-center gap-1.5 overflow-hidden rounded-full border bg-[#0A0C0E] px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#EDE7DC] transition-colors hover:border-rose-500/60"
      style={{
        borderColor: holding
          ? "rgba(244, 63, 94, 0.8)"
          : "rgba(237, 231, 220, 0.13)",
        touchAction: "none",
      }}
    >
      {/* Rising Red Fluid Layer */}
      <motion.span
        aria-hidden="true"
        style={{ height: fillHeight }}
        className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-rose-700 via-rose-600 to-rose-500"
      >
        {/* Subtle fluid wave crest */}
        <svg
          viewBox="0 0 120 12"
          preserveAspectRatio="none"
          className="absolute -top-2 left-0 h-2.5 w-[200%] animate-pulse fill-rose-500"
        >
          <path d="M0 6 Q 15 0 30 6 T 60 6 T 90 6 T 120 6 L 120 12 L 0 12 Z" />
        </svg>
      </motion.span>

      <span className="relative z-10 inline-flex items-center gap-1.5">
        {completed ? (
          <>
            <Check className="h-3.5 w-3.5 text-white" />
            Reset!
          </>
        ) : (
          <>
            <RotateCcw
              className={`h-3.5 w-3.5 transition-transform duration-300 ${
                holding ? "-rotate-90 text-white" : ""
              }`}
            />
            {holding ? "Hold..." : "Hold to Reset"}
          </>
        )}
      </span>
    </motion.button>
  );
}
