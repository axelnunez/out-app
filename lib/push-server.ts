import webpush from "web-push";
import { createAdminClient } from "@/lib/supabase-admin";

// Server-only push sending. Import this from server code (API routes, cron)
// instead of calling /api/notifications/send over HTTP.

let vapidConfigured = false;

function configureVapid(): boolean {
  if (vapidConfigured) return true;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return false;
  webpush.setVapidDetails("mailto:hello@imout.club", publicKey, privateKey);
  vapidConfigured = true;
  return true;
}

// Only allow in-app paths ("/home"), never absolute or protocol-relative URLs,
// so a notification can't send someone to an outside site.
export function safeNotificationPath(url: unknown): string {
  if (typeof url !== "string") return "/home";
  if (!url.startsWith("/") || url.startsWith("//") || url.includes("\\")) {
    return "/home";
  }
  return url;
}

export type PushResult =
  | { success: true }
  | { success: false; reason: "not_configured" | "no_subscription" | "push_failed" };

export async function sendPushToUser(
  userId: string,
  payload: { title?: string; body: string; url?: string }
): Promise<PushResult> {
  if (!configureVapid()) return { success: false, reason: "not_configured" };

  const admin = createAdminClient();
  const { data: userData } = await admin
    .from("users")
    .select("push_subscription")
    .eq("id", userId)
    .single();

  if (!userData?.push_subscription) {
    return { success: false, reason: "no_subscription" };
  }

  try {
    await webpush.sendNotification(
      userData.push_subscription,
      JSON.stringify({
        title: payload.title || "out",
        body: payload.body,
        url: safeNotificationPath(payload.url),
      })
    );
    return { success: true };
  } catch (pushError: unknown) {
    // subscription expired or invalid — clear it
    const statusCode = (pushError as { statusCode?: number })?.statusCode;
    if (statusCode === 410 || statusCode === 404) {
      await admin
        .from("users")
        .update({ push_subscription: null })
        .eq("id", userId);
    }
    return { success: false, reason: "push_failed" };
  }
}
