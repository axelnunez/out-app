import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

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
    const admin = createAdminClient();

    const { data: existing } = await supabase
      .from("check_ins")
      .select("id")
      .eq("user_id", user.id)
      .eq("date", today)
      .single();

    if (existing) {
      // update existing check-in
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

    // insert new check-in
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

    // --- streak logic ---
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    const { data: yesterdayCheckin } = await admin
      .from("check_ins")
      .select("id")
      .eq("user_id", user.id)
      .eq("date", yesterdayStr)
      .single();

    let newStreak: number;
    if (yesterdayCheckin) {
      // had a check-in yesterday: increment
      const { data: profile } = await admin
        .from("users")
        .select("consecutive_checkins")
        .eq("id", user.id)
        .single();
      newStreak = (profile?.consecutive_checkins ?? 0) + 1;
    } else {
      // no check-in yesterday: reset to 1
      newStreak = 1;
    }

    // check for 30-day milestone
    let milestone = false;
    let milestoneMessage: string | null = null;
    const updates: Record<string, unknown> = { consecutive_checkins: newStreak };

    if (newStreak > 0 && newStreak % 30 === 0) {
      milestone = true;
      milestoneMessage =
        "30 days. you earned a free month to give to someone.";

      // fetch current values to increment
      const { data: currentUser } = await admin
        .from("users")
        .select("invite_codes_remaining, gift_months_available")
        .eq("id", user.id)
        .single();

      updates.invite_codes_remaining =
        (currentUser?.invite_codes_remaining ?? 0) + 1;
      updates.gift_months_available =
        (currentUser?.gift_months_available ?? 0) + 1;
    }

    await admin.from("users").update(updates).eq("id", user.id);

    // --- inactivity alerts for circle members ---
    // fire-and-forget: check circle members who haven't checked in 3+ days
    checkCircleInactivity(user.id, admin).catch(() => {
      // ignore errors — this is best-effort
    });

    const result: Record<string, unknown> = { check_in: data, created: true };
    if (milestone) {
      result.milestone = true;
      result.message = milestoneMessage;
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("check-in error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}

// check inner circle for inactive members and send push notifications
async function checkCircleInactivity(
  userId: string,
  admin: ReturnType<typeof createAdminClient>
) {
  const today = new Date();

  // get circle members who have joined
  const { data: circle } = await admin
    .from("inner_circle")
    .select("member_name, circle_member_id")
    .eq("user_id", userId)
    .not("circle_member_id", "is", null);

  if (!circle || circle.length === 0) return;

  for (const member of circle) {
    if (!member.circle_member_id) continue;

    // check their most recent check-in
    const { data: lastCheckin } = await admin
      .from("check_ins")
      .select("date")
      .eq("user_id", member.circle_member_id)
      .order("date", { ascending: false })
      .limit(1)
      .single();

    if (!lastCheckin) continue;

    const lastDate = new Date(lastCheckin.date);
    const daysSince = Math.floor(
      (today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSince >= 3) {
      // send push notification to current user about inactive member
      // use internal API to send push
      try {
        const origin =
          process.env.NEXT_PUBLIC_APP_URL ||
          process.env.APP_URL ||
          "https://imout.club";

        await fetch(`${origin}/api/notifications/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: userId,
            title: "check on your circle",
            body: `${member.member_name} hasn't checked in for ${daysSince} days.`,
            url: "/brotherhood",
          }),
        });
      } catch {
        // ignore — best effort
      }
    }
  }
}
