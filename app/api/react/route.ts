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

    const { to_user_id, activity_type } = await request.json();

    if (!to_user_id || !activity_type) {
      return NextResponse.json(
        { error: "to_user_id and activity_type required" },
        { status: 400 }
      );
    }

    const today = new Date().toISOString().split("T")[0];

    const { error } = await supabase.from("reactions").insert({
      from_user_id: user.id,
      to_user_id,
      activity_type,
      date: today,
    });

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ success: true, already_reacted: true });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("react error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
