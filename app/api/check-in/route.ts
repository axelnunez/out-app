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
    const today = new Date().toISOString().split("T")[0];

    const { data: existing } = await supabase
      .from("check_ins")
      .select("id")
      .eq("user_id", user.id)
      .eq("date", today)
      .single();

    if (existing) {
      // update
      const { data, error } = await supabase
        .from("check_ins")
        .update({
          mood: body.mood,
          sleep: body.sleep ?? false,
          sleep_hours: body.sleep_hours,
          eat: body.eat ?? false,
          eat_quality: body.eat_quality,
          move: body.move ?? false,
          move_type: body.move_type,
          move_duration: body.move_duration,
        })
        .eq("id", existing.id)
        .select()
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ check_in: data, updated: true });
    }

    // insert
    const { data, error } = await supabase
      .from("check_ins")
      .insert({
        user_id: user.id,
        date: today,
        mood: body.mood,
        sleep: body.sleep ?? false,
        sleep_hours: body.sleep_hours,
        eat: body.eat ?? false,
        eat_quality: body.eat_quality,
        move: body.move ?? false,
        move_type: body.move_type,
        move_duration: body.move_duration,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // increment streak (best-effort, rpc may not exist yet)
    try {
      await supabase.rpc("increment_streak", { uid: user.id });
    } catch {
      // ignore
    }

    return NextResponse.json({ check_in: data, created: true });
  } catch {
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
