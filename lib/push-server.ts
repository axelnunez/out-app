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

// Browser push services. The server POSTs to a subscription's endpoint, so
// accepting any URL would let a user make the server call arbitrary hosts.
const PUSH_HOSTS = [
  "fcm.googleapis.com", // Chrome, Edge, Android
  "updates.push.services.mozilla.com", // Firefox
];
const PUSH_HOST_SUFFIXES = [
  ".push.apple.com", // Safari (web.push.apple.com)
  ".notify.windows.com", // legacy Edge
];

export type PushSubscriptionJSON = {
  endpoint: string;
  expirationTime?: number | null;
  keys: { p256dh: string; auth: string };
};

// Returns a clean copy of a valid subscription, or null.
export function validatePushSubscription(
  sub: unknown
): PushSubscriptionJSON | null {
  if (!sub || typeof sub !== "object") return null;
  const { endpoint, expirationTime, keys } = sub as Record<string, unknown>;
  if (typeof endpoint !== "string" || endpoint.length > 2048) return null;

  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.port !== "" || url.username || url.password) {
    return null;
  }
  const host = url.hostname.toLowerCase();
  const allowed =
    PUSH_HOSTS.includes(host) ||
    PUSH_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix));
  if (!allowed) return null;

  const k = keys as Record<string, unknown> | undefined;
  if (
    !k ||
    typeof k.p256dh !== "string" ||
    typeof k.auth !== "string" ||
    k.p256dh.length > 256 ||
    k.auth.length > 256
  ) {
    return null;
  }

  return {
    endpoint,
    expirationTime: typeof expirationTime === "number" ? expirationTime : null,
    keys: { p256dh: k.p256dh, auth: k.auth },
  };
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

  // re-check stored subscriptions too: rows saved before validation existed
  // could point anywhere
  const subscription = validatePushSubscription(userData?.push_subscription);
  if (!subscription) {
    return { success: false, reason: "no_subscription" };
  }

  try {
    await webpush.sendNotification(
      subscription,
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
