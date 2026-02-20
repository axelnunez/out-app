"use client";

import { useState, useEffect } from "react";
import { CoachMascot } from "@/components/coach-mascot";

const STEPS = [
  {
    tab: "home",
    title: "welcome to out",
    message: "this is your daily check-in. tell me how you're feeling and track your habits.",
    tabIndex: 0,
  },
  {
    tab: "breathe",
    title: "breathe",
    message: "when things get heavy, come here. guided breathing to bring you back to center.",
    tabIndex: 1,
  },
  {
    tab: "coach",
    title: "your coach",
    message: "that's me! i'm here whenever you need to talk. no judgment, just real talk.",
    tabIndex: 2,
  },
  {
    tab: "crew",
    title: "your crew",
    message: "invite your people. check in on each other. you don't have to do this alone.",
    tabIndex: 3,
  },
  {
    tab: "stats",
    title: "your journey",
    message: "track your progress over time. small steps add up to big changes.",
    tabIndex: 4,
  },
] as const;

export function WelcomeGuide() {
  const [step, setStep] = useState(-1); // -1 = not shown
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const seen = localStorage.getItem("out-welcome-seen");
    if (!seen) {
      // slight delay so the page finishes mounting
      const timer = setTimeout(() => {
        setStep(0);
        setVisible(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, []);

  function handleNext() {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      handleDismiss();
    }
  }

  function handleDismiss() {
    setVisible(false);
    localStorage.setItem("out-welcome-seen", "true");
    setTimeout(() => setStep(-1), 300);
  }

  if (step === -1) return null;

  const current = STEPS[step];

  return (
    <div
      className={`fixed inset-0 z-[100] transition-opacity duration-300 ${
        visible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/60" />

      {/* spotlight on nav tab */}
      <div
        className="absolute bottom-0 left-0 right-0 z-10"
        style={{ height: 80 }}
      >
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
          {STEPS.map((s, i) => (
            <div
              key={s.tab}
              className={`w-14 h-14 rounded-full transition-all duration-300 ${
                i === step
                  ? "bg-accent/20 ring-2 ring-accent ring-offset-2 ring-offset-black/60 scale-110"
                  : ""
              }`}
            />
          ))}
        </div>
      </div>

      {/* tooltip card */}
      <div className="absolute bottom-28 left-4 right-4 z-20 max-w-sm mx-auto">
        <div
          className="bg-card rounded-2xl p-5 shadow-xl"
          style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.3)" }}
        >
          <div className="flex items-start gap-3">
            <CoachMascot
              size={44}
              mood={step === 2 ? "happy" : "happy"}
              className="flex-shrink-0 mt-0.5"
            />
            <div className="flex-1 min-w-0">
              <p className="text-foreground text-sm font-bold">{current.title}</p>
              <p className="text-muted text-sm mt-1 leading-relaxed">
                {current.message}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4">
            {/* progress dots */}
            <div className="flex gap-1.5">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === step
                      ? "w-4 bg-accent"
                      : i < step
                        ? "w-1.5 bg-accent/40"
                        : "w-1.5 bg-border"
                  }`}
                />
              ))}
            </div>

            <div className="flex gap-2">
              {step < STEPS.length - 1 && (
                <button
                  onClick={handleDismiss}
                  className="text-muted text-xs px-3 py-1.5 hover:text-foreground transition-colors"
                >
                  skip
                </button>
              )}
              <button
                onClick={handleNext}
                className="bg-accent text-white text-xs font-medium px-4 py-1.5 rounded-btn transition-colors hover:bg-accent-light"
              >
                {step < STEPS.length - 1 ? "next" : "let's go!"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
