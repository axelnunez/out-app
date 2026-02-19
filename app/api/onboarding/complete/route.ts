import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      invite_code,
      display_name,
      inner_circle,
      checkin_time,
    } = body;

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const admin = createAdminClient();

    // resolve invite
    let invitedBy: string | null = null;
    if (invite_code) {
      const { data: invite } = await admin
        .from("invite_codes")
        .select("id, created_by, status")
        .eq("code", invite_code)
        .single();

      if (invite && invite.status === "unused") {
        invitedBy = invite.created_by;

        // mark invite as used
        await admin
          .from("invite_codes")
          .update({
            status: "used",
            used_by: user?.id || null,
            used_at: new Date().toISOString(),
          })
          .eq("id", invite.id);
      }
    }

    // create user row
    const userId = user?.id || undefined;

    if (userId) {
      // check if .edu email — grant student/pro status
      const userEmail = user?.email || "";
      const isStudent = userEmail.toLowerCase().endsWith(".edu");

      // format checkin_time — ensure HH:MM:SS format
      let formattedTime = "08:00:00";
      if (checkin_time) {
        formattedTime = checkin_time.includes(":")
          ? checkin_time.length === 5
            ? checkin_time + ":00"
            : checkin_time
          : "08:00:00";
      }

      const { error: upsertError } = await admin.from("users").upsert(
        {
          id: userId,
          email: userEmail || null,
          display_name: display_name || null,
          checkin_time: formattedTime,
          invited_by: invitedBy,
          is_student: isStudent,
          is_pro: isStudent, // students get pro free
        },
        { onConflict: "id" }
      );

      if (upsertError) {
        console.error("onboarding upsert error:", upsertError);
      }

      // save inner circle entries
      if (inner_circle && Array.isArray(inner_circle) && inner_circle.length > 0) {
        const circleRows = inner_circle.map(
          (person: { name: string; contact: string }) => ({
            user_id: userId,
            member_name: person.name,
            member_contact: person.contact,
          })
        );

        const { error: circleError } = await admin
          .from("inner_circle")
          .insert(circleRows);

        if (circleError) {
          console.error("onboarding circle insert error:", circleError);
        }
      }

      return NextResponse.json({ success: true, is_student: isStudent });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("onboarding complete error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
