"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Wind,
  Moon,
  UtensilsCrossed,
  Footprints,
  Smartphone,
  X,
  ExternalLink,
  Phone,
  MessageSquare,
  Lock,
  Copy,
  Check,
  Music,
  Sun,
  Monitor,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase";
import { useTheme } from "@/components/theme-provider";

type Profile = {
  display_name: string;
  email: string;
  language: string;
  checkin_time: string;
  is_pro: boolean;
  is_student: boolean;
  invite_codes_remaining: number;
  gift_months_available: number;
  consecutive_checkins: number;
};

type CircleMember = {
  id: string;
  member_name: string;
  member_contact: string;
  status: string;
  circle_member_id: string | null;
};

type GuideKey = "sleep" | "food" | "movement" | "screen" | null;

const GUIDES: Record<
  "sleep" | "food" | "movement" | "screen",
  { title: string; points: string[] }
> = {
  sleep: {
    title: "sleep protocol",
    points: [
      "keep a consistent wake time, even on weekends.",
      "stop screens 60 minutes before bed. no exceptions.",
      "keep the room cold (65-68\u00b0F / 18-20\u00b0C) and fully dark.",
      "no caffeine after 2pm. it has a 6-hour half-life.",
      "if you can\u2019t sleep after 20 minutes, get up and read until tired.",
      "morning sunlight within 30 minutes of waking sets your circadian clock.",
    ],
  },
  food: {
    title: "food framework",
    points: [
      "eat real food. if it has a label with 10+ ingredients, skip it.",
      "protein at every meal. aim for 0.7g per pound of bodyweight daily.",
      "cook one meal a day. start with eggs. build from there.",
      "drink water before anything else in the morning. half your bodyweight in ounces daily.",
      "eat slowly. put the fork down between bites. meals should take 15+ minutes.",
      "prep on sunday. even just cutting vegetables saves decisions all week.",
    ],
  },
  movement: {
    title: "movement guide",
    points: [
      "walk 20 minutes a day. this alone changes everything.",
      "start with bodyweight: push-ups, squats, pull-ups. master the basics.",
      "consistency beats intensity. 3 times a week is better than 7 days then quitting.",
      "move in the morning if you can. it sets your energy for the day.",
      "stretch for 5 minutes after every session. your future self will thank you.",
      "find something you actually enjoy. discipline only gets you so far.",
    ],
  },
  screen: {
    title: "screen protocol",
    points: [
      "turn off all non-essential notifications. keep only calls and messages from real people.",
      "no phone in the bedroom. buy a $10 alarm clock.",
      "delete social media from your phone for one week. see what happens.",
      "set your phone to grayscale. color is designed to keep you scrolling.",
      "one screen at a time. if the TV is on, the phone is in another room.",
      "spend the first hour of your day offline. your brain will thank you.",
    ],
  },
};

export default function SettingsPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [circle, setCircle] = useState<CircleMember[]>([]);
  const [invitedByName, setInvitedByName] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState("");
  const [activeGuide, setActiveGuide] = useState<GuideKey>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [copied, setCopied] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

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

      const res = await fetch("/api/user");
      const data = await res.json();

      if (data.profile) {
        setProfile(data.profile);
        setNameValue(data.profile.display_name || "");
      }
      if (data.circle) setCircle(data.circle);
      if (data.invited_by_name) setInvitedByName(data.invited_by_name);

      setLoading(false);
    }
    load();
  }, []);

  async function updateField(field: string, value: string) {
    await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
  }

  async function handleNameSave() {
    if (nameValue.trim() && nameValue !== profile?.display_name) {
      await updateField("display_name", nameValue.trim());
      setProfile((prev) =>
        prev ? { ...prev, display_name: nameValue.trim() } : prev
      );
    }
    setEditingName(false);
  }

  async function handleCreateInvite() {
    if (creatingInvite || !profile || profile.invite_codes_remaining <= 0)
      return;
    setCreatingInvite(true);

    const res = await fetch("/api/invite/create", { method: "POST" });
    const data = await res.json();

    if (data.code) {
      setInviteCode(data.code);
      setProfile((prev) =>
        prev
          ? { ...prev, invite_codes_remaining: prev.invite_codes_remaining - 1 }
          : prev
      );
    }
    setCreatingInvite(false);
  }

  async function handleCopyInvite() {
    if (!inviteCode) return;
    const url = `${window.location.origin}/invite/${inviteCode}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleExport() {
    window.open("/api/user/export", "_blank");
  }

  async function handleDeleteAll() {
    setDeleting(true);
    const res = await fetch("/api/user/data", { method: "DELETE" });
    const data = await res.json();

    if (data.success) {
      const supabase = createClient();
      await supabase.auth.signOut();
      window.location.href = "/";
    } else {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  }

  if (loading) {
    return (
      <div className="p-section-gap space-y-4">
        <div className="skeleton h-8 w-32" />
        <div className="skeleton h-20 w-full" />
        <div className="skeleton h-20 w-full" />
        <div className="skeleton h-20 w-full" />
      </div>
    );
  }

  return (
    <div className="p-section-gap pb-32">
      {/* header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => router.push("/home")}
          className="text-foreground hover:text-muted transition-colors"
        >
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-2xl font-bold text-foreground">settings</h1>
      </div>

      {/* ─── ACCOUNT ─── */}
      <section>
        <p className="text-foreground text-base font-medium mb-3">account</p>
        <div
          className="bg-card rounded-card divide-y divide-border"
          style={{ boxShadow: "var(--color-card-shadow)" }}
        >
          {/* display name */}
          <div className="p-card-padding">
            <label className="text-muted text-xs">name</label>
            {editingName ? (
              <input
                ref={nameInputRef}
                type="text"
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                onBlur={handleNameSave}
                onKeyDown={(e) => e.key === "Enter" && handleNameSave()}
                className="block w-full text-foreground text-sm mt-1 bg-transparent border-b border-accent/30 outline-none pb-1"
                autoFocus
              />
            ) : (
              <p
                onClick={() => {
                  setEditingName(true);
                  setTimeout(() => nameInputRef.current?.focus(), 50);
                }}
                className="text-foreground text-sm mt-1 cursor-pointer"
              >
                {profile?.display_name || "tap to set name"}
              </p>
            )}
          </div>

          {/* email */}
          <div className="p-card-padding">
            <label className="text-muted text-xs">email</label>
            <p className="text-foreground text-sm mt-1">{profile?.email || "\u2014"}</p>
          </div>

          {/* dark mode toggle */}
          <div className="p-card-padding">
            <label className="text-muted text-xs">theme</label>
            <div className="flex bg-background rounded-pill overflow-hidden mt-2">
              <button
                onClick={() => setTheme("light")}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
                  theme === "light"
                    ? "bg-accent text-white"
                    : "text-muted"
                }`}
              >
                <Sun size={12} />
                light
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
                  theme === "dark"
                    ? "bg-accent text-white"
                    : "text-muted"
                }`}
              >
                <Moon size={12} />
                dark
              </button>
              <button
                onClick={() => setTheme("system")}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
                  theme === "system"
                    ? "bg-accent text-white"
                    : "text-muted"
                }`}
              >
                <Monitor size={12} />
                system
              </button>
            </div>
          </div>

          {/* language */}
          <div className="p-card-padding flex items-center justify-between">
            <div>
              <label className="text-muted text-xs">language</label>
              <p className="text-foreground text-sm mt-1">
                {profile?.language === "es" ? "espa\u00f1ol" : "english"}
              </p>
            </div>
            <div className="flex bg-background rounded-pill overflow-hidden">
              <button
                onClick={() => {
                  updateField("language", "en");
                  setProfile((prev) =>
                    prev ? { ...prev, language: "en" } : prev
                  );
                }}
                className={`px-3 py-1 text-xs font-medium transition-colors ${
                  profile?.language === "en"
                    ? "bg-accent text-white"
                    : "text-muted"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => {
                  updateField("language", "es");
                  setProfile((prev) =>
                    prev ? { ...prev, language: "es" } : prev
                  );
                }}
                className={`px-3 py-1 text-xs font-medium transition-colors ${
                  profile?.language === "es"
                    ? "bg-accent text-white"
                    : "text-muted"
                }`}
              >
                ES
              </button>
            </div>
          </div>

          {/* check-in time */}
          <div className="p-card-padding flex items-center justify-between">
            <div>
              <label className="text-muted text-xs">check-in reminder</label>
              <p className="text-foreground text-sm mt-1">
                {profile?.checkin_time?.slice(0, 5) || "08:00"}
              </p>
            </div>
            <input
              type="time"
              value={profile?.checkin_time?.slice(0, 5) || "08:00"}
              onChange={(e) => {
                const val = e.target.value;
                updateField("checkin_time", val + ":00");
                setProfile((prev) =>
                  prev ? { ...prev, checkin_time: val + ":00" } : prev
                );
              }}
              className="text-sm text-foreground bg-background rounded-btn px-3 py-1.5"
            />
          </div>
        </div>
      </section>

      <Divider />

      {/* ─── MY CIRCLE ─── */}
      <section>
        <p className="text-foreground text-base font-medium mb-3">my circle</p>

        {invitedByName && (
          <p className="text-muted text-xs mb-3">
            invited by {invitedByName}
          </p>
        )}

        <div
          className="bg-card rounded-card divide-y divide-border"
          style={{ boxShadow: "var(--color-card-shadow)" }}
        >
          {circle.length === 0 ? (
            <div className="p-card-padding">
              <p className="text-muted text-sm">no one in your circle yet</p>
            </div>
          ) : (
            circle.map((m) => (
              <div key={m.id} className="p-card-padding">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-foreground text-sm font-medium">
                      {m.member_name}
                    </p>
                    <p className="text-muted text-xs mt-0.5">
                      {m.member_contact}
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-pill ${
                      m.status === "active"
                        ? "bg-green/10 text-green"
                        : "bg-border text-muted"
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* invite section */}
        {profile && profile.invite_codes_remaining > 0 && (
          <div className="mt-3">
            {inviteCode ? (
              <div
                className="bg-card rounded-card p-card-padding"
                style={{ boxShadow: "var(--color-card-shadow)" }}
              >
                <p className="text-muted text-xs mb-2">share this link</p>
                <div className="flex items-center gap-2">
                  <p className="text-foreground text-sm flex-1 truncate font-mono">
                    {typeof window !== "undefined"
                      ? `${window.location.origin}/invite/${inviteCode}`
                      : `/invite/${inviteCode}`}
                  </p>
                  <button
                    onClick={handleCopyInvite}
                    className="text-accent flex-shrink-0"
                  >
                    {copied ? <Check size={18} /> : <Copy size={18} />}
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={handleCreateInvite}
                disabled={creatingInvite}
                className="w-full bg-accent text-white text-sm font-medium py-3 rounded-btn transition-colors hover:bg-accent-light disabled:opacity-50"
              >
                {creatingInvite ? "creating..." : "invite someone"}
              </button>
            )}
            <p className="text-muted/60 text-xs mt-2 text-center">
              {profile.invite_codes_remaining} invite
              {profile.invite_codes_remaining !== 1 ? "s" : ""} remaining
            </p>
          </div>
        )}
      </section>

      <Divider />

      {/* ─── SUBSCRIPTION ─── */}
      <section>
        <p className="text-foreground text-base font-medium mb-3">subscription</p>
        <div
          className="bg-card rounded-card p-card-padding"
          style={{ boxShadow: "var(--color-card-shadow)" }}
        >
          {profile?.is_student ? (
            <div className="flex items-center gap-2">
              <span className="bg-green/10 text-green text-xs font-medium px-3 py-1 rounded-pill">
                student plan
              </span>
              <p className="text-muted text-xs">pro features free</p>
            </div>
          ) : profile?.is_pro ? (
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-accent/10 text-accent text-xs font-medium px-3 py-1 rounded-pill">
                  pro plan
                </span>
              </div>
              <button className="text-accent text-xs mt-3 underline">
                manage subscription
              </button>
            </div>
          ) : (
            <div>
              <p className="text-foreground text-sm font-medium">free plan</p>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between text-muted">
                  <span>daily check-in</span>
                  <span className="text-green">&#10003;</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>daily song</span>
                  <span className="text-green">&#10003;</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>ai coach (3 msgs/day)</span>
                  <span className="text-green">&#10003;</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>unlimited coach</span>
                  <Lock size={12} className="text-muted/40" />
                </div>
                <div className="flex justify-between text-muted">
                  <span>full journey history</span>
                  <Lock size={12} className="text-muted/40" />
                </div>
                <div className="flex justify-between text-muted">
                  <span>data export</span>
                  <Lock size={12} className="text-muted/40" />
                </div>
              </div>
              <button className="w-full bg-accent text-white text-sm font-medium py-3 rounded-btn mt-4 transition-colors hover:bg-accent-light">
                upgrade to pro — $14.99/month
              </button>
            </div>
          )}
        </div>

        {profile && profile.gift_months_available > 0 && (
          <div className="bg-orange/10 rounded-card p-card-padding mt-3">
            <p className="text-foreground text-sm font-medium">
              you have {profile.gift_months_available} free month
              {profile.gift_months_available !== 1 ? "s" : ""} to gift
            </p>
            <p className="text-muted text-xs mt-1">
              earned from your 30-day streak. share with someone who needs it.
            </p>
          </div>
        )}
      </section>

      <Divider />

      {/* ─── TOOLS ─── */}
      <section>
        <p className="text-foreground text-base font-medium mb-3">tools</p>

        {/* breathing exercise */}
        <Link
          href="/breathe"
          className="bg-card rounded-card p-card-padding flex items-center gap-3 mb-3"
          style={{ boxShadow: "var(--color-card-shadow)" }}
        >
          <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
            <Wind size={18} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-foreground text-sm font-medium">breathing exercise</p>
            <p className="text-muted text-xs mt-0.5">
              guided breathing, 1-5 minutes
            </p>
          </div>
        </Link>

        {/* music */}
        <Link
          href="/music"
          className="bg-card rounded-card p-card-padding flex items-center gap-3 mb-3"
          style={{ boxShadow: "var(--color-card-shadow)" }}
        >
          <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
            <Music size={18} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-foreground text-sm font-medium">music</p>
            <p className="text-muted text-xs mt-0.5">
              your daily song + playlists
            </p>
          </div>
        </Link>

        {/* resource guides */}
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              {
                key: "sleep" as const,
                icon: <Moon size={16} className="text-accent" />,
                label: "sleep protocol",
              },
              {
                key: "food" as const,
                icon: <UtensilsCrossed size={16} className="text-green" />,
                label: "food framework",
              },
              {
                key: "movement" as const,
                icon: <Footprints size={16} className="text-orange" />,
                label: "movement guide",
              },
              {
                key: "screen" as const,
                icon: <Smartphone size={16} className="text-foreground" />,
                label: "screen protocol",
              },
            ] as const
          ).map((guide) => (
            <button
              key={guide.key}
              onClick={() => setActiveGuide(guide.key)}
              className="bg-card rounded-card p-card-padding text-left"
              style={{ boxShadow: "var(--color-card-shadow)" }}
            >
              <div className="w-8 h-8 rounded-lg bg-background flex items-center justify-center mb-2">
                {guide.icon}
              </div>
              <p className="text-foreground text-sm font-medium">{guide.label}</p>
            </button>
          ))}
        </div>
      </section>

      <Divider />

      {/* ─── GET SUPPORT ─── */}
      <section>
        <p className="text-foreground text-base font-medium mb-3">get support</p>
        <div
          className="bg-card rounded-card divide-y divide-border"
          style={{ boxShadow: "var(--color-card-shadow)" }}
        >
          <a
            href="tel:988"
            className="p-card-padding flex items-center gap-3"
          >
            <Phone size={16} className="text-muted flex-shrink-0" />
            <div className="flex-1">
              <p className="text-foreground text-sm">988 suicide & crisis lifeline</p>
            </div>
            <ExternalLink size={14} className="text-muted/40" />
          </a>
          <a
            href="sms:741741&body=HOME"
            className="p-card-padding flex items-center gap-3"
          >
            <MessageSquare size={16} className="text-muted flex-shrink-0" />
            <div className="flex-1">
              <p className="text-foreground text-sm">
                crisis text line: text HOME to 741741
              </p>
            </div>
            <ExternalLink size={14} className="text-muted/40" />
          </a>
          <a
            href="tel:8009112000"
            className="p-card-padding flex items-center gap-3"
          >
            <Phone size={16} className="text-muted flex-shrink-0" />
            <div className="flex-1">
              <p className="text-foreground text-sm">
                l&iacute;nea de la vida: 800 911 2000
              </p>
            </div>
            <ExternalLink size={14} className="text-muted/40" />
          </a>
          <a
            href="https://www.psychologytoday.com/us/therapists"
            target="_blank"
            rel="noopener noreferrer"
            className="p-card-padding flex items-center gap-3"
          >
            <ExternalLink size={16} className="text-muted flex-shrink-0" />
            <div className="flex-1">
              <p className="text-foreground text-sm">find a therapist near you</p>
            </div>
            <ExternalLink size={14} className="text-muted/40" />
          </a>
        </div>
        <p className="text-muted/60 text-xs mt-3">
          out is a wellness tool, not a medical or crisis service.
        </p>
      </section>

      <Divider />

      {/* ─── DATA ─── */}
      <section>
        <p className="text-foreground text-base font-medium mb-3">data</p>
        <div className="space-y-3">
          <button
            onClick={handleExport}
            className={`w-full bg-card rounded-card p-card-padding text-left flex items-center justify-between ${
              !profile?.is_pro && !profile?.is_student
                ? "opacity-50"
                : ""
            }`}
            disabled={!profile?.is_pro && !profile?.is_student}
            style={{ boxShadow: "var(--color-card-shadow)" }}
          >
            <div>
              <p className="text-foreground text-sm font-medium">export my data</p>
              {!profile?.is_pro && !profile?.is_student && (
                <p className="text-muted text-xs mt-0.5 flex items-center gap-1">
                  <Lock size={10} /> pro only
                </p>
              )}
            </div>
          </button>

          <button
            onClick={() => setShowDeleteModal(true)}
            className="w-full bg-card rounded-card p-card-padding text-left"
            style={{ boxShadow: "var(--color-card-shadow)" }}
          >
            <p className="text-red text-sm font-medium">delete all my data</p>
            <p className="text-muted text-xs mt-1">
              we don&apos;t want your data. we want your freedom.
            </p>
          </button>
        </div>
      </section>

      <Divider />

      {/* ─── LOG OUT ─── */}
      <section>
        <button
          onClick={async () => {
            const supabase = createClient();
            await supabase.auth.signOut();
            window.location.href = "/";
          }}
          className="w-full bg-card rounded-card p-card-padding flex items-center gap-3 transition-colors hover:bg-background"
          style={{ boxShadow: "var(--color-card-shadow)" }}
        >
          <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center flex-shrink-0">
            <LogOut size={18} className="text-muted" />
          </div>
          <p className="text-foreground text-sm font-medium">log out</p>
        </button>
      </section>

      <Divider />

      {/* ─── ABOUT ─── */}
      <section>
        <p className="text-foreground text-base font-medium mb-3">about</p>
        <div
          className="bg-card rounded-card divide-y divide-border"
          style={{ boxShadow: "var(--color-card-shadow)" }}
        >
          <div className="p-card-padding">
            <p className="text-foreground text-sm">about out</p>
            <p className="text-muted text-xs mt-1">
              helping men build the basics. sleep, food, movement, connection.
            </p>
          </div>
          <a
            href="/privacy"
            className="p-card-padding flex items-center justify-between"
          >
            <p className="text-foreground text-sm">privacy policy</p>
            <ExternalLink size={14} className="text-muted/40" />
          </a>
          <a
            href="/terms"
            className="p-card-padding flex items-center justify-between"
          >
            <p className="text-foreground text-sm">terms of service</p>
            <ExternalLink size={14} className="text-muted/40" />
          </a>
          <a
            href="https://axelnunez.com"
            target="_blank"
            rel="noopener noreferrer"
            className="p-card-padding flex items-center justify-between"
          >
            <p className="text-foreground text-sm">
              built by axel from mexico city
            </p>
            <ExternalLink size={14} className="text-muted/40" />
          </a>
          <div className="p-card-padding">
            <p className="text-muted text-xs">v0.1.0</p>
          </div>
        </div>
      </section>

      {/* ─── GUIDE MODAL ─── */}
      {activeGuide && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6"
          onClick={() => setActiveGuide(null)}
        >
          <div
            className="bg-card rounded-2xl w-full max-w-sm max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 pb-0">
              <h2 className="text-foreground text-lg font-bold">
                {GUIDES[activeGuide].title}
              </h2>
              <button
                onClick={() => setActiveGuide(null)}
                className="text-muted/60 hover:text-muted transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {GUIDES[activeGuide].points.map((point, i) => (
                <div key={i} className="flex gap-3">
                  <span className="text-accent text-sm font-medium flex-shrink-0 mt-0.5">
                    {i + 1}.
                  </span>
                  <p className="text-foreground text-sm leading-relaxed">{point}</p>
                </div>
              ))}
            </div>
            <div className="p-5 pt-0">
              <button
                onClick={() => setActiveGuide(null)}
                className="w-full bg-accent text-white text-sm font-medium py-3 rounded-btn transition-colors hover:bg-accent-light"
              >
                close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── DELETE CONFIRMATION MODAL ─── */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6"
          onClick={() => !deleting && setShowDeleteModal(false)}
        >
          <div
            className="bg-card rounded-2xl w-full max-w-sm p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-foreground text-lg font-bold mb-3">
              delete everything?
            </h2>
            <p className="text-muted text-sm mb-6">
              this permanently deletes everything. there&apos;s no going back.
            </p>
            <div className="space-y-2">
              <button
                onClick={handleDeleteAll}
                disabled={deleting}
                className="w-full bg-red text-white text-sm font-medium py-3 rounded-btn transition-colors hover:bg-red/90 disabled:opacity-50"
              >
                {deleting ? "deleting..." : "delete everything"}
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="w-full bg-background text-foreground text-sm font-medium py-3 rounded-btn transition-colors hover:bg-border"
              >
                cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Divider() {
  return <div className="border-t border-border my-6" />;
}
