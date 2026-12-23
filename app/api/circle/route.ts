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
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    const threeDaysAgoStr = threeDaysAgo.toISOString().split("T")[0];

    // get inner circle
    const { data: circle } = await admin
      .from("inner_circle")
      .select("id, member_name, circle_member_id, status")
      .eq("user_id", user.id);

    if (!circle || circle.length === 0) {
      return NextResponse.json({ members: [] });
    }

    const memberIds = circle
      // only members who accepted (status "active") — circle_member_id alone
      // isn't proof the other person agreed to share
      .filter((m) => m.circle_member_id && m.status === "active")
      .map((m) => m.circle_member_id as string);

    // batch: today's check-ins, last 3 days moods, today's songs
    const checkInsMap: Record<string, boolean> = {};
    const moodTrendMap: Record<string, string> = {};
    const songsMap: Record<string, { title: string; artist: string; album_art_url: string }> = {};

    if (memberIds.length > 0) {
      // today's check-ins
      const { data: todayCheckins } = await admin
        .from("check_ins")
        .select("user_id")
        .in("user_id", memberIds)
        .eq("date", today);

      if (todayCheckins) {
        for (const c of todayCheckins) {
          checkInsMap[c.user_id] = true;
        }
      }

      // last 3 days moods for trend
      const { data: recentMoods } = await admin
        .from("check_ins")
        .select("user_id, mood, date")
        .in("user_id", memberIds)
        .gte("date", threeDaysAgoStr)
        .order("date", { ascending: true });

      if (recentMoods) {
        const byUser: Record<string, number[]> = {};
        for (const m of recentMoods) {
          if (m.mood) {
            if (!byUser[m.user_id]) byUser[m.user_id] = [];
            byUser[m.user_id].push(m.mood);
          }
        }
        for (const [uid, moods] of Object.entries(byUser)) {
          if (moods.length < 2) {
            moodTrendMap[uid] = "stable";
          } else {
            const last = moods[moods.length - 1];
            const prev = moods[moods.length - 2];
            moodTrendMap[uid] = last > prev ? "up" : last < prev ? "down" : "stable";
          }
        }
      }

      // today's songs
      const { data: songs } = await admin
        .from("daily_songs")
        .select("user_id, title, artist, album_art_url")
        .in("user_id", memberIds)
        .eq("date", today);

      if (songs) {
        for (const s of songs) {
          songsMap[s.user_id] = {
            title: s.title,
            artist: s.artist,
            album_art_url: s.album_art_url,
          };
        }
      }
    }

    const members = circle.map((m) => {
      const mid = m.circle_member_id;
      const joined = mid && m.status === "active";

      return {
        id: m.id,
        name: m.member_name,
        joined: !!joined,
        circle_member_id: mid,
        has_checked_in_today: mid ? !!checkInsMap[mid] : false,
        mood_trend: mid ? moodTrendMap[mid] || "stable" : "stable",
        today_song: mid ? songsMap[mid] || null : null,
      };
    });

    return NextResponse.json({ members });
  } catch (err) {
    console.error("circle error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
