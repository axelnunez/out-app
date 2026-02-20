"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { CoachMascot } from "@/components/coach-mascot";
import { BreathingOrb } from "@/components/breathing-orb";
import { useTheme } from "@/components/theme-provider";

const DURATIONS = [
  { label: "1 min", seconds: 60 },
  { label: "3 min", seconds: 180 },
  { label: "5 min", seconds: 300 },
];

// 4-4-6 breathing pattern (14s total cycle)
const CYCLE = { inhale: 4, hold: 4, exhale: 6 };
const CYCLE_TOTAL = CYCLE.inhale + CYCLE.hold + CYCLE.exhale;

type BreathPhase = "inhale" | "hold" | "exhale";

function getPhaseFromTick(tick: number): {
  phase: BreathPhase;
  secondsInPhase: number;
} {
  const pos = tick % CYCLE_TOTAL;
  if (pos < CYCLE.inhale) {
    return { phase: "inhale", secondsInPhase: pos };
  }
  if (pos < CYCLE.inhale + CYCLE.hold) {
    return { phase: "hold", secondsInPhase: pos - CYCLE.inhale };
  }
  return {
    phase: "exhale",
    secondsInPhase: pos - CYCLE.inhale - CYCLE.hold,
  };
}

function getCircleScale(phase: BreathPhase, secondsInPhase: number): number {
  switch (phase) {
    case "inhale": {
      const progress = secondsInPhase / CYCLE.inhale;
      return 0.75 + progress * 0.5;
    }
    case "hold":
      return 1.25;
    case "exhale": {
      const progress = secondsInPhase / CYCLE.exhale;
      return 1.25 - progress * 0.5;
    }
  }
}

const PHASE_LABELS: Record<BreathPhase, string> = {
  inhale: "breathe in",
  hold: "hold",
  exhale: "breathe out",
};

// panda coaching per phase
const PANDA_GUIDANCE: Record<BreathPhase, string[]> = {
  inhale: [
    "breathe in slowly through your nose...",
    "fill your lungs completely...",
    "draw the air deep into your belly...",
  ],
  hold: [
    "good, hold it right there.",
    "feel the stillness.",
    "you're doing great. stay here.",
  ],
  exhale: [
    "now let it all go...",
    "release everything slowly...",
    "breathe out through your mouth...",
  ],
};

// light mode backgrounds with animated gradients
const LIGHT_BACKGROUNDS: Record<BreathPhase, { background: string; animation: string }> = {
  inhale: {
    background: "linear-gradient(170deg, #e8f4f8 0%, #d0ebf5 25%, #b8e0f0 50%, #d0ebf5 75%, #e0e8f5 100%)",
    animation: "breatheInhaleLight 4s ease-in-out forwards",
  },
  hold: {
    background: "linear-gradient(170deg, #e0edf5 0%, #d5e0f0 25%, #cdd0eb 50%, #d5e0f0 75%, #ddd8ef 100%)",
    animation: "breatheHoldLight 4s ease-in-out infinite",
  },
  exhale: {
    background: "linear-gradient(170deg, #e5f0f5 0%, #d8e6f0 25%, #d0dceb 50%, #d8e6f0 75%, #dfe0ee 100%)",
    animation: "breatheExhaleLight 6s ease-in-out forwards",
  },
};

// dark mode backgrounds with animated gradients
const DARK_BACKGROUNDS: Record<BreathPhase, { background: string; animation: string }> = {
  inhale: {
    background: "linear-gradient(170deg, #0a0e1a 0%, #0d1b2a 25%, #10203a 50%, #0d1b2a 75%, #1a1040 100%)",
    animation: "breatheInhaleDark 4s ease-in-out forwards",
  },
  hold: {
    background: "linear-gradient(170deg, #0d1025 0%, #151a3a 25%, #1a1845 50%, #151a3a 75%, #1a0e30 100%)",
    animation: "breatheHoldDark 4s ease-in-out infinite",
  },
  exhale: {
    background: "linear-gradient(170deg, #080c18 0%, #0e1428 25%, #101835 50%, #0e1428 75%, #121030 100%)",
    animation: "breatheExhaleDark 6s ease-in-out forwards",
  },
};

export default function BreathePage() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [selectedDuration, setSelectedDuration] = useState(1);
  const [state, setState] = useState<"idle" | "breathing" | "done">("idle");
  const [timeLeft, setTimeLeft] = useState(DURATIONS[1].seconds);
  const [tick, setTick] = useState(0);
  const [breathCount, setBreathCount] = useState(0);
  const [phaseOpacity, setPhaseOpacity] = useState(1);
  const [guidanceIndex, setGuidanceIndex] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const oscRef = useRef<OscillatorNode[]>([]);
  const prevPhaseRef = useRef<BreathPhase>("inhale");

  const cleanup = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  // fade phase label on phase change + cycle guidance text
  useEffect(() => {
    if (state !== "breathing") return;
    const { phase } = getPhaseFromTick(tick);
    if (phase !== prevPhaseRef.current) {
      setPhaseOpacity(0);
      // pick random guidance for this phase
      const options = PANDA_GUIDANCE[phase];
      setGuidanceIndex(Math.floor(Math.random() * options.length));
      const timer = setTimeout(() => setPhaseOpacity(1), 150);
      prevPhaseRef.current = phase;

      // haptic feedback on phase change
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(50);
      }

      return () => clearTimeout(timer);
    }
  }, [tick, state]);

  function startAmbient() {
    try {
      const ctx = new AudioContext();
      audioRef.current = ctx;

      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(ctx.destination);
      gainRef.current = gain;

      const frequencies = [174, 261.63, 329.63];
      const oscillators: OscillatorNode[] = [];

      frequencies.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;

        const oscGain = ctx.createGain();
        oscGain.gain.value = i === 0 ? 0.15 : 0.05;
        osc.connect(oscGain);
        oscGain.connect(gain);
        osc.start();
        oscillators.push(osc);
      });

      oscRef.current = oscillators;
      gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 2);
    } catch {
      // Web Audio API not available
    }
  }

  function stopAmbient() {
    if (gainRef.current && audioRef.current) {
      try {
        gainRef.current.gain.linearRampToValueAtTime(
          0,
          audioRef.current.currentTime + 1.5
        );
        setTimeout(() => {
          oscRef.current.forEach((osc) => {
            try { osc.stop(); } catch { /* already stopped */ }
          });
          try { audioRef.current?.close(); } catch { /* already closed */ }
          audioRef.current = null;
          gainRef.current = null;
          oscRef.current = [];
        }, 2000);
      } catch {
        audioRef.current = null;
        gainRef.current = null;
        oscRef.current = [];
      }
    }
  }

  function startBreathing() {
    const duration = DURATIONS[selectedDuration].seconds;
    setTimeLeft(duration);
    setTick(0);
    setBreathCount(0);
    setGuidanceIndex(0);
    setState("breathing");
    prevPhaseRef.current = "inhale";

    startAmbient();

    let elapsed = 0;

    intervalRef.current = setInterval(() => {
      elapsed += 1;
      setTick(elapsed);

      if (elapsed > 0 && elapsed % CYCLE_TOTAL === 0) {
        setBreathCount((prev) => prev + 1);
      }

      const remaining = duration - elapsed;
      setTimeLeft(remaining);

      if (remaining <= 0) {
        cleanup();
        stopAmbient();
        setState("done");
      }
    }, 1000);
  }

  function stopBreathing() {
    cleanup();
    stopAmbient();
    setState("idle");
    setTimeLeft(DURATIONS[selectedDuration].seconds);
    setTick(0);
  }

  useEffect(() => {
    return () => {
      cleanup();
      stopAmbient();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleanup]);

  function formatTime(seconds: number) {
    const m = Math.floor(Math.max(0, seconds) / 60);
    const s = Math.max(0, seconds) % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  const { phase: breathPhase, secondsInPhase } = getPhaseFromTick(tick);
  const circleScale =
    state === "breathing" ? getCircleScale(breathPhase, secondsInPhase) : 1;

  // text font size scales with orb: 18px at 0.75 → 26px at 1.25
  const textScale = state === "breathing" ? 18 + (circleScale - 0.75) * 16 : 20;

  const backgrounds = isDark ? DARK_BACKGROUNDS : LIGHT_BACKGROUNDS;
  const bgStyle =
    state === "breathing"
      ? backgrounds[breathPhase]
      : {
          background: isDark
            ? "linear-gradient(170deg, #0a0e1a 0%, #0d1828 40%, #121030 100%)"
            : "linear-gradient(170deg, #e8f4f8 0%, #ddedf5 40%, #e2e4f0 100%)",
          animation: "none",
        };

  // text colors adapt to theme
  const textSecondary = isDark ? "text-white/60" : "text-muted";
  const textDim = isDark ? "text-white/30" : "text-muted/40";

  const pandaMood: "happy" | "thinking" | "calm" =
    breathPhase === "hold" ? "thinking" : breathPhase === "exhale" ? "calm" : "happy";

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col items-center overflow-hidden"
      style={{
        background: bgStyle.background,
        backgroundSize: "200% 200%",
        animation: bgStyle.animation,
        transition: "background 2s ease",
      }}
    >
      {/* top section — panda guidance */}
      <div className="pt-14 pb-4 flex flex-col items-center text-center px-6">
        <div
          className="transition-opacity duration-500"
          style={{ opacity: state === "breathing" ? 0.85 : 1 }}
        >
          <CoachMascot
            size={state === "breathing" ? 44 : 56}
            mood={state === "breathing" ? pandaMood : "happy"}
            speaking={state === "breathing"}
          />
        </div>
        <p
          className={`${textSecondary} text-sm mt-3 max-w-[280px] leading-relaxed transition-opacity duration-300`}
          style={{ opacity: phaseOpacity }}
        >
          {state === "idle" && "take a moment. just breathe."}
          {state === "breathing" &&
            PANDA_GUIDANCE[breathPhase][guidanceIndex]}
          {state === "done" && "nice work. you showed up for yourself."}
        </p>
      </div>

      {/* center — breathing orb */}
      <div className="flex-1 flex items-center justify-center relative">
        <BreathingOrb
          phase={breathPhase}
          scale={circleScale}
          active={state === "breathing"}
        />

        {/* overlaid text on orb — scales with the orb */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
          style={{
            transform: state === "breathing" ? `scale(${circleScale * 0.85})` : "scale(1)",
            transition: state === "breathing" ? "transform 1000ms ease-in-out" : "transform 300ms ease",
          }}
        >
          {state === "idle" && (
            <span className={`${isDark ? "text-white/80" : "text-accent"} text-lg font-medium`}>
              breathe
            </span>
          )}
          {state === "breathing" && (
            <div className="text-center">
              <p
                className={`${isDark ? "text-white" : "text-white"} font-semibold transition-opacity duration-300`}
                style={{
                  opacity: phaseOpacity,
                  fontSize: `${textScale}px`,
                  transition: "opacity 300ms, font-size 1000ms ease-in-out",
                }}
              >
                {PHASE_LABELS[breathPhase]}
              </p>
              <p
                className={`${isDark ? "text-white/40" : "text-white/60"} text-sm font-mono mt-2`}
              >
                {formatTime(timeLeft)}
              </p>
            </div>
          )}
          {state === "done" && (
            <span className={`${isDark ? "text-white/80" : "text-accent"} text-lg font-medium`}>
              done.
            </span>
          )}
        </div>
      </div>

      {/* breath counter */}
      {state === "breathing" && breathCount > 0 && (
        <p className={`${textDim} text-xs font-mono mb-2`}>
          {breathCount} breath{breathCount !== 1 ? "s" : ""}
        </p>
      )}

      {/* bottom section — controls */}
      <div className="pb-28 flex flex-col items-center gap-4 px-6 w-full max-w-sm">
        {/* duration selector (idle only) */}
        {state === "idle" && (
          <div className="flex gap-3 mb-2">
            {DURATIONS.map((d, i) => (
              <button
                key={d.label}
                onClick={() => {
                  setSelectedDuration(i);
                  setTimeLeft(d.seconds);
                }}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedDuration === i
                    ? isDark
                      ? "bg-white/15 text-white border border-white/30"
                      : "bg-accent/15 text-accent border border-accent/30"
                    : isDark
                      ? "text-white/40 border border-white/10"
                      : "text-muted border border-border"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        )}

        {/* action buttons */}
        {state === "idle" && (
          <button
            onClick={startBreathing}
            className="w-full py-4 rounded-2xl text-white font-medium text-base transition-all hover:opacity-90"
            style={{
              background:
                "linear-gradient(135deg, rgba(0,170,204,0.8) 0%, rgba(0,136,170,0.6) 100%)",
              boxShadow: "0 4px 24px rgba(0,170,204,0.3)",
            }}
          >
            begin
          </button>
        )}

        {state === "breathing" && (
          <button
            onClick={stopBreathing}
            className={`w-full py-4 rounded-2xl font-medium text-base border transition-colors ${
              isDark
                ? "text-white/60 border-white/10 hover:text-white/80 hover:border-white/20"
                : "text-muted border-border hover:text-foreground hover:border-accent/30"
            }`}
          >
            stop
          </button>
        )}

        {state === "done" && (
          <div className="space-y-3 w-full">
            <button
              onClick={startBreathing}
              className="w-full py-4 rounded-2xl text-white font-medium text-base transition-all hover:opacity-90"
              style={{
                background:
                  "linear-gradient(135deg, rgba(0,170,204,0.8) 0%, rgba(0,136,170,0.6) 100%)",
                boxShadow: "0 4px 24px rgba(0,170,204,0.3)",
              }}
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
              className={`w-full text-sm py-2 transition-colors ${
                isDark
                  ? "text-white/40 hover:text-white/60"
                  : "text-muted hover:text-foreground"
              }`}
            >
              done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
