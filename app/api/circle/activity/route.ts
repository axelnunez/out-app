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

    // get circle member IDs
    const { data: circle } = await admin
      .from("inner_circle")
      .select("member_name, circle_member_id, status")
      .eq("user_id", user.id);

    if (!circle || circle.length === 0) {
      return NextResponse.json({ activities: [] });
    }

    const memberIds = circle
      // only members who accepted (status "active") — circle_member_id alone
      // isn't proof the other person agreed to share
      .filter((m) => m.circle_member_id && m.status === "active")
      .map((m) => m.circle_member_id as string);

    const nameMap: Record<string, string> = {};
    for (const m of circle) {
      if (m.circle_member_id) {
        nameMap[m.circle_member_id] = m.member_name;
      }
    }

    if (memberIds.length === 0) {
      return NextResponse.json({ activities: [] });
    }

    type Activity = {
      user_id: string;
      name: string;
      type: string;
      detail: string | null;
    };

    const activities: Activity[] = [];

    // check-ins today
    const { data: checkins } = await admin
      .from("check_ins")
      .select("user_id")
      .in("user_id", memberIds)
      .eq("date", today);

    if (checkins) {
      for (const c of checkins) {
        activities.push({
          user_id: c.user_id,
          name: nameMap[c.user_id] || "someone",
          type: "checkin",
          detail: null,
        });
      }
    }

    // songs today
    const { data: songs } = await admin
      .from("daily_songs")
      .select("user_id, title, artist")
      .in("user_id", memberIds)
      .eq("date", today);

    if (songs) {
      for (const s of songs) {
        activities.push({
          user_id: s.user_id,
          name: nameMap[s.user_id] || "someone",
          type: "song",
          detail: `${s.title} — ${s.artist}`,
        });
      }
    }

    // get user's reactions today to know which activities they've reacted to
    const { data: myReactions } = await admin
      .from("reactions")
      .select("to_user_id, activity_type")
      .eq("from_user_id", user.id)
      .eq("date", today);

    const reactedSet = new Set(
      (myReactions || []).map((r) => `${r.to_user_id}:${r.activity_type}`)
    );

    const result = activities.map((a) => ({
      ...a,
      reacted: reactedSet.has(`${a.user_id}:${a.type}`),
    }));

    return NextResponse.json({ activities: result });
  } catch (err) {
    console.error("circle-activity error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
