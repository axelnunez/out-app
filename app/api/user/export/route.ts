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

    // check pro status
    const { data: profile } = await admin
      .from("users")
      .select("is_pro, is_student, display_name, email, language, checkin_time, created_at")
      .eq("id", user.id)
      .single();

    if (!profile?.is_pro && !profile?.is_student) {
      return NextResponse.json(
        { error: "pro subscription required" },
        { status: 403 }
      );
    }

    // fetch all user data in parallel
    const [checkInsRes, songsRes, messagesRes, circleRes] = await Promise.all([
      admin
        .from("check_ins")
        .select("date, mood, sleep, eat, move, sleep_hours, eat_quality, move_type, move_duration, created_at")
        .eq("user_id", user.id)
        .order("date", { ascending: true }),
      admin
        .from("daily_songs")
        .select("date, title, artist, spotify_track_id, mood_at_time, created_at")
        .eq("user_id", user.id)
        .order("date", { ascending: true }),
      admin
        .from("messages")
        .select("role, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true }),
      admin
        .from("inner_circle")
        .select("member_name, status, created_at")
        .eq("user_id", user.id),
    ]);

    const exportData = {
      exported_at: new Date().toISOString(),
      profile: {
        display_name: profile.display_name,
        email: profile.email,
        language: profile.language,
        checkin_time: profile.checkin_time,
        member_since: profile.created_at,
      },
      check_ins: checkInsRes.data || [],
      songs: songsRes.data || [],
      messages: (messagesRes.data || []).map((m) => ({
        role: m.role,
        created_at: m.created_at,
      })),
      circle: circleRes.data || [],
    };

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="out-data-export-${new Date().toISOString().split("T")[0]}.json"`,
      },
    });
  } catch (err) {
    console.error("user-export error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
