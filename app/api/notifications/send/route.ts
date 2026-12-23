import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { sendPushToUser } from "@/lib/push-server";

// Internal API for sending push notifications (e.g. from a cron job).
// Requires `Authorization: Bearer <INTERNAL_API_SECRET>`. Server code in this
// app should import sendPushToUser from lib/push-server instead.

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) return false; // fail closed when not configured

  const header = request.headers.get("authorization") || "";
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(header);
  return (
    actual.length === expected.length && timingSafeEqual(actual, expected)
  );
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const { user_id, title, body, url } = await request.json();

    if (typeof user_id !== "string" || typeof body !== "string" || !body) {
      return NextResponse.json(
        { error: "user_id and body required" },
        { status: 400 }
      );
    }

    const result = await sendPushToUser(user_id, { title, body, url });
    return NextResponse.json(result);
  } catch (err) {
    console.error("notifications-send error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
