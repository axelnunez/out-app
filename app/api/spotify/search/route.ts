import { NextRequest, NextResponse } from "next/server";
import { searchTracks } from "@/lib/spotify";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const q = request.nextUrl.searchParams.get("q");

    if (!q || q.trim().length === 0) {
      return NextResponse.json({ tracks: [] });
    }

    const tracks = await searchTracks(q.trim(), 10);

    return NextResponse.json({ tracks });
  } catch (err) {
    console.error("spotify search error:", err);
    return NextResponse.json({ tracks: [], error: "search failed" }, { status: 500 });
  }
}
