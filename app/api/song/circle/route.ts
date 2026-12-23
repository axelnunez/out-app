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

    // get inner circle members
    const { data: circle } = await admin
      .from("inner_circle")
      .select("member_name, circle_member_id, status")
      .eq("user_id", user.id);

    if (!circle || circle.length === 0) {
      return NextResponse.json({ songs: [] });
    }

    // get songs for circle members who have user accounts
    const memberIds = circle
      // only members who accepted (status "active") — circle_member_id alone
      // isn't proof the other person agreed to share
      .filter((m) => m.circle_member_id && m.status === "active")
      .map((m) => m.circle_member_id as string);

    const songsMap: Record<
      string,
      {
        title: string;
        artist: string;
        album_art_url: string;
        spotify_url: string;
      }
    > = {};

    if (memberIds.length > 0) {
      const { data: songs } = await admin
        .from("daily_songs")
        .select(
          "user_id, title, artist, album_art_url, spotify_url"
        )
        .in("user_id", memberIds)
        .eq("date", today);

      if (songs) {
        for (const s of songs) {
          songsMap[s.user_id] = {
            title: s.title,
            artist: s.artist,
            album_art_url: s.album_art_url,
            spotify_url: s.spotify_url,
          };
        }
      }
    }

    const result = circle.map((member) => {
      const song = member.circle_member_id
        ? songsMap[member.circle_member_id]
        : null;

      return {
        member_name: member.member_name,
        title: song?.title || null,
        artist: song?.artist || null,
        album_art_url: song?.album_art_url || null,
        spotify_url: song?.spotify_url || null,
      };
    });

    return NextResponse.json({ songs: result });
  } catch (err) {
    console.error("song-circle error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
