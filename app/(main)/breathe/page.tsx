"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

const DURATIONS = [
  { label: "1 min", seconds: 60 },
  { label: "3 min", seconds: 180 },
  { label: "5 min", seconds: 300 },
];


export default function BreathePage() {
  const router = useRouter();
  const [selectedDuration, setSelectedDuration] = useState(1); // index, default 3 min
  const [phase, setPhase] = useState<"idle" | "breathing" | "done">("idle");
  const [timeLeft, setTimeLeft] = useState(DURATIONS[1].seconds);
  const [breathingIn, setBreathingIn] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const breathRef = useRef<NodeJS.Timeout | null>(null);

  const cleanup = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (breathRef.current) clearInterval(breathRef.current);
  }, []);

  function startBreathing() {
    const duration = DURATIONS[selectedDuration].seconds;
    setTimeLeft(duration);
    setPhase("breathing");
    setBreathingIn(true);

    // countdown timer
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          cleanup();
          setPhase("done");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // breathing cycle: toggle every 4 seconds
    breathRef.current = setInterval(() => {
      setBreathingIn((prev) => !prev);
    }, 4000);
  }

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  function formatTime(seconds: number) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  return (
    <div className="fixed inset-0 bg-navy z-[100] flex flex-col items-center justify-center">
      {/* back button */}
      <button
        onClick={() => {
          cleanup();
          router.back();
        }}
        className="absolute top-12 left-6 text-white/60 hover:text-white transition-colors"
      >
        <ArrowLeft size={24} />
      </button>

      {phase === "idle" && (
        <>
          {/* duration selector */}
          <div className="flex gap-3 mb-16">
            {DURATIONS.map((d, i) => (
              <button
                key={d.label}
                onClick={() => {
                  setSelectedDuration(i);
                  setTimeLeft(d.seconds);
                }}
                className={`px-5 py-2 rounded-pill text-sm font-medium transition-colors ${
                  selectedDuration === i
                    ? "bg-white text-navy"
                    : "bg-white/10 text-white/60"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* static circle */}
          <div className="w-32 h-32 rounded-full border-2 border-white/20 flex items-center justify-center mb-12">
            <div className="w-20 h-20 rounded-full bg-white/10" />
          </div>

          {/* start button */}
          <button
            onClick={startBreathing}
            className="bg-white text-navy font-medium text-base px-10 py-3 rounded-btn transition-colors hover:bg-white/90"
          >
            begin
          </button>
        </>
      )}

      {phase === "breathing" && (
        <>
          {/* timer */}
          <p className="text-white/40 text-sm mb-12 tabular-nums">
            {formatTime(timeLeft)}
          </p>

          {/* breathing circle */}
          <div
            className="rounded-full bg-white/10 border-2 border-white/30 transition-transform ease-in-out"
            style={{
              width: 120,
              height: 120,
              transform: breathingIn ? "scale(1.8)" : "scale(1.0)",
              transitionDuration: "4000ms",
            }}
          />

          {/* instruction */}
          <p className="text-white text-lg font-medium mt-12 transition-opacity duration-500">
            {breathingIn ? "breathe in..." : "breathe out..."}
          </p>
        </>
      )}

      {phase === "done" && (
        <>
          <p className="text-white text-xl font-medium mb-3">
            done.
          </p>
          <p className="text-white/60 text-base mb-12">
            how do you feel?
          </p>

          <button
            onClick={() => router.back()}
            className="bg-white text-navy font-medium text-base px-10 py-3 rounded-btn transition-colors hover:bg-white/90"
          >
            close
          </button>
        </>
      )}
    </div>
  );
}
