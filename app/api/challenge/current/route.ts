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
    const today = new Date().toISOString().split("T")[0];

    // get active challenge
    const { data: challenge } = await admin
      .from("challenges")
      .select("*")
      .lte("start_date", today)
      .gte("end_date", today)
      .order("start_date", { ascending: false })
      .limit(1)
      .single();

    if (!challenge) {
      return NextResponse.json({ challenge: null });
    }

    // get user's participation
    const { data: participation } = await admin
      .from("challenge_participants")
      .select("days_completed")
      .eq("user_id", user.id)
      .eq("challenge_id", challenge.id)
      .single();

    const endDate = new Date(challenge.end_date);
    const todayDate = new Date(today);
    const daysRemaining = Math.max(
      0,
      Math.ceil((endDate.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24))
    );

    return NextResponse.json({
      challenge: {
        id: challenge.id,
        title: challenge.title,
        description: challenge.description,
        habit_key: challenge.habit_key,
        start_date: challenge.start_date,
        end_date: challenge.end_date,
        days_remaining: daysRemaining,
        joined: !!participation,
        user_progress: participation?.days_completed ?? 0,
      },
    });
  } catch (err) {
    console.error("challenge-current error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
