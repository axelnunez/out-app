"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Moon,
  Utensils,
  Dumbbell,
  User,
  Check,
  Music,
} from "lucide-react";
import { createClient } from "@/lib/supabase";
import { Ring } from "@/components/ring";
import { CoachMascot } from "@/components/coach-mascot";
import { FadeIn } from "@/components/fade-in";

const MOODS = [
  { emoji: "😣", label: "struggling", value: 1 },
  { emoji: "😔", label: "rough", value: 2 },
  { emoji: "😐", label: "okay", value: 3 },
  { emoji: "🙂", label: "good", value: 4 },
  { emoji: "😊", label: "great", value: 5 },
] as const;

type CheckIn = {
  mood: number | null;
  sleep: boolean;
  sleep_hours: number | null;
  eat: boolean;
  eat_quality: number | null;
  move: boolean;
  move_type: string | null;
  move_duration: number | null;
};

type UserProfile = {
  display_name: string | null;
  consecutive_checkins: number;
  is_pro: boolean;
};

function formatDate(): string {
  const now = new Date();
  return now
    .toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    })
    .toLowerCase();
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "good morning";
  if (h < 17) return "good afternoon";
  return "good evening";
}

function getCoachStatus(habitsComplete: number, mood: number | null): string {
  if (habitsComplete === 3 && mood) return "looking strong today.";
  if (habitsComplete > 0) return "keep going — you're building.";
  if (mood) return "start with your pillars.";
  return "let's check in.";
}

const CELEBRATION_MESSAGES = [
  "consistency is everything. proud of you.",
  "another day in the books. that matters.",
  "showing up is the hardest part — and you did it.",
  "small steps, big changes. keep going.",
];

function getCelebrationMessage(): string {
  return CELEBRATION_MESSAGES[
    Math.floor(Math.random() * CELEBRATION_MESSAGES.length)
  ];
}

export default function HomePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [existingCheckIn, setExistingCheckIn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationMsg] = useState(getCelebrationMessage);
  const [milestoneMsg, setMilestoneMsg] = useState<string | null>(null);

  const [checkIn, setCheckIn] = useState<CheckIn>({
    mood: null,
    sleep: false,
    sleep_hours: null,
    eat: false,
    eat_quality: null,
    move: false,
    move_type: null,
    move_duration: null,
  });

  // pro detail expansion states
  const [sleepExpanded, setSleepExpanded] = useState(false);
  const [eatExpanded, setEatExpanded] = useState(false);
  const [moveExpanded, setMoveExpanded] = useState(false);

  // load profile + existing check-in
  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setProfile({
          display_name: null,
          consecutive_checkins: 0,
          is_pro: false,
        });
        setLoading(false);
        return;
      }

      const [profileRes, checkInRes] = await Promise.all([
        supabase
          .from("users")
          .select("display_name, consecutive_checkins, is_pro")
          .eq("id", user.id)
          .single(),
        fetch("/api/check-in/today").then((r) => r.json()),
      ]);

      if (profileRes.data) {
        setProfile(profileRes.data);
      } else {
        setProfile({
          display_name: null,
          consecutive_checkins: 0,
          is_pro: false,
        });
      }

      if (checkInRes.check_in) {
        setExistingCheckIn(true);
        setSaved(true);
        setCheckIn({
          mood: checkInRes.check_in.mood,
          sleep: checkInRes.check_in.sleep,
          sleep_hours: checkInRes.check_in.sleep_hours,
          eat: checkInRes.check_in.eat,
          eat_quality: checkInRes.check_in.eat_quality,
          move: checkInRes.check_in.move,
          move_type: checkInRes.check_in.move_type,
          move_duration: checkInRes.check_in.move_duration,
        });
      }

      setLoading(false);
    }

    load();
  }, []);

  const habitsComplete = [checkIn.sleep, checkIn.eat, checkIn.move].filter(
    Boolean
  ).length;
  const wellnessPercent = Math.round(
    ((habitsComplete + (checkIn.mood ? 1 : 0)) / 4) * 100
  );

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(checkIn),
      });
      const data = await res.json();
      setSaved(true);
      setExistingCheckIn(true);

      // refresh streak from server after new check-in
      if (data.created) {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const { data: freshProfile } = await supabase
            .from("users")
            .select("display_name, consecutive_checkins, is_pro")
            .eq("id", user.id)
            .single();
          if (freshProfile) setProfile(freshProfile);
        }

        // show celebration for new check-ins
        setShowCelebration(true);
      }

      // show milestone toast if earned
      if (data.milestone && data.message) {
        setMilestoneMsg(data.message);
        setTimeout(() => setMilestoneMsg(null), 5000);
      }
    } catch {
      // silent fail
    }
    setSaving(false);
  }

  function toggleHabit(habit: "sleep" | "eat" | "move") {
    setSaved(false);
    setCheckIn((prev) => ({ ...prev, [habit]: !prev[habit] }));
  }

  if (loading) {
    return (
      <div className="p-section-gap space-y-4">
        <div className="skeleton h-8 w-40" />
        <div className="skeleton h-4 w-32" />
        <div className="skeleton h-24 w-full mt-6" />
        <div className="skeleton h-20 w-full" />
        <div className="skeleton h-20 w-full" />
        <div className="skeleton h-20 w-full" />
      </div>
    );
  }

  // ── Post check-in celebration ──
  if (showCelebration) {
    return (
      <div className="p-section-gap flex flex-col items-center justify-center min-h-[70vh]">
        <FadeIn delay={0}>
          <div className="bg-card rounded-card p-8 w-full" style={{ boxShadow: "var(--color-card-shadow)" }}>
            <div className="flex flex-col items-center text-center space-y-6">
              <Ring value={100} size={120} strokeWidth={8} color="var(--color-green)">
                <div className="text-center">
                  <span className="text-2xl font-bold text-foreground font-mono">
                    {profile?.consecutive_checkins ?? 1}
                  </span>
                  <p className="text-[10px] text-muted">
                    {(profile?.consecutive_checkins ?? 1) === 1 ? "day" : "days"}
                  </p>
                </div>
              </Ring>

              <CoachMascot size={56} mood="happy" speaking />

              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-foreground">checked in.</h2>
                <p className="text-muted text-sm leading-relaxed max-w-[260px]">
                  {celebrationMsg}
                </p>
              </div>

              {milestoneMsg && (
                <div className="bg-orange/10 border border-orange/30 rounded-btn px-4 py-3 w-full">
                  <p className="text-foreground text-sm font-medium">{milestoneMsg}</p>
                </div>
              )}

              <button
                onClick={() => setShowCelebration(false)}
                className="w-full bg-accent text-white text-base font-medium py-4 rounded-btn transition-colors hover:bg-accent-light"
              >
                done
              </button>
            </div>
          </div>
        </FadeIn>
      </div>
    );
  }

  return (
    <div className="p-section-gap pb-8">
      {/* ── Header ── */}
      <FadeIn delay={0}>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {getGreeting()},{" "}
              <span className="text-accent">{profile?.display_name || "there"}</span>.
            </h1>
            <div className="flex items-center gap-3 mt-1.5">
              <p className="text-muted text-sm">{formatDate()}</p>
              {(profile?.consecutive_checkins ?? 0) > 0 && (
                <span className="bg-orange/10 text-orange text-xs font-mono font-medium px-2.5 py-0.5 rounded-pill">
                  {profile?.consecutive_checkins} day streak
                </span>
              )}
            </div>
          </div>
          <Link
            href="/settings"
            className="w-10 h-10 rounded-full bg-card flex items-center justify-center transition-colors hover:bg-border"
            style={{ boxShadow: "var(--color-card-shadow)" }}
          >
            <User size={18} className="text-muted" />
          </Link>
        </div>
      </FadeIn>

      {/* ── Wellness Ring Card ── */}
      <FadeIn delay={50}>
        <div
          className="mt-6 bg-card rounded-card p-card-padding flex items-center gap-4"
          style={{ boxShadow: "var(--color-card-shadow)" }}
        >
          <Ring value={wellnessPercent} size={68} strokeWidth={5}>
            <span className="text-lg font-bold text-foreground font-mono">
              {wellnessPercent}
            </span>
          </Ring>
          <div className="flex-1 min-w-0">
            <p className="text-foreground text-sm font-medium">
              today&apos;s wellness
            </p>
            <p className="text-muted text-xs mt-0.5">
              {getCoachStatus(habitsComplete, checkIn.mood)}
            </p>
          </div>
          <CoachMascot
            size={38}
            mood={habitsComplete >= 2 ? "happy" : "thinking"}
          />
        </div>
      </FadeIn>

      {/* ── Mood check-in ── */}
      <FadeIn delay={100}>
        <div className="mt-6">
          <p className="text-foreground text-base font-medium mb-4">
            how are you doing?
          </p>
          <div className="flex justify-between gap-1">
            {MOODS.map((m) => (
              <button
                key={m.value}
                onClick={() => {
                  setSaved(false);
                  setCheckIn((prev) => ({ ...prev, mood: m.value }));
                }}
                className="flex flex-col items-center gap-1.5 transition-all duration-200"
                style={
                  checkIn.mood === m.value
                    ? { transform: "scale(1.06) translateY(-2px)" }
                    : {}
                }
              >
                <div
                  className={`w-14 h-14 rounded-full bg-card flex items-center justify-center transition-all duration-200 ${
                    checkIn.mood === m.value
                      ? "ring-2 ring-accent ring-offset-2 ring-offset-background"
                      : ""
                  }`}
                  style={{ boxShadow: "var(--color-card-shadow)" }}
                >
                  <span className="text-3xl">{m.emoji}</span>
                </div>
                <span
                  className={`text-[11px] transition-colors ${
                    checkIn.mood === m.value
                      ? "text-accent font-medium"
                      : "text-muted"
                  }`}
                >
                  {m.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </FadeIn>

      {/* ── Daily Pillars ── */}
      <FadeIn delay={150}>
        <div
          className="mt-6 bg-card rounded-card overflow-hidden"
          style={{ boxShadow: "var(--color-card-shadow)" }}
        >
          <div className="px-card-padding pt-card-padding pb-2">
            <p className="text-foreground text-base font-medium">
              daily pillars
            </p>
            <p className="text-muted text-xs mt-0.5">
              {habitsComplete}/3 complete
            </p>
          </div>

          {/* sleep */}
          <div
            className={`px-card-padding py-3.5 transition-colors duration-300 ${
              checkIn.sleep ? "bg-green/5" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    toggleHabit("sleep");
                    if (!checkIn.sleep && profile?.is_pro) setSleepExpanded(true);
                    else setSleepExpanded(false);
                  }}
                  className="relative flex-shrink-0"
                >
                  <div
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      checkIn.sleep
                        ? "bg-green border-green"
                        : "border-border bg-transparent"
                    }`}
                    style={
                      checkIn.sleep
                        ? { animation: "habitPop 0.3s ease" }
                        : {}
                    }
                  >
                    {checkIn.sleep && (
                      <Check size={14} className="text-white" strokeWidth={3} />
                    )}
                  </div>
                </button>
                <Moon size={18} className={checkIn.sleep ? "text-green" : "text-muted"} />
                <span className="text-foreground text-base">sleep</span>
              </div>
            </div>

            {/* pro: sleep hours */}
            {profile?.is_pro && checkIn.sleep && sleepExpanded && (
              <div className="mt-3 pt-3 border-t border-border ml-10">
                <label className="text-muted text-xs">
                  hours: {checkIn.sleep_hours ?? 8}
                </label>
                <input
                  type="range"
                  min={4}
                  max={12}
                  step={0.5}
                  value={checkIn.sleep_hours ?? 8}
                  onChange={(e) => {
                    setSaved(false);
                    setCheckIn((prev) => ({
                      ...prev,
                      sleep_hours: parseFloat(e.target.value),
                    }));
                  }}
                  className="w-full mt-1 accent-accent"
                />
                <div className="flex justify-between text-[10px] text-muted">
                  <span>4h</span>
                  <span>12h</span>
                </div>
              </div>
            )}
          </div>

          {/* eat */}
          <div
            className={`px-card-padding py-3.5 border-t border-border transition-colors duration-300 ${
              checkIn.eat ? "bg-green/5" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    toggleHabit("eat");
                    if (!checkIn.eat && profile?.is_pro) setEatExpanded(true);
                    else setEatExpanded(false);
                  }}
                  className="relative flex-shrink-0"
                >
                  <div
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      checkIn.eat
                        ? "bg-green border-green"
                        : "border-border bg-transparent"
                    }`}
                    style={
                      checkIn.eat ? { animation: "habitPop 0.3s ease" } : {}
                    }
                  >
                    {checkIn.eat && (
                      <Check size={14} className="text-white" strokeWidth={3} />
                    )}
                  </div>
                </button>
                <Utensils size={18} className={checkIn.eat ? "text-green" : "text-muted"} />
                <span className="text-foreground text-base">eat real</span>
              </div>
            </div>

            {/* pro: eat quality */}
            {profile?.is_pro && checkIn.eat && eatExpanded && (
              <div className="mt-3 pt-3 border-t border-border ml-10">
                <label className="text-muted text-xs">quality</label>
                <div className="flex gap-2 mt-2">
                  {[1, 2, 3, 4, 5].map((q) => (
                    <button
                      key={q}
                      onClick={() => {
                        setSaved(false);
                        setCheckIn((prev) => ({ ...prev, eat_quality: q }));
                      }}
                      className={`w-8 h-8 rounded-full transition-colors ${
                        (checkIn.eat_quality ?? 0) >= q
                          ? "bg-accent"
                          : "bg-border"
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* move */}
          <div
            className={`px-card-padding py-3.5 border-t border-border transition-colors duration-300 ${
              checkIn.move ? "bg-green/5" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    toggleHabit("move");
                    if (!checkIn.move && profile?.is_pro) setMoveExpanded(true);
                    else setMoveExpanded(false);
                  }}
                  className="relative flex-shrink-0"
                >
                  <div
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      checkIn.move
                        ? "bg-green border-green"
                        : "border-border bg-transparent"
                    }`}
                    style={
                      checkIn.move
                        ? { animation: "habitPop 0.3s ease" }
                        : {}
                    }
                  >
                    {checkIn.move && (
                      <Check size={14} className="text-white" strokeWidth={3} />
                    )}
                  </div>
                </button>
                <Dumbbell size={18} className={checkIn.move ? "text-green" : "text-muted"} />
                <span className="text-foreground text-base">move</span>
              </div>
            </div>

            {/* pro: move details */}
            {profile?.is_pro && checkIn.move && moveExpanded && (
              <div className="mt-3 pt-3 border-t border-border ml-10 space-y-3">
                <div>
                  <label className="text-muted text-xs">type</label>
                  <div className="flex gap-2 mt-2">
                    {["lift", "cardio", "walk", "sport"].map((t) => (
                      <button
                        key={t}
                        onClick={() => {
                          setSaved(false);
                          setCheckIn((prev) => ({ ...prev, move_type: t }));
                        }}
                        className={`px-3 py-1.5 rounded-pill text-xs transition-colors ${
                          checkIn.move_type === t
                            ? "bg-accent text-white"
                            : "bg-border text-muted"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-muted text-xs">
                    duration: {checkIn.move_duration ?? 30} min
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={120}
                    step={5}
                    value={checkIn.move_duration ?? 30}
                    onChange={(e) => {
                      setSaved(false);
                      setCheckIn((prev) => ({
                        ...prev,
                        move_duration: parseInt(e.target.value),
                      }));
                    }}
                    className="w-full mt-1 accent-accent"
                  />
                  <div className="flex justify-between text-[10px] text-muted">
                    <span>5m</span>
                    <span>120m</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </FadeIn>

      {/* ── Check-in button ── */}
      <FadeIn delay={200}>
        <button
          onClick={handleSave}
          disabled={saving || (saved && existingCheckIn)}
          className={`mt-6 w-full text-base font-medium py-4 rounded-btn transition-all flex items-center justify-center gap-2 ${
            saved
              ? "bg-green text-white"
              : saving || (!checkIn.mood && habitsComplete === 0)
              ? "bg-border text-muted cursor-not-allowed"
              : "bg-gradient-to-r from-accent to-accent-light text-white hover:opacity-90"
          } disabled:cursor-not-allowed`}
        >
          {saving ? (
            "saving..."
          ) : saved ? (
            <>
              <Check size={18} />
              checked in
            </>
          ) : existingCheckIn ? (
            "update"
          ) : (
            "check in"
          )}
        </button>
      </FadeIn>

      {/* ── Completion feedback ── */}
      <div className="mt-2 h-5">
        {habitsComplete === 3 && !saved && (
          <p className="text-green text-sm font-medium text-center">
            all three. solid.
          </p>
        )}
        {habitsComplete > 0 && habitsComplete < 3 && !saved && (
          <p className="text-muted text-sm text-center">
            {habitsComplete} out of 3. that counts.
          </p>
        )}
      </div>

      {/* ── Music link card ── */}
      <FadeIn delay={250}>
        <Link
          href="/music"
          className="mt-4 bg-card rounded-card p-card-padding flex items-center gap-3 transition-colors hover:bg-border/50 block"
          style={{ boxShadow: "var(--color-card-shadow)" }}
        >
          <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
            <Music size={18} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-foreground text-sm font-medium">your song today</p>
            <p className="text-muted text-xs">music for your mood</p>
          </div>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-muted"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>
      </FadeIn>

      {/* ── Milestone toast ── */}
      {milestoneMsg && (
        <FadeIn delay={0}>
          <div className="mt-4 bg-orange/10 border border-orange/30 rounded-btn p-4 text-center">
            <p className="text-foreground text-sm font-medium">{milestoneMsg}</p>
          </div>
        </FadeIn>
      )}

      {/* ── Privacy footer ── */}
      <FadeIn delay={300}>
        <p className="mt-6 text-muted text-xs text-center">
          your check-in is private. only you see this.
        </p>
      </FadeIn>
    </div>
  );
}
