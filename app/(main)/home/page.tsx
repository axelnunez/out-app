"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Moon,
  Utensils,
  Dumbbell,
  User,
  Check,
  ChevronRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase";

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

export default function HomePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [existingCheckIn, setExistingCheckIn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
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

  return (
    <div className="p-section-gap">
      {/* header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-navy">
            hey {profile?.display_name || "there"}.
          </h1>
          <p className="text-gray text-sm mt-1">{formatDate()}</p>
        </div>
        <div className="flex items-center gap-3">
          {/* independence score placeholder */}
          <div className="w-10 h-10 rounded-full border-2 border-navy flex items-center justify-center">
            <span className="text-navy text-xs font-semibold">0</span>
          </div>
          <Link
            href="/settings"
            className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center transition-colors hover:bg-light-gray"
          >
            <User size={18} className="text-navy" />
          </Link>
        </div>
      </div>

      {/* mood check-in */}
      <div className="mt-section-gap">
        <p className="text-navy text-base font-medium mb-4">
          how are you doing?
        </p>
        <div className="flex justify-between">
          {MOODS.map((m) => (
            <button
              key={m.value}
              onClick={() => {
                setSaved(false);
                setCheckIn((prev) => ({ ...prev, mood: m.value }));
              }}
              className="flex flex-col items-center gap-1.5 transition-transform"
            >
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                  checkIn.mood === m.value
                    ? "ring-2 ring-blue ring-offset-2 ring-offset-light-gray scale-110"
                    : ""
                }`}
              >
                <span className="text-3xl">{m.emoji}</span>
              </div>
              <span
                className={`text-[11px] ${
                  checkIn.mood === m.value
                    ? "text-blue font-medium"
                    : "text-gray"
                }`}
              >
                {m.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* habit cards */}
      <div className="mt-section-gap space-y-3">
        {/* sleep */}
        <div
          className={`bg-white rounded-xl shadow-sm p-card-padding transition-all ${
            checkIn.sleep ? "border-l-[3px] border-green" : ""
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Moon size={20} className="text-navy" />
              <span className="text-navy text-base">sleep</span>
            </div>
            <button
              onClick={() => {
                toggleHabit("sleep");
                if (!checkIn.sleep && profile?.is_pro) setSleepExpanded(true);
                else setSleepExpanded(false);
              }}
              className={`w-12 h-7 rounded-full transition-colors flex items-center ${
                checkIn.sleep
                  ? "bg-green justify-end"
                  : "bg-gray/30 justify-start"
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white mx-1 shadow-sm" />
            </button>
          </div>

          {/* pro: sleep hours */}
          {profile?.is_pro && checkIn.sleep && sleepExpanded && (
            <div className="mt-4 pt-3 border-t border-light-gray">
              <label className="text-gray text-xs">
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
                className="w-full mt-1 accent-blue"
              />
              <div className="flex justify-between text-[10px] text-gray">
                <span>4h</span>
                <span>12h</span>
              </div>
            </div>
          )}
        </div>

        {/* eat */}
        <div
          className={`bg-white rounded-xl shadow-sm p-card-padding transition-all ${
            checkIn.eat ? "border-l-[3px] border-green" : ""
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Utensils size={20} className="text-navy" />
              <span className="text-navy text-base">eat real</span>
            </div>
            <button
              onClick={() => {
                toggleHabit("eat");
                if (!checkIn.eat && profile?.is_pro) setEatExpanded(true);
                else setEatExpanded(false);
              }}
              className={`w-12 h-7 rounded-full transition-colors flex items-center ${
                checkIn.eat
                  ? "bg-green justify-end"
                  : "bg-gray/30 justify-start"
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white mx-1 shadow-sm" />
            </button>
          </div>

          {/* pro: eat quality */}
          {profile?.is_pro && checkIn.eat && eatExpanded && (
            <div className="mt-4 pt-3 border-t border-light-gray">
              <label className="text-gray text-xs">quality</label>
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
                        ? "bg-blue"
                        : "bg-gray/20"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* move */}
        <div
          className={`bg-white rounded-xl shadow-sm p-card-padding transition-all ${
            checkIn.move ? "border-l-[3px] border-green" : ""
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Dumbbell size={20} className="text-navy" />
              <span className="text-navy text-base">move</span>
            </div>
            <button
              onClick={() => {
                toggleHabit("move");
                if (!checkIn.move && profile?.is_pro) setMoveExpanded(true);
                else setMoveExpanded(false);
              }}
              className={`w-12 h-7 rounded-full transition-colors flex items-center ${
                checkIn.move
                  ? "bg-green justify-end"
                  : "bg-gray/30 justify-start"
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white mx-1 shadow-sm" />
            </button>
          </div>

          {/* pro: move details */}
          {profile?.is_pro && checkIn.move && moveExpanded && (
            <div className="mt-4 pt-3 border-t border-light-gray space-y-3">
              <div>
                <label className="text-gray text-xs">type</label>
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
                          ? "bg-blue text-white"
                          : "bg-gray/10 text-gray"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-gray text-xs">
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
                  className="w-full mt-1 accent-blue"
                />
                <div className="flex justify-between text-[10px] text-gray">
                  <span>5m</span>
                  <span>120m</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* completion feedback */}
      <div className="mt-3 h-6">
        {habitsComplete === 3 && (
          <p className="text-green text-sm font-medium text-center">
            all three. solid.
          </p>
        )}
        {habitsComplete > 0 && habitsComplete < 3 && (
          <p className="text-gray text-sm text-center">
            {habitsComplete} out of 3. that counts.
          </p>
        )}
      </div>

      {/* save button */}
      <button
        onClick={handleSave}
        disabled={saving || (saved && existingCheckIn)}
        className={`mt-4 w-full text-base font-medium py-4 rounded-btn transition-all flex items-center justify-center gap-2 ${
          saved
            ? "bg-green text-white"
            : "bg-blue text-white hover:bg-blue/90"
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

      {/* below check-in */}
      <div className="mt-section-gap space-y-4">
        <Link
          href="/coach"
          className="flex items-center gap-1 text-blue text-sm font-medium transition-colors hover:text-blue/80"
        >
          talk to your coach
          <ChevronRight size={16} />
        </Link>

        {(profile?.consecutive_checkins ?? 0) > 0 && (
          <p className="text-navy text-sm font-semibold">
            🔥 day {profile?.consecutive_checkins}
          </p>
        )}

        {milestoneMsg && (
          <div className="bg-amber/10 border border-amber/30 rounded-xl p-4 text-center">
            <p className="text-navy text-sm font-medium">{milestoneMsg}</p>
          </div>
        )}

        <p className="text-gray text-xs">
          your check-in is private. only you see this.
        </p>
      </div>
    </div>
  );
}
