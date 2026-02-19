import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { nanoid } from "@/lib/utils";

export async function POST() {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const admin = createAdminClient();

    // check remaining invite codes
    const { data: profile } = await admin
      .from("users")
      .select("invite_codes_remaining")
      .eq("id", user.id)
      .single();

    if (!profile || profile.invite_codes_remaining <= 0) {
      return NextResponse.json(
        { error: "no invite codes remaining" },
        { status: 403 }
      );
    }

    // generate unique code
    const code = nanoid(8);

    const { data: invite, error } = await admin
      .from("invite_codes")
      .insert({ code, created_by: user.id, type: "invite" })
      .select("id, code")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "failed to create invite" },
        { status: 500 }
      );
    }

    // decrement remaining codes
    await admin
      .from("users")
      .update({
        invite_codes_remaining: profile.invite_codes_remaining - 1,
      })
      .eq("id", user.id);

    return NextResponse.json({ code: invite.code, id: invite.id });
  } catch (err) {
    console.error("invite-create error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
