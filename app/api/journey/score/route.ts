import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function GET() {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const admin = createAdminClient();
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    // last 14 days
    const fourteenAgo = new Date(today);
    fourteenAgo.setDate(fourteenAgo.getDate() - 13);
    const fourteenAgoStr = fourteenAgo.toISOString().split("T")[0];

    // last 7 days
    const sevenAgo = new Date(today);
    sevenAgo.setDate(sevenAgo.getDate() - 6);
    const sevenAgoStr = sevenAgo.toISOString().split("T")[0];

    // previous 7 days (day 8-14)
    const fourteenAgoEnd = new Date(sevenAgo);
    fourteenAgoEnd.setDate(fourteenAgoEnd.getDate() - 1);
    const prevWeekEndStr = fourteenAgoEnd.toISOString().split("T")[0];

    // fetch check-ins for last 14 days
    const { data: checkins } = await admin
      .from("check_ins")
      .select("date, mood, sleep, eat, move")
      .eq("user_id", user.id)
      .gte("date", fourteenAgoStr)
      .lte("date", todayStr)
      .order("date", { ascending: true });

    const allCheckins = checkins || [];

    // ---- HABIT RATE (40%) ----
    // avg habits completed / 3 over last 14 days
    let totalHabits = 0;
    for (const c of allCheckins) {
      const completed = [c.sleep, c.eat, c.move].filter(Boolean).length;
      totalHabits += completed;
    }
    const maxHabits = 14 * 3; // 14 days × 3 habits
    const habit_rate = Math.min(1, totalHabits / maxHabits);

    // ---- MOOD TREND (20%) ----
    // compare last 7 days avg to previous 7 days avg
    const last7 = allCheckins.filter((c) => c.date >= sevenAgoStr);
    const prev7 = allCheckins.filter(
      (c) => c.date >= fourteenAgoStr && c.date <= prevWeekEndStr
    );

    const avgMood = (arr: typeof allCheckins) => {
      const withMood = arr.filter((c) => c.mood !== null && c.mood !== undefined);
      if (withMood.length === 0) return 0;
      return withMood.reduce((sum, c) => sum + (c.mood || 0), 0) / withMood.length;
    };

    const recentAvg = avgMood(last7);
    const prevAvg = avgMood(prev7);

    let mood_trend: number;
    if (prevAvg === 0 && recentAvg === 0) {
      mood_trend = 0.5; // no data, neutral
    } else if (prevAvg === 0) {
      mood_trend = 0.5; // only recent data, neutral
    } else {
      // scale: if recent is higher than prev, that's good
      // range: -4 to +4 (mood is 1-5), normalize to 0-1
      const diff = recentAvg - prevAvg;
      mood_trend = Math.max(0, Math.min(1, 0.5 + diff / 4));
    }

    // ---- CONSISTENCY (20%) ----
    // check-in days / 14
    const consistency = Math.min(1, allCheckins.length / 14);

    // ---- APP USAGE (20%) ----
    // hardcoded for now
    const app_usage = 0.5;

    // ---- FINAL SCORE ----
    const rawScore =
      habit_rate * 0.4 +
      mood_trend * 0.2 +
      consistency * 0.2 +
      app_usage * 0.2;

    const score = Math.round(rawScore * 100);

    // milestone message
    let milestone_message: string | null = null;
    if (score >= 100) {
      milestone_message =
        "you don't need this app every day anymore. that's the point.";
    } else if (score >= 75) {
      milestone_message = "you're doing this without thinking about it.";
    } else if (score >= 50) {
      milestone_message = "the basics are becoming automatic.";
    } else if (score >= 25) {
      milestone_message = "building the foundation.";
    }

    return NextResponse.json({
      score,
      habit_rate: Math.round(habit_rate * 100) / 100,
      mood_trend: Math.round(mood_trend * 100) / 100,
      consistency: Math.round(consistency * 100) / 100,
      app_usage,
      milestone_message,
    });
  } catch (err) {
    console.error("journey score error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
