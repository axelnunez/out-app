import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { COACH_SYSTEM_PROMPT } from "@/lib/coach-prompt";

const FREE_DAILY_LIMIT = 3;

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const { message } = await request.json();

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: "message required" }, { status: 400 });
    }

    const admin = createAdminClient();

    // get user profile
    const { data: profile } = await admin
      .from("users")
      .select("display_name, is_pro, consecutive_checkins")
      .eq("id", user.id)
      .single();

    // check daily message limit for free users
    if (!profile?.is_pro) {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      const { count } = await admin
        .from("messages")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("role", "user")
        .gte("created_at", todayStart.toISOString());

      if ((count ?? 0) >= FREE_DAILY_LIMIT) {
        return NextResponse.json(
          { error: "daily_limit", limit: FREE_DAILY_LIMIT },
          { status: 429 }
        );
      }
    }

    // load conversation history (last 20 messages)
    const { data: history } = await admin
      .from("messages")
      .select("role, content")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(20);

    // load last 7 days of check-ins
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data: checkIns } = await admin
      .from("check_ins")
      .select("date, mood, sleep, sleep_hours, eat, eat_quality, move, move_type, move_duration")
      .eq("user_id", user.id)
      .gte("date", sevenDaysAgo.toISOString().split("T")[0])
      .order("date", { ascending: false });

    // load today's song
    const today = new Date().toISOString().split("T")[0];
    const { data: todaySong } = await admin
      .from("daily_songs")
      .select("title, artist")
      .eq("user_id", user.id)
      .eq("date", today)
      .single();

    // build user context
    const contextParts: string[] = [];
    contextParts.push(`User's name: ${profile?.display_name || "unknown"}`);
    contextParts.push(
      `Consecutive check-in streak: ${profile?.consecutive_checkins ?? 0} days`
    );

    if (checkIns && checkIns.length > 0) {
      const checkInSummary = checkIns.map((c) => {
        const moods = ["", "struggling", "rough", "okay", "good", "great"];
        const parts = [`${c.date}:`];
        if (c.mood) parts.push(`mood=${moods[c.mood]}`);
        parts.push(`sleep=${c.sleep ? "yes" : "no"}`);
        if (c.sleep_hours) parts.push(`(${c.sleep_hours}h)`);
        parts.push(`eat=${c.eat ? "yes" : "no"}`);
        parts.push(`move=${c.move ? "yes" : "no"}`);
        if (c.move_type) parts.push(`(${c.move_type})`);
        return parts.join(" ");
      });
      contextParts.push(`Last 7 days of check-ins:\n${checkInSummary.join("\n")}`);
    } else {
      contextParts.push("No check-in data available yet.");
    }

    if (todaySong) {
      contextParts.push(
        `Today's song: "${todaySong.title}" by ${todaySong.artist}`
      );
    }

    const userContext = contextParts.join("\n\n");

    // build messages for Claude
    const claudeMessages: { role: "user" | "assistant"; content: string }[] = [];

    if (history) {
      for (const msg of history) {
        claudeMessages.push({
          role: msg.role as "user" | "assistant",
          content: msg.content,
        });
      }
    }

    claudeMessages.push({ role: "user", content: message.trim() });

    // call Claude
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const response = await anthropic.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 1500,
      system: `${COACH_SYSTEM_PROMPT}\n\n--- CURRENT USER CONTEXT ---\n${userContext}`,
      messages: claudeMessages,
    });

    const textBlock = response.content.find((block) => block.type === "text");
    const assistantContent =
      textBlock && textBlock.type === "text" ? textBlock.text : "";

    if (!assistantContent) {
      throw new Error(`coach returned no text (stop_reason: ${response.stop_reason})`);
    }

    // save both messages to DB
    await admin.from("messages").insert([
      { user_id: user.id, role: "user", content: message.trim() },
      { user_id: user.id, role: "assistant", content: assistantContent },
    ]);

    return NextResponse.json({ response: assistantContent });
  } catch (err) {
    console.error("coach error:", err);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}
