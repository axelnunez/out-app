"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUp, Check, X, Mic, MicOff, Volume2, VolumeX, RefreshCw } from "lucide-react";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { useTTS } from "@/hooks/use-tts";
import { createClient } from "@/lib/supabase";
import { CoachMascot } from "@/components/coach-mascot";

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

const QUICK_REPLIES = [
  "how am I doing this week?",
  "I need motivation",
  "help me sleep better",
  "what should I focus on?",
];

function formatTime(dateStr: string): string {
  return new Date(dateStr)
    .toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .toLowerCase();
}

export default function CoachPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [todayCheckIn, setTodayCheckIn] = useState<CheckInSummary | null>(
    null
  );
  const [limitReached, setLimitReached] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failedMsgId, setFailedMsgId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    isListening,
    transcript,
    isSupported: micSupported,
    startListening,
    stopListening,
  } = useSpeechRecognition();
  const { isPlaying, playingMessageId, playMessage, stopPlaying } = useTTS();
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const lastMessageIdRef = useRef<string | null>(null);

  // load voice preference — default ON
  useEffect(() => {
    const stored = localStorage.getItem("out-voice-output");
    // default to ON if no preference stored
    if (stored === null || stored === "true") {
      setVoiceEnabled(true);
    }
  }, []);

  function toggleVoice() {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    localStorage.setItem("out-voice-output", String(next));
    if (!next && isPlaying) stopPlaying();
  }

  // auto-play when voiceEnabled + new assistant message arrives
  useEffect(() => {
    if (!voiceEnabled || messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (
      last.role === "assistant" &&
      last.id !== lastMessageIdRef.current
    ) {
      lastMessageIdRef.current = last.id;
      playMessage(last.content, last.id);
    }
  }, [messages, voiceEnabled, playMessage]);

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

  async function handleSend(text?: string) {
    const msg = (text || input).trim();
    if (!msg || sending) return;

    setInput("");
    setSending(true);

    // optimistic user message
    const tempUserMsg: Message = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: msg,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    setErrorMsg(null);
    setFailedMsgId(null);

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });

      const data = await res.json();

      if (data.error === "daily_limit") {
        setLimitReached(true);
        setSending(false);
        return;
      }

      if (data.error) {
        setErrorMsg("something went wrong. try again.");
        setFailedMsgId(tempUserMsg.id);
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
      setErrorMsg("message didn\u2019t send.");
      setFailedMsgId(tempUserMsg.id);
    }

    setSending(false);
    inputRef.current?.focus();
  }

  // build greeting for empty state
  function getGreeting(): string {
    const name = displayName || "there";
    if (todayCheckIn) {
      const count = [
        todayCheckIn.sleep,
        todayCheckIn.eat,
        todayCheckIn.move,
      ].filter(Boolean).length;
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
      const mood = todayCheckIn.mood
        ? MOOD_LABELS[todayCheckIn.mood]
        : "\u2014";

      return (
        <div className="flex items-center gap-3 text-xs text-muted overflow-x-auto whitespace-nowrap">
          <span className="flex items-center gap-1">
            sleep{" "}
            {s ? (
              <Check size={12} className="text-green" />
            ) : (
              <X size={12} className="text-red" />
            )}
          </span>
          <span className="text-border">|</span>
          <span className="flex items-center gap-1">
            eat{" "}
            {e ? (
              <Check size={12} className="text-green" />
            ) : (
              <X size={12} className="text-red" />
            )}
          </span>
          <span className="text-border">|</span>
          <span className="flex items-center gap-1">
            move{" "}
            {m ? (
              <Check size={12} className="text-green" />
            ) : (
              <X size={12} className="text-red" />
            )}
          </span>
          <span className="text-border">|</span>
          <span>mood: {mood}</span>
        </div>
      );
    }

    return (
      <p className="text-xs text-muted">
        you haven&apos;t checked in yet today
      </p>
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
      <div
        className="flex-shrink-0 bg-card border-b border-border"
        style={{ boxShadow: "var(--color-card-shadow)" }}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <CoachMascot size={32} mood="happy" />
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-semibold text-foreground">
              your coach
            </h1>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green" />
              <span className="text-xs text-muted">online</span>
            </div>
          </div>

          {/* voice toggle */}
          <button
            onClick={toggleVoice}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors flex-shrink-0 ${
              voiceEnabled
                ? "bg-accent/10 text-accent"
                : "text-muted/40 hover:text-muted"
            }`}
            title={voiceEnabled ? "voice on" : "voice off"}
          >
            {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
        <div className="px-4 pb-3">{renderBanner()}</div>
      </div>

      {/* messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* empty state greeting */}
        {messages.length === 0 && !sending && (
          <>
            <div className="flex justify-start gap-2">
              <CoachMascot size={24} mood="happy" className="mt-1 flex-shrink-0" />
              <div className="max-w-[80%]">
                <div className="bg-card text-foreground rounded-2xl rounded-bl-sm border border-border px-4 py-3 text-base">
                  {getGreeting()}
                </div>
              </div>
            </div>

            {/* quick reply pills */}
            <div className="flex flex-wrap gap-2 mt-2">
              {QUICK_REPLIES.map((reply) => (
                <button
                  key={reply}
                  onClick={() => handleSend(reply)}
                  className="bg-card border border-border text-foreground text-sm px-4 py-2 rounded-pill transition-colors hover:bg-border/50"
                  style={{ boxShadow: "var(--color-card-shadow)" }}
                >
                  {reply}
                </button>
              ))}
            </div>
          </>
        )}

        {/* message bubbles */}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start gap-2"
            }`}
          >
            {msg.role === "assistant" && (
              <CoachMascot size={24} mood="happy" className="mt-1 flex-shrink-0" />
            )}
            <div className="max-w-[80%]">
              <div
                className={`px-4 py-3 text-base ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-accent to-accent-light text-white rounded-2xl rounded-br-sm"
                    : "bg-card text-foreground rounded-2xl rounded-bl-sm border border-border"
                }`}
              >
                {msg.content}
              </div>
              <div
                className={`flex items-center gap-2 mt-1 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <p className="text-[11px] text-muted/60">
                  {formatTime(msg.created_at)}
                </p>
                {msg.role === "assistant" && (
                  <button
                    onClick={() => playMessage(msg.content, msg.id)}
                    className={`transition-colors ${
                      playingMessageId === msg.id
                        ? "text-accent"
                        : "text-muted/30 hover:text-muted"
                    }`}
                  >
                    {playingMessageId === msg.id && isPlaying ? (
                      <VolumeX size={12} />
                    ) : (
                      <Volume2 size={12} />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* error message with retry */}
        {errorMsg && (
          <div className="text-center py-2 flex items-center justify-center gap-2">
            <p className="text-red text-sm">{errorMsg}</p>
            {failedMsgId && (
              <button
                onClick={() => {
                  const failed = messages.find((m) => m.id === failedMsgId);
                  if (failed) {
                    // remove the failed message and resend
                    setMessages((prev) => prev.filter((m) => m.id !== failedMsgId));
                    setErrorMsg(null);
                    setFailedMsgId(null);
                    handleSend(failed.content);
                  }
                }}
                className="text-accent text-sm font-medium flex items-center gap-1 hover:text-accent-light transition-colors"
              >
                <RefreshCw size={12} />
                retry
              </button>
            )}
          </div>
        )}

        {/* typing indicator */}
        {sending && (
          <div className="flex justify-start gap-2">
            <CoachMascot size={28} mood="thinking" speaking className="flex-shrink-0" />
            <div className="bg-card rounded-2xl rounded-bl-sm border border-border px-4 py-3 flex items-center gap-1.5">
              <div className="typing-dot w-2 h-2 rounded-full bg-muted/50" />
              <div className="typing-dot w-2 h-2 rounded-full bg-muted/50" />
              <div className="typing-dot w-2 h-2 rounded-full bg-muted/50" />
            </div>
          </div>
        )}

        {/* daily limit message */}
        {limitReached && !isPro && (
          <div className="text-center py-3">
            <p className="text-muted text-sm">
              you&apos;ve used your 3 messages today. pro unlocks unlimited
              coaching.
            </p>
            <Link
              href="/settings"
              className="text-accent text-sm font-medium mt-1 inline-block transition-colors hover:text-accent-light"
            >
              upgrade
            </Link>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* listening indicator */}
      {isListening && (
        <div className="flex-shrink-0 bg-accent-bg px-4 py-2 border-t border-accent/20">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red animate-pulse" />
            <p className="text-accent text-xs font-medium">
              {transcript || "listening..."}
            </p>
          </div>
        </div>
      )}

      {/* input */}
      <div className="flex-shrink-0 bg-card border-t border-border px-4 py-3">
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
            disabled={sending || (limitReached && !isPro) || isListening}
            className="flex-1 bg-background rounded-full px-4 py-3 text-sm text-foreground placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-accent/20 transition-shadow disabled:opacity-50"
          />

          {/* mic button (only if supported) */}
          {micSupported && (
            <button
              onClick={() => {
                if (isListening) {
                  stopListening();
                } else {
                  startListening((text) => {
                    handleSend(text);
                  });
                }
              }}
              disabled={sending || (limitReached && !isPro)}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${
                isListening
                  ? "bg-red text-white animate-pulse"
                  : "bg-background text-muted border border-border hover:text-foreground hover:border-accent/40"
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              {isListening ? (
                <MicOff size={18} />
              ) : (
                <Mic size={18} />
              )}
            </button>
          )}

          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || sending || (limitReached && !isPro)}
            className="w-10 h-10 rounded-full bg-accent flex items-center justify-center transition-colors hover:bg-accent-light disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            <ArrowUp size={18} className="text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
