import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code || typeof code !== "string") {
      return NextResponse.json({ valid: false }, { status: 400 });
    }

    const supabase = createAdminClient();

    const { data: invite, error } = await supabase
      .from("invite_codes")
      .select("id, code, status, created_by")
      // exact match: codes are lowercase [a-z0-9] (lib/utils nanoid); ilike
      // would treat % and _ in the input as wildcards
      .eq("code", code.trim().toLowerCase())
      .single();

    if (error || !invite) {
      return NextResponse.json({ valid: false });
    }

    if (invite.status !== "unused") {
      return NextResponse.json({ valid: false });
    }

    // get inviter's display name
    let inviterName = "out";
    if (invite.created_by) {
      const { data: inviter } = await supabase
        .from("users")
        .select("display_name")
        .eq("id", invite.created_by)
        .single();

      if (inviter?.display_name) {
        inviterName = inviter.display_name;
      }
    }

    return NextResponse.json({
      valid: true,
      inviter_name: inviterName,
      invite_id: invite.id,
    });
  } catch (err) {
    console.error("invite-validate error:", err);
    return NextResponse.json({ valid: false }, { status: 500 });
  }
}
