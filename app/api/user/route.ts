import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function PATCH(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    // only allow updating specific fields
    const allowedFields = ["display_name", "language", "checkin_time"];
    const updates: Record<string, string> = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "no valid fields to update" },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { error } = await admin
      .from("users")
      .update(updates)
      .eq("id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("user error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}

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

    const { data: profile } = await admin
      .from("users")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: "user not found" }, { status: 404 });
    }

    // get circle members
    const { data: circle } = await admin
      .from("inner_circle")
      .select("id, member_name, member_contact, status, circle_member_id")
      .eq("user_id", user.id);

    // get who invited this user
    let invited_by_name: string | null = null;
    if (profile.invited_by) {
      const { data: inviter } = await admin
        .from("users")
        .select("display_name")
        .eq("id", profile.invited_by)
        .single();
      invited_by_name = inviter?.display_name || null;
    }

    return NextResponse.json({
      profile: {
        display_name: profile.display_name,
        email: profile.email,
        language: profile.language,
        checkin_time: profile.checkin_time,
        is_pro: profile.is_pro,
        is_student: profile.is_student,
        invite_codes_remaining: profile.invite_codes_remaining,
        gift_months_available: profile.gift_months_available,
        consecutive_checkins: profile.consecutive_checkins,
      },
      circle: circle || [],
      invited_by_name,
    });
  } catch (err) {
    console.error("user GET error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
