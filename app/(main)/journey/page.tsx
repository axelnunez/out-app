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

// SVG animated score circle
function ScoreCircle({ score }: { score: number }) {
  const size = 160;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        viewBox={`0 0 ${size} ${size}`}
      >
        {/* background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E5E5"
          strokeWidth={strokeWidth}
        />
        {/* score arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#F59E0B"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      {/* score number */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold text-navy">{score}</span>
        <span className="text-xs text-gray mt-0.5">independence</span>
      </div>
    </div>
  );
}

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
    <div className="bg-navy text-white text-xs px-3 py-1.5 rounded-lg shadow-md">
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
          <div className="w-5 flex items-center justify-center text-gray">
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
                  backgroundColor: day[habit.key] ? "#22C55E" : "#E5E5E5",
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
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
          // if score API fails, show 0
          setScore({ score: 0, habit_rate: 0, mood_trend: 0.5, consistency: 0, app_usage: 0.5, milestone_message: null });
        }
      } catch {
        setScore({ score: 0, habit_rate: 0, mood_trend: 0.5, consistency: 0, app_usage: 0.5, milestone_message: null });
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
        // fallback empty stats
        setStats({ total_checkins: 0, avg_habit_rate: 0, current_streak: 0, best_streak: 0, mood_data: [], habit_data: [] });
      }
    } catch {
      setStats({ total_checkins: 0, avg_habit_rate: 0, current_streak: 0, best_streak: 0, mood_data: [], habit_data: [] });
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

  return (
    <div className="p-section-gap">
      <h1 className="text-2xl font-bold text-navy">journey</h1>

      {/* independence score */}
      <div className="mt-section-gap flex flex-col items-center">
        {score ? (
          <>
            <ScoreCircle score={score.score} />
            {score.milestone_message && (
              <p className="text-gray text-sm italic mt-4 text-center px-8">
                {score.milestone_message}
              </p>
            )}
          </>
        ) : (
          <div className="skeleton w-40 h-40 rounded-full" />
        )}
      </div>

      {/* range toggle */}
      <div className="mt-section-gap">
        <div className="flex gap-2 justify-center">
          {ranges.map((r) => (
            <button
              key={r.value}
              onClick={() => handleRangeChange(r.value)}
              className={`px-4 py-1.5 rounded-pill text-sm font-medium transition-colors flex items-center gap-1.5 ${
                range === r.value
                  ? "bg-navy text-white"
                  : "bg-white text-gray shadow-sm"
              }`}
            >
              {r.label}
              {r.value !== "7" && (
                <Lock size={10} className="text-gray/60" />
              )}
            </button>
          ))}
        </div>
        {proMessage && (
          <p className="text-center text-xs text-amber mt-2">
            upgrade to pro for full history
          </p>
        )}
      </div>

      {loading ? (
        <div className="mt-section-gap space-y-4">
          <div className="skeleton h-48 w-full" />
          <div className="skeleton h-20 w-full" />
          <div className="skeleton h-16 w-full" />
        </div>
      ) : stats && stats.total_checkins === 0 ? (
        <div className="mt-section-gap">
          <div className="bg-white rounded-xl shadow-sm p-card-padding text-center py-12">
            <p className="text-navy text-base font-medium mb-2">
              your journey starts here
            </p>
            <p className="text-gray text-sm">
              check in for a few days to see your progress
            </p>
          </div>
        </div>
      ) : stats ? (
        <>
          {/* mood graph */}
          <div className="mt-section-gap">
            <p className="text-navy text-base font-medium mb-3">mood</p>
            {stats.mood_data.length > 1 ? (
              <div className="bg-white rounded-xl shadow-sm p-card-padding">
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
                          stopColor="#0081CC"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="100%"
                          stopColor="#0081CC"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="date"
                      tickFormatter={formatDate}
                      tick={{ fontSize: 10, fill: "#9CA3AF" }}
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
                      tick={{ fontSize: 10, fill: "#9CA3AF" }}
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
                      stroke="#0081CC"
                      strokeWidth={2}
                      fill="url(#moodFill)"
                      dot={{
                        r: 3,
                        fill: "#0081CC",
                        stroke: "#fff",
                        strokeWidth: 2,
                      }}
                      activeDot={{
                        r: 5,
                        fill: "#0081CC",
                        stroke: "#fff",
                        strokeWidth: 2,
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm p-card-padding">
                <p className="text-gray text-sm text-center py-8">
                  check in a few more days to see your mood graph
                </p>
              </div>
            )}
          </div>

          {/* habit grid */}
          <div className="mt-section-gap">
            <p className="text-navy text-base font-medium mb-3">habits</p>
            <div className="bg-white rounded-xl shadow-sm p-card-padding">
              {stats.habit_data.length > 0 ? (
                <HabitGrid data={stats.habit_data} />
              ) : (
                <p className="text-gray text-sm text-center py-4">
                  no habit data yet
                </p>
              )}
            </div>
          </div>

          {/* stats cards */}
          <div className="mt-section-gap grid grid-cols-3 gap-3">
            <div className="bg-white rounded-xl shadow-sm p-3 text-center">
              <p className="text-gray text-xs">check-ins</p>
              <p className="text-2xl font-bold text-navy mt-1">
                {stats.total_checkins}
              </p>
              <p className="text-gray/60 text-xs">days</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-3 text-center">
              <p className="text-gray text-xs">habits</p>
              <p className="text-2xl font-bold text-navy mt-1">
                {Math.round(stats.avg_habit_rate * 100)}%
              </p>
              <p className="text-gray/60 text-xs">completion</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-3 text-center">
              <p className="text-gray text-xs">best streak</p>
              <p className="text-2xl font-bold text-navy mt-1">
                {stats.best_streak}
              </p>
              <p className="text-gray/60 text-xs">days</p>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
