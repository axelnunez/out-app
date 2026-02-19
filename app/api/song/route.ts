import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { spotify_track_id, title, artist, album_art_url, preview_url, spotify_url, mood_at_time } =
      body;

    if (!spotify_track_id || !title || !artist) {
      return NextResponse.json({ error: "missing fields" }, { status: 400 });
    }

    const today = new Date().toISOString().split("T")[0];

    // check for existing song today
    const { data: existing } = await supabase
      .from("daily_songs")
      .select("id")
      .eq("user_id", user.id)
      .eq("date", today)
      .single();

    if (existing) {
      const { data, error } = await supabase
        .from("daily_songs")
        .update({
          spotify_track_id,
          title,
          artist,
          album_art_url,
          preview_url,
          spotify_url,
          mood_at_time,
        })
        .eq("id", existing.id)
        .select()
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ song: data, updated: true });
    }

    const { data, error } = await supabase
      .from("daily_songs")
      .insert({
        user_id: user.id,
        date: today,
        spotify_track_id,
        title,
        artist,
        album_art_url,
        preview_url,
        spotify_url,
        mood_at_time,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ song: data, created: true });
  } catch (err) {
    console.error("song error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
