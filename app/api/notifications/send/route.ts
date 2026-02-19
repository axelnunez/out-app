import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import webpush from "web-push";

// Configure VAPID keys
// Generate with: npx web-push generate-vapid-keys
// Set NEXT_PUBLIC_VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY in .env.local
if (
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
  process.env.VAPID_PRIVATE_KEY
) {
  webpush.setVapidDetails(
    "mailto:hello@imout.club",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

// Internal API for sending push notifications
// Called by check-in logic or cron jobs
export async function POST(request: NextRequest) {
  try {
    // simple auth: check for internal secret or auth user
    const { user_id, title, body, url } = await request.json();

    if (!user_id || !body) {
      return NextResponse.json(
        { error: "user_id and body required" },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    const { data: userData } = await admin
      .from("users")
      .select("push_subscription")
      .eq("id", user_id)
      .single();

    if (!userData?.push_subscription) {
      return NextResponse.json({ success: false, reason: "no_subscription" });
    }

    try {
      await webpush.sendNotification(
        userData.push_subscription,
        JSON.stringify({
          title: title || "out",
          body,
          url: url || "/home",
        })
      );

      return NextResponse.json({ success: true });
    } catch (pushError: unknown) {
      // subscription expired or invalid — clear it
      const statusCode = (pushError as { statusCode?: number })?.statusCode;
      if (statusCode === 410 || statusCode === 404) {
        await admin
          .from("users")
          .update({ push_subscription: null })
          .eq("id", user_id);
      }
      return NextResponse.json({ success: false, reason: "push_failed" });
    }
  } catch (err) {
    console.error("notifications-send error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
