import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const range = request.nextUrl.searchParams.get("range") || "7";
    const admin = createAdminClient();
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    // calculate start date based on range
    let startDate: string;
    if (range === "all") {
      // get user's first check-in date (avoid .single() which throws on 0 rows)
      const { data: firstCheckins } = await admin
        .from("check_ins")
        .select("date")
        .eq("user_id", user.id)
        .order("date", { ascending: true })
        .limit(1);

      startDate = firstCheckins?.[0]?.date || todayStr;
    } else {
      const days = parseInt(range, 10) || 7;
      const start = new Date(today);
      start.setDate(start.getDate() - (days - 1));
      startDate = start.toISOString().split("T")[0];
    }

    // fetch all check-ins in range
    const { data: checkins } = await admin
      .from("check_ins")
      .select("date, mood, sleep, eat, move")
      .eq("user_id", user.id)
      .gte("date", startDate)
      .lte("date", todayStr)
      .order("date", { ascending: true });

    const allCheckins = checkins || [];

    // total check-ins
    const total_checkins = allCheckins.length;

    // avg habit rate: for each day, count how many of sleep/eat/move are true, divide by 3
    let totalHabitRate = 0;
    for (const c of allCheckins) {
      const completed = [c.sleep, c.eat, c.move].filter(Boolean).length;
      totalHabitRate += completed / 3;
    }
    const avg_habit_rate =
      allCheckins.length > 0 ? totalHabitRate / allCheckins.length : 0;

    // current streak: consecutive days ending today (or yesterday)
    const { data: profile } = await admin
      .from("users")
      .select("consecutive_checkins")
      .eq("id", user.id)
      .single();

    const current_streak = profile?.consecutive_checkins ?? 0;

    // best streak: calculate from all check-ins ever
    const { data: allTimeCheckins } = await admin
      .from("check_ins")
      .select("date")
      .eq("user_id", user.id)
      .order("date", { ascending: true });

    let best_streak = 0;
    let tempStreak = 0;
    let lastDate: Date | null = null;

    if (allTimeCheckins) {
      for (const c of allTimeCheckins) {
        const d = new Date(c.date);
        if (lastDate) {
          const diff = Math.round(
            (d.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
          );
          if (diff === 1) {
            tempStreak++;
          } else {
            tempStreak = 1;
          }
        } else {
          tempStreak = 1;
        }
        if (tempStreak > best_streak) best_streak = tempStreak;
        lastDate = d;
      }
    }

    // mood data for chart
    const mood_data = allCheckins
      .filter((c) => c.mood !== null)
      .map((c) => ({
        date: c.date,
        mood: c.mood,
      }));

    // habit data for grid
    const habit_data = allCheckins.map((c) => ({
      date: c.date,
      sleep: !!c.sleep,
      eat: !!c.eat,
      move: !!c.move,
    }));

    return NextResponse.json({
      total_checkins,
      avg_habit_rate: Math.round(avg_habit_rate * 100) / 100,
      current_streak,
      best_streak,
      mood_data,
      habit_data,
    });
  } catch (err) {
    console.error("journey stats error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
