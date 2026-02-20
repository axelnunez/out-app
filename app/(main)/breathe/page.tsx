"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { CoachMascot } from "@/components/coach-mascot";
import { FadeIn } from "@/components/fade-in";

const DURATIONS = [
  { label: "1 min", seconds: 60 },
  { label: "3 min", seconds: 180 },
  { label: "5 min", seconds: 300 },
];

// 4-4-6 breathing pattern (14s total cycle)
const CYCLE = { inhale: 4, hold: 4, exhale: 6 };
const CYCLE_TOTAL = CYCLE.inhale + CYCLE.hold + CYCLE.exhale; // 14

type BreathPhase = "inhale" | "hold" | "exhale";

function getPhaseFromTick(tick: number): { phase: BreathPhase; secondsInPhase: number } {
  const pos = tick % CYCLE_TOTAL;
  if (pos < CYCLE.inhale) {
    return { phase: "inhale", secondsInPhase: pos };
  }
  if (pos < CYCLE.inhale + CYCLE.hold) {
    return { phase: "hold", secondsInPhase: pos - CYCLE.inhale };
  }
  return { phase: "exhale", secondsInPhase: pos - CYCLE.inhale - CYCLE.hold };
}

function getCircleScale(phase: BreathPhase, secondsInPhase: number): number {
  switch (phase) {
    case "inhale": {
      // scale from 0.8 → 1.3 over 4s
      const progress = secondsInPhase / CYCLE.inhale;
      return 0.8 + progress * 0.5;
    }
    case "hold":
      return 1.3;
    case "exhale": {
      // scale from 1.3 → 0.8 over 6s
      const progress = secondsInPhase / CYCLE.exhale;
      return 1.3 - progress * 0.5;
    }
  }
}

const PHASE_LABELS: Record<BreathPhase, string> = {
  inhale: "breathe in",
  hold: "hold",
  exhale: "breathe out",
};

const MASCOT_ENCOURAGEMENT: Record<BreathPhase, string> = {
  inhale: "fill your lungs slowly.",
  hold: "hold it right there.",
  exhale: "let everything go.",
};

export default function BreathePage() {
  const [selectedDuration, setSelectedDuration] = useState(1); // index, default 3 min
  const [state, setState] = useState<"idle" | "breathing" | "done">("idle");
  const [timeLeft, setTimeLeft] = useState(DURATIONS[1].seconds);
  const [tick, setTick] = useState(0); // seconds elapsed since start
  const [breathCount, setBreathCount] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const cleanup = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  function startBreathing() {
    const duration = DURATIONS[selectedDuration].seconds;
    setTimeLeft(duration);
    setTick(0);
    setBreathCount(0);
    setState("breathing");

    let elapsed = 0;

    intervalRef.current = setInterval(() => {
      elapsed += 1;
      setTick(elapsed);

      // count breaths — each full cycle is CYCLE_TOTAL seconds
      if (elapsed > 0 && elapsed % CYCLE_TOTAL === 0) {
        setBreathCount((prev) => prev + 1);
      }

      const remaining = duration - elapsed;
      setTimeLeft(remaining);

      if (remaining <= 0) {
        cleanup();
        setState("done");
      }
    }, 1000);
  }

  function stopBreathing() {
    cleanup();
    setState("idle");
    setTimeLeft(DURATIONS[selectedDuration].seconds);
    setTick(0);
  }

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  function formatTime(seconds: number) {
    const m = Math.floor(Math.max(0, seconds) / 60);
    const s = Math.max(0, seconds) % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  const { phase: breathPhase, secondsInPhase } = getPhaseFromTick(tick);
  const circleScale = state === "breathing" ? getCircleScale(breathPhase, secondsInPhase) : 1;

  return (
    <div className="p-section-gap pb-8 flex flex-col items-center min-h-[calc(100vh-140px)]">
      {/* ── Mascot header ── */}
      <FadeIn delay={0}>
        <div className="flex flex-col items-center text-center mb-8">
          <CoachMascot
            size={56}
            mood={state === "breathing" ? "happy" : "thinking"}
            speaking={state === "breathing"}
          />
          <p className="text-muted text-sm mt-3 max-w-[240px]">
            {state === "idle" && "take a moment to breathe."}
            {state === "breathing" && MASCOT_ENCOURAGEMENT[breathPhase]}
            {state === "done" && "nice work. how do you feel?"}
          </p>
        </div>
      </FadeIn>

      {/* ── Breathing circle ── */}
      <FadeIn delay={50}>
        <div className="flex-1 flex items-center justify-center my-4">
          <div className="relative">
            <div
              className="w-[200px] h-[200px] rounded-full flex items-center justify-center transition-transform"
              style={{
                background: "radial-gradient(circle, var(--color-accent-light), var(--color-accent))",
                transform: `scale(${circleScale})`,
                transitionDuration: state === "breathing" ? "1000ms" : "300ms",
                transitionTimingFunction: "ease-in-out",
                opacity: state === "idle" ? 0.6 : 1,
              }}
            >
              <div className="text-center text-white">
                {state === "idle" && (
                  <span className="text-xl font-medium">breathe</span>
                )}
                {state === "breathing" && (
                  <>
                    <p className="text-2xl font-semibold">{PHASE_LABELS[breathPhase]}</p>
                    <p className="text-white/70 text-sm font-mono mt-1">
                      {formatTime(timeLeft)}
                    </p>
                  </>
                )}
                {state === "done" && (
                  <span className="text-xl font-medium">done.</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* ── Pattern display ── */}
      <FadeIn delay={100}>
        <div className="flex items-center gap-3 text-sm font-mono mb-6">
          <span
            className={`transition-colors ${
              state === "breathing" && breathPhase === "inhale"
                ? "text-accent font-semibold"
                : "text-muted"
            }`}
          >
            4s in
          </span>
          <span className="text-border">|</span>
          <span
            className={`transition-colors ${
              state === "breathing" && breathPhase === "hold"
                ? "text-accent font-semibold"
                : "text-muted"
            }`}
          >
            4s hold
          </span>
          <span className="text-border">|</span>
          <span
            className={`transition-colors ${
              state === "breathing" && breathPhase === "exhale"
                ? "text-accent font-semibold"
                : "text-muted"
            }`}
          >
            6s out
          </span>
        </div>
      </FadeIn>

      {/* ── Breath counter ── */}
      {state === "breathing" && breathCount > 0 && (
        <p className="text-muted text-xs mb-4 font-mono">
          {breathCount} breath{breathCount !== 1 ? "s" : ""}
        </p>
      )}

      {/* ── Duration selector ── */}
      {state === "idle" && (
        <FadeIn delay={150}>
          <div className="flex gap-3 mb-6">
            {DURATIONS.map((d, i) => (
              <button
                key={d.label}
                onClick={() => {
                  setSelectedDuration(i);
                  setTimeLeft(d.seconds);
                }}
                className={`px-5 py-2 rounded-pill text-sm font-medium transition-all ${
                  selectedDuration === i
                    ? "bg-accent text-white"
                    : "bg-card text-muted border border-border"
                }`}
                style={
                  selectedDuration !== i
                    ? { boxShadow: "var(--color-card-shadow)" }
                    : {}
                }
              >
                {d.label}
              </button>
            ))}
          </div>
        </FadeIn>
      )}

      {/* ── Action button ── */}
      <FadeIn delay={200}>
        {state === "idle" && (
          <button
            onClick={startBreathing}
            className="w-full max-w-[280px] bg-gradient-to-r from-accent to-accent-light text-white font-medium text-base py-4 rounded-btn transition-opacity hover:opacity-90"
          >
            begin
          </button>
        )}

        {state === "breathing" && (
          <button
            onClick={stopBreathing}
            className="w-full max-w-[280px] bg-card text-foreground font-medium text-base py-4 rounded-btn border border-border transition-colors hover:bg-border/50"
            style={{ boxShadow: "var(--color-card-shadow)" }}
          >
            stop
          </button>
        )}

        {state === "done" && (
          <div className="space-y-3 w-full max-w-[280px]">
            <button
              onClick={startBreathing}
              className="w-full bg-gradient-to-r from-accent to-accent-light text-white font-medium text-base py-4 rounded-btn transition-opacity hover:opacity-90"
            >
              again
            </button>
            <button
              onClick={() => {
                setState("idle");
                setTimeLeft(DURATIONS[selectedDuration].seconds);
                setTick(0);
                setBreathCount(0);
              }}
              className="w-full text-muted text-sm hover:text-foreground transition-colors py-2"
            >
              done
            </button>
          </div>
        )}
      </FadeIn>
    </div>
  );
}
