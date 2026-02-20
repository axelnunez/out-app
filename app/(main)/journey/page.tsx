"use client";

import { useState, useEffect, useCallback } from "react";
import { Lock, Moon, UtensilsCrossed, Footprints } from "lucide-react";
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Area,
  AreaChart,
} from "recharts";
import { createClient } from "@/lib/supabase";
import { Ring } from "@/components/ring";
import { CoachMascot } from "@/components/coach-mascot";
import { FadeIn } from "@/components/fade-in";
import { EmptyStateIllustration } from "@/components/empty-state-illustration";

type Range = "7" | "30" | "90" | "all";

type Stats = {
  total_checkins: number;
  avg_habit_rate: number;
  current_streak: number;
  best_streak: number;
  mood_data: { date: string; mood: number }[];
  habit_data: { date: string; sleep: boolean; eat: boolean; move: boolean }[];
};

type Score = {
  score: number;
  habit_rate: number;
  mood_trend: number;
  consistency: number;
  app_usage: number;
  milestone_message: string | null;
};

// mood chart tooltip
function MoodTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { value: number; payload: { date: string } }[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const labels = ["", "struggling", "low", "okay", "good", "great"];
  const value = payload[0].value;
  const date = payload[0].payload.date;
  const formatted = new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <div className="bg-foreground text-card text-xs px-3 py-1.5 rounded-lg shadow-md">
      <p>{formatted}</p>
      <p className="font-medium">{labels[value] || value}</p>
    </div>
  );
}

// habit grid
function HabitGrid({
  data,
}: {
  data: { date: string; sleep: boolean; eat: boolean; move: boolean }[];
}) {
  const habits: { key: "sleep" | "eat" | "move"; icon: React.ReactNode }[] = [
    { key: "sleep", icon: <Moon size={12} /> },
    { key: "eat", icon: <UtensilsCrossed size={12} /> },
    { key: "move", icon: <Footprints size={12} /> },
  ];

  return (
    <div className="space-y-1.5">
      {habits.map((habit) => (
        <div key={habit.key} className="flex items-center gap-2">
          <div className="w-5 flex items-center justify-center text-muted">
            {habit.icon}
          </div>
          <div className="flex gap-0.5 flex-wrap">
            {data.map((day) => (
              <div
                key={`${habit.key}-${day.date}`}
                className="rounded-sm"
                style={{
                  width: 16,
                  height: 16,
                  backgroundColor: day[habit.key]
                    ? "var(--color-green)"
                    : "var(--color-border)",
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function getMilestoneText(stats: Stats, score: Score | null): string | null {
  if (score?.milestone_message) return score.milestone_message;
  if (stats.current_streak >= 30) return "30 days strong. you're building something real.";
  if (stats.current_streak >= 7) return "one week straight. that's discipline.";
  if (stats.total_checkins >= 10) return "10 check-ins deep. consistency is key.";
  return null;
}

export default function JourneyPage() {
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<Range>("7");
  const [stats, setStats] = useState<Stats | null>(null);
  const [score, setScore] = useState<Score | null>(null);
  const [proMessage, setProMessage] = useState(false);

  // load score once
  useEffect(() => {
    async function loadScore() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch("/api/journey/score");
        if (res.ok) {
          const data = await res.json();
          if (data.score !== undefined) setScore(data);
        } else {
          setScore({
            score: 0,
            habit_rate: 0,
            mood_trend: 0.5,
            consistency: 0,
            app_usage: 0.5,
            milestone_message: null,
          });
        }
      } catch {
        setScore({
          score: 0,
          habit_rate: 0,
          mood_trend: 0.5,
          consistency: 0,
          app_usage: 0.5,
          milestone_message: null,
        });
      }
    }
    loadScore();
  }, []);

  // load stats when range changes
  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/journey/stats?range=${range}`);
      if (res.ok) {
        const data = await res.json();
        if (data.total_checkins !== undefined) setStats(data);
      } else {
        setStats({
          total_checkins: 0,
          avg_habit_rate: 0,
          current_streak: 0,
          best_streak: 0,
          mood_data: [],
          habit_data: [],
        });
      }
    } catch {
      setStats({
        total_checkins: 0,
        avg_habit_rate: 0,
        current_streak: 0,
        best_streak: 0,
        mood_data: [],
        habit_data: [],
      });
    }
    setLoading(false);
  }, [range]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  function handleRangeChange(newRange: Range) {
    if (newRange !== "7") {
      setProMessage(true);
      setTimeout(() => setProMessage(false), 2500);
      return;
    }
    setRange(newRange);
  }

  const ranges: { label: string; value: Range }[] = [
    { label: "7d", value: "7" },
    { label: "30d", value: "30" },
    { label: "90d", value: "90" },
    { label: "all", value: "all" },
  ];

  // format x-axis date labels
  function formatDate(dateStr: string) {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  const milestoneText = stats ? getMilestoneText(stats, score) : null;

  return (
    <div className="p-section-gap pb-8">
      <FadeIn delay={0}>
        <h1 className="text-2xl font-bold text-foreground">your progress</h1>
      </FadeIn>

      {/* ── Ring cards row ── */}
      <FadeIn delay={50}>
        <div className="mt-section-gap grid grid-cols-3 gap-3">
          <div
            className="bg-card rounded-card p-3 flex flex-col items-center"
            style={{ boxShadow: "var(--color-card-shadow)" }}
          >
            <Ring
              value={score?.score ?? 0}
              size={56}
              strokeWidth={4}
              color="var(--color-accent)"
            >
              <span className="text-sm font-bold text-foreground font-mono">
                {score?.score ?? 0}
              </span>
            </Ring>
            <p className="text-muted text-[10px] mt-2">wellness</p>
          </div>
          <div
            className="bg-card rounded-card p-3 flex flex-col items-center"
            style={{ boxShadow: "var(--color-card-shadow)" }}
          >
            <Ring
              value={Math.round((score?.habit_rate ?? 0) * 100)}
              size={56}
              strokeWidth={4}
              color="var(--color-green)"
            >
              <span className="text-sm font-bold text-foreground font-mono">
                {Math.round((score?.habit_rate ?? 0) * 100)}%
              </span>
            </Ring>
            <p className="text-muted text-[10px] mt-2">habits</p>
          </div>
          <div
            className="bg-card rounded-card p-3 flex flex-col items-center"
            style={{ boxShadow: "var(--color-card-shadow)" }}
          >
            <Ring
              value={Math.min(((stats?.current_streak ?? 0) / 30) * 100, 100)}
              size={56}
              strokeWidth={4}
              color="var(--color-orange)"
            >
              <span className="text-sm font-bold text-foreground font-mono">
                {stats?.current_streak ?? 0}
              </span>
            </Ring>
            <p className="text-muted text-[10px] mt-2">streak</p>
          </div>
        </div>
      </FadeIn>

      {/* range toggle */}
      <FadeIn delay={100}>
        <div className="mt-section-gap">
          <div className="flex gap-2 justify-center">
            {ranges.map((r) => (
              <button
                key={r.value}
                onClick={() => handleRangeChange(r.value)}
                className={`px-4 py-1.5 rounded-pill text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  range === r.value
                    ? "bg-accent text-white"
                    : "bg-card text-muted border border-border"
                }`}
                style={
                  range !== r.value
                    ? { boxShadow: "var(--color-card-shadow)" }
                    : {}
                }
              >
                {r.label}
                {r.value !== "7" && (
                  <Lock size={10} className="text-muted/60" />
                )}
              </button>
            ))}
          </div>
          {proMessage && (
            <p className="text-center text-xs text-orange mt-2">
              upgrade to pro for full history
            </p>
          )}
        </div>
      </FadeIn>

      {loading ? (
        <div className="mt-section-gap space-y-4">
          <div className="skeleton h-48 w-full" />
          <div className="skeleton h-20 w-full" />
          <div className="skeleton h-16 w-full" />
        </div>
      ) : stats && stats.total_checkins === 0 ? (
        <FadeIn delay={150}>
          <div className="mt-section-gap">
            <div
              className="bg-card rounded-card p-card-padding text-center py-12 flex flex-col items-center"
              style={{ boxShadow: "var(--color-card-shadow)" }}
            >
              <EmptyStateIllustration type="seedling" size={80} />
              <p className="text-foreground text-base font-medium mb-2 mt-4">
                your journey starts here
              </p>
              <p className="text-muted text-sm">
                check in for a few days to see your progress
              </p>
            </div>
          </div>
        </FadeIn>
      ) : stats ? (
        <>
          {/* mood graph */}
          <FadeIn delay={150}>
            <div className="mt-section-gap">
              <p className="text-foreground text-base font-medium mb-3">mood</p>
              {stats.mood_data.length > 1 ? (
                <div
                  className="bg-card rounded-card p-card-padding"
                  style={{ boxShadow: "var(--color-card-shadow)" }}
                >
                  <ResponsiveContainer width="100%" height={180}>
                    <AreaChart data={stats.mood_data}>
                      <defs>
                        <linearGradient
                          id="moodFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="var(--color-accent)"
                            stopOpacity={0.2}
                          />
                          <stop
                            offset="100%"
                            stopColor="var(--color-accent)"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="date"
                        tickFormatter={formatDate}
                        tick={{ fontSize: 10, fill: "var(--color-muted)" }}
                        axisLine={false}
                        tickLine={false}
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        domain={[1, 5]}
                        ticks={[1, 2, 3, 4, 5]}
                        tickFormatter={(v: number) =>
                          ["", "1", "2", "3", "4", "5"][v] || ""
                        }
                        tick={{ fontSize: 10, fill: "var(--color-muted)" }}
                        axisLine={false}
                        tickLine={false}
                        width={20}
                      />
                      <Tooltip
                        content={<MoodTooltip />}
                        cursor={false}
                      />
                      <Area
                        type="monotone"
                        dataKey="mood"
                        stroke="var(--color-accent)"
                        strokeWidth={2}
                        fill="url(#moodFill)"
                        dot={{
                          r: 3,
                          fill: "var(--color-accent)",
                          stroke: "var(--color-card)",
                          strokeWidth: 2,
                        }}
                        activeDot={{
                          r: 5,
                          fill: "var(--color-accent)",
                          stroke: "var(--color-card)",
                          strokeWidth: 2,
                        }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div
                  className="bg-card rounded-card p-card-padding"
                  style={{ boxShadow: "var(--color-card-shadow)" }}
                >
                  <p className="text-muted text-sm text-center py-8">
                    check in a few more days to see your mood graph
                  </p>
                </div>
              )}
            </div>
          </FadeIn>

          {/* habit grid */}
          <FadeIn delay={200}>
            <div className="mt-section-gap">
              <p className="text-foreground text-base font-medium mb-3">habits</p>
              <div
                className="bg-card rounded-card p-card-padding"
                style={{ boxShadow: "var(--color-card-shadow)" }}
              >
                {stats.habit_data.length > 0 ? (
                  <HabitGrid data={stats.habit_data} />
                ) : (
                  <p className="text-muted text-sm text-center py-4">
                    no habit data yet
                  </p>
                )}
              </div>
            </div>
          </FadeIn>

          {/* stats cards */}
          <FadeIn delay={250}>
            <div className="mt-section-gap grid grid-cols-3 gap-3">
              <div
                className="bg-card rounded-card p-3 text-center"
                style={{ boxShadow: "var(--color-card-shadow)" }}
              >
                <p className="text-muted text-xs">check-ins</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {stats.total_checkins}
                </p>
                <p className="text-muted/60 text-xs">days</p>
              </div>
              <div
                className="bg-card rounded-card p-3 text-center"
                style={{ boxShadow: "var(--color-card-shadow)" }}
              >
                <p className="text-muted text-xs">habits</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {Math.round(stats.avg_habit_rate * 100)}%
                </p>
                <p className="text-muted/60 text-xs">completion</p>
              </div>
              <div
                className="bg-card rounded-card p-3 text-center"
                style={{ boxShadow: "var(--color-card-shadow)" }}
              >
                <p className="text-muted text-xs">best streak</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {stats.best_streak}
                </p>
                <p className="text-muted/60 text-xs">days</p>
              </div>
            </div>
          </FadeIn>

          {/* coach insight card */}
          {milestoneText && (
            <FadeIn delay={300}>
              <div
                className="mt-section-gap bg-card rounded-card p-card-padding flex items-center gap-3"
                style={{ boxShadow: "var(--color-card-shadow)" }}
              >
                <CoachMascot size={36} mood="happy" />
                <p className="text-foreground text-sm flex-1">{milestoneText}</p>
              </div>
            </FadeIn>
          )}
        </>
      ) : null}
    </div>
  );
}
