"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { CoachMascot } from "@/components/coach-mascot";
import { BreathingOrb } from "@/components/breathing-orb";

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

// background gradients per phase — subtle hue shifts like Headspace
const PHASE_BACKGROUNDS: Record<BreathPhase, string> = {
  inhale: "linear-gradient(170deg, #0a0e1a 0%, #0d1b2a 40%, #1a1040 100%)",
  hold: "linear-gradient(170deg, #0d1025 0%, #151a3a 40%, #1a0e30 100%)",
  exhale: "linear-gradient(170deg, #080c18 0%, #0e1428 40%, #121030 100%)",
};

export default function BreathePage() {
  const [selectedDuration, setSelectedDuration] = useState(1);
  const [state, setState] = useState<"idle" | "breathing" | "done">("idle");
  const [timeLeft, setTimeLeft] = useState(DURATIONS[1].seconds);
  const [tick, setTick] = useState(0);
  const [breathCount, setBreathCount] = useState(0);
  const [phaseOpacity, setPhaseOpacity] = useState(1);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const oscRef = useRef<OscillatorNode[]>([]);
  const prevPhaseRef = useRef<BreathPhase>("inhale");

  const cleanup = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  // fade phase label on phase change
  useEffect(() => {
    if (state !== "breathing") return;
    const { phase } = getPhaseFromTick(tick);
    if (phase !== prevPhaseRef.current) {
      setPhaseOpacity(0);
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

      // layered drones for ambient bowl-like sound
      const frequencies = [174, 261.63, 329.63]; // sub bass + C4 + E4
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

      // fade in
      gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 2);
    } catch {
      // Web Audio API not available — silent fallback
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
            try {
              osc.stop();
            } catch {
              /* already stopped */
            }
          });
          try {
            audioRef.current?.close();
          } catch {
            /* already closed */
          }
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

  const bgGradient =
    state === "breathing"
      ? PHASE_BACKGROUNDS[breathPhase]
      : "linear-gradient(170deg, #0a0e1a 0%, #0d1828 40%, #121030 100%)";

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col items-center overflow-hidden"
      style={{
        background: bgGradient,
        transition: "background 2s ease",
      }}
    >
      {/* top section — mascot + encouragement */}
      <div className="pt-14 pb-4 flex flex-col items-center text-center px-6">
        <div
          className="transition-opacity duration-500"
          style={{ opacity: state === "breathing" ? 0.7 : 1 }}
        >
          <CoachMascot
            size={state === "breathing" ? 40 : 52}
            mood={state === "breathing" ? "happy" : "thinking"}
            speaking={state === "breathing"}
          />
        </div>
        <p className="text-white/60 text-sm mt-3 max-w-[260px] leading-relaxed">
          {state === "idle" && "take a moment. just breathe."}
          {state === "breathing" && (
            <span
              className="transition-opacity duration-300"
              style={{ opacity: phaseOpacity }}
            >
              {breathPhase === "inhale" && "fill your lungs slowly."}
              {breathPhase === "hold" && "hold it right there."}
              {breathPhase === "exhale" && "let everything go."}
            </span>
          )}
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

        {/* overlaid text on orb */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          {state === "idle" && (
            <span className="text-white/80 text-lg font-medium">breathe</span>
          )}
          {state === "breathing" && (
            <div className="text-center">
              <p
                className="text-white text-2xl font-semibold transition-opacity duration-300"
                style={{ opacity: phaseOpacity }}
              >
                {PHASE_LABELS[breathPhase]}
              </p>
              <p className="text-white/40 text-sm font-mono mt-2">
                {formatTime(timeLeft)}
              </p>
            </div>
          )}
          {state === "done" && (
            <span className="text-white/80 text-lg font-medium">done.</span>
          )}
        </div>
      </div>

      {/* breath counter */}
      {state === "breathing" && breathCount > 0 && (
        <p className="text-white/30 text-xs font-mono mb-2">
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
                    ? "bg-white/15 text-white border border-white/30"
                    : "text-white/40 border border-white/10"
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
            className="w-full py-4 rounded-2xl text-white/60 font-medium text-base border border-white/10 transition-colors hover:text-white/80 hover:border-white/20"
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
              className="w-full text-white/40 text-sm hover:text-white/60 transition-colors py-2"
            >
              done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
