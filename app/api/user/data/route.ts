import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function DELETE() {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const admin = createAdminClient();

    // delete in order to respect foreign key constraints
    // 1. reactions (references users)
    await admin
      .from("reactions")
      .delete()
      .or(`from_user_id.eq.${user.id},to_user_id.eq.${user.id}`);

    // 2. challenge_participants
    await admin
      .from("challenge_participants")
      .delete()
      .eq("user_id", user.id);

    // 3. messages
    await admin.from("messages").delete().eq("user_id", user.id);

    // 4. daily_songs
    await admin.from("daily_songs").delete().eq("user_id", user.id);

    // 5. check_ins
    await admin.from("check_ins").delete().eq("user_id", user.id);

    // 6. inner_circle
    await admin.from("inner_circle").delete().eq("user_id", user.id);

    // 7. clear used_by on invite codes
    await admin
      .from("invite_codes")
      .update({ used_by: null, status: "unused", used_at: null })
      .eq("used_by", user.id);

    // 8. delete user row (cascades from auth.users via FK)
    await admin.from("users").delete().eq("id", user.id);

    // 9. delete auth user
    const { error: authError } = await admin.auth.admin.deleteUser(user.id);

    if (authError) {
      return NextResponse.json(
        { error: "failed to delete auth user" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("user-data error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
