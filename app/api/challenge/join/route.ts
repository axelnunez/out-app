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

    const { challenge_id } = await request.json();

    if (!challenge_id) {
      return NextResponse.json(
        { error: "challenge_id required" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("challenge_participants")
      .insert({ user_id: user.id, challenge_id });

    if (error) {
      if (error.code === "23505") {
        // already joined
        return NextResponse.json({ success: true, already_joined: true });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("challenge-join error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
