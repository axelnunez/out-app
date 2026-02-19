"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUp, Check, X } from "lucide-react";
import { createClient } from "@/lib/supabase";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

type CheckInSummary = {
  sleep: boolean;
  eat: boolean;
  move: boolean;
  mood: number | null;
};

const MOOD_LABELS = ["", "struggling", "rough", "okay", "good", "great"];

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).toLowerCase();
}

export default function CoachPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [todayCheckIn, setTodayCheckIn] = useState<CheckInSummary | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // scroll to bottom
  function scrollToBottom() {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  }

  // load messages, profile, check-in
  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const [messagesRes, profileRes, checkInRes] = await Promise.all([
        fetch("/api/coach/messages").then((r) => r.json()),
        supabase
          .from("users")
          .select("display_name, is_pro")
          .eq("id", user.id)
          .single(),
        fetch("/api/check-in/today").then((r) => r.json()),
      ]);

      if (messagesRes.messages) {
        setMessages(messagesRes.messages);
      }

      if (profileRes.data) {
        setDisplayName(profileRes.data.display_name);
        setIsPro(profileRes.data.is_pro);
      }

      if (checkInRes.check_in) {
        setTodayCheckIn({
          sleep: checkInRes.check_in.sleep,
          eat: checkInRes.check_in.eat,
          move: checkInRes.check_in.move,
          mood: checkInRes.check_in.mood,
        });
      }

      setLoading(false);
    }

    load();
  }, []);

  // auto-scroll when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  async function handleSend() {
    const text = input.trim();
    if (!text || sending) return;

    setInput("");
    setSending(true);

    // optimistic user message
    const tempUserMsg: Message = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    setErrorMsg(null);

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const data = await res.json();

      if (data.error === "daily_limit") {
        setLimitReached(true);
        setSending(false);
        return;
      }

      if (data.error) {
        setErrorMsg("something went wrong. try again.");
        setSending(false);
        return;
      }

      if (data.response) {
        const assistantMsg: Message = {
          id: `temp-${Date.now()}-a`,
          role: "assistant",
          content: data.response,
          created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      }
    } catch {
      setErrorMsg("something went wrong. try again.");
    }

    setSending(false);
    inputRef.current?.focus();
  }

  // build greeting for empty state
  function getGreeting(): string {
    const name = displayName || "there";
    if (todayCheckIn) {
      const count = [todayCheckIn.sleep, todayCheckIn.eat, todayCheckIn.move].filter(Boolean).length;
      const moodText = todayCheckIn.mood
        ? MOOD_LABELS[todayCheckIn.mood]
        : null;
      let greeting = `hey ${name}. ${count} out of 3 today.`;
      if (moodText) {
        greeting += ` feeling ${moodText}.`;
      }
      greeting += " what's on your mind?";
      return greeting;
    }
    return `hey ${name}. haven't seen your check-in yet. how's the day going?`;
  }

  // check-in banner
  function renderBanner() {
    if (todayCheckIn) {
      const s = todayCheckIn.sleep;
      const e = todayCheckIn.eat;
      const m = todayCheckIn.move;
      const mood = todayCheckIn.mood ? MOOD_LABELS[todayCheckIn.mood] : "—";

      return (
        <div className="flex items-center gap-3 text-xs text-gray overflow-x-auto whitespace-nowrap">
          <span className="flex items-center gap-1">
            sleep {s ? <Check size={12} className="text-green" /> : <X size={12} className="text-red" />}
          </span>
          <span className="text-gray/30">|</span>
          <span className="flex items-center gap-1">
            eat {e ? <Check size={12} className="text-green" /> : <X size={12} className="text-red" />}
          </span>
          <span className="text-gray/30">|</span>
          <span className="flex items-center gap-1">
            move {m ? <Check size={12} className="text-green" /> : <X size={12} className="text-red" />}
          </span>
          <span className="text-gray/30">|</span>
          <span>mood: {mood}</span>
        </div>
      );
    }

    return (
      <p className="text-xs text-gray">you haven&apos;t checked in yet today</p>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col h-[calc(100vh-6rem)]">
        <div className="p-4 space-y-3">
          <div className="skeleton h-6 w-32" />
          <div className="skeleton h-4 w-full" />
        </div>
        <div className="flex-1 p-4 space-y-4">
          <div className="skeleton h-16 w-3/4" />
          <div className="skeleton h-10 w-1/2 ml-auto" />
          <div className="skeleton h-16 w-3/4" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      {/* header */}
      <div className="flex-shrink-0 bg-white border-b border-light-gray">
        <div className="flex items-center gap-3 px-4 py-3">
          <Link
            href="/home"
            className="text-navy transition-colors hover:text-navy/70"
          >
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-lg font-semibold text-navy">your coach</h1>
        </div>
        <div className="px-4 pb-3">{renderBanner()}</div>
      </div>

      {/* messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* empty state greeting */}
        {messages.length === 0 && !sending && (
          <div className="flex justify-start">
            <div className="max-w-[80%]">
              <div className="bg-white text-navy rounded-2xl rounded-bl-sm shadow-sm px-4 py-3 text-base">
                {getGreeting()}
              </div>
            </div>
          </div>
        )}

        {/* message bubbles */}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div className="max-w-[80%]">
              <div
                className={`px-4 py-3 text-base ${
                  msg.role === "user"
                    ? "bg-blue text-white rounded-2xl rounded-br-sm"
                    : "bg-white text-navy rounded-2xl rounded-bl-sm shadow-sm"
                }`}
              >
                {msg.content}
              </div>
              <p
                className={`text-[11px] text-gray/60 mt-1 ${
                  msg.role === "user" ? "text-right" : "text-left"
                }`}
              >
                {formatTime(msg.created_at)}
              </p>
            </div>
          </div>
        ))}

        {/* error message */}
        {errorMsg && (
          <div className="text-center py-2">
            <p className="text-red text-sm">{errorMsg}</p>
          </div>
        )}

        {/* typing indicator */}
        {sending && (
          <div className="flex justify-start">
            <div className="bg-white rounded-2xl rounded-bl-sm shadow-sm px-4 py-3 flex items-center gap-1.5">
              <div className="typing-dot w-2 h-2 rounded-full bg-gray/50" />
              <div className="typing-dot w-2 h-2 rounded-full bg-gray/50" />
              <div className="typing-dot w-2 h-2 rounded-full bg-gray/50" />
            </div>
          </div>
        )}

        {/* daily limit message */}
        {limitReached && !isPro && (
          <div className="text-center py-3">
            <p className="text-gray text-sm">
              you&apos;ve used your 3 messages today. pro unlocks unlimited
              coaching.
            </p>
            <Link
              href="/settings"
              className="text-blue text-sm font-medium mt-1 inline-block transition-colors hover:text-blue/80"
            >
              upgrade
            </Link>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* input */}
      <div className="flex-shrink-0 bg-white border-t border-light-gray px-4 py-3">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="talk to your coach..."
            disabled={sending || (limitReached && !isPro)}
            className="flex-1 bg-light-gray rounded-full px-4 py-3 text-sm text-navy placeholder:text-gray/50 focus:outline-none focus:ring-2 focus:ring-blue/20 transition-shadow disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || sending || (limitReached && !isPro)}
            className="w-10 h-10 rounded-full bg-blue flex items-center justify-center transition-colors hover:bg-blue/90 disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            <ArrowUp size={18} className="text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
