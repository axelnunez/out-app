"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Heart,
  Music,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase";
import { FadeIn } from "@/components/fade-in";
import { Ring } from "@/components/ring";
import { EmptyStateIllustration } from "@/components/empty-state-illustration";

type CircleMember = {
  id: string;
  name: string;
  joined: boolean;
  circle_member_id: string | null;
  has_checked_in_today: boolean;
  mood_trend: "up" | "down" | "stable";
  today_song: { title: string; artist: string; album_art_url: string } | null;
};

type Challenge = {
  id: string;
  title: string;
  description: string;
  days_remaining: number;
  joined: boolean;
  user_progress: number;
};

type Activity = {
  user_id: string;
  name: string;
  type: "checkin" | "song";
  detail: string | null;
  reacted: boolean;
};

function MoodIcon({ trend }: { trend: string }) {
  if (trend === "up")
    return <TrendingUp size={14} className="text-green" />;
  if (trend === "down")
    return <TrendingDown size={14} className="text-red" />;
  return <Minus size={14} className="text-muted" />;
}

const TREND_LABELS: Record<CircleMember["mood_trend"], string> = {
  up: "mood trending up",
  down: "mood trending down",
  stable: "mood steady",
};

export default function BrotherhoodPage() {
  const [loading, setLoading] = useState(true);
  const [streak, setStreak] = useState(0);
  const [members, setMembers] = useState<CircleMember[]>([]);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [joiningChallenge, setJoiningChallenge] = useState(false);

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

      // get streak first to decide lock/unlock
      const { data: profile } = await supabase
        .from("users")
        .select("consecutive_checkins")
        .eq("id", user.id)
        .single();

      const currentStreak = profile?.consecutive_checkins ?? 0;
      setStreak(currentStreak);

      if (currentStreak < 5) {
        setLoading(false);
        return;
      }

      // load brotherhood data in parallel
      const [circleRes, challengeRes, activityRes] = await Promise.all([
        fetch("/api/circle").then((r) => r.json()),
        fetch("/api/challenge/current").then((r) => r.json()),
        fetch("/api/circle/activity").then((r) => r.json()),
      ]);

      if (circleRes.members) setMembers(circleRes.members);
      if (challengeRes.challenge) setChallenge(challengeRes.challenge);
      if (activityRes.activities) setActivities(activityRes.activities);

      setLoading(false);
    }

    load();
  }, []);

  async function handleJoinChallenge() {
    if (!challenge || joiningChallenge) return;
    setJoiningChallenge(true);

    await fetch("/api/challenge/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challenge_id: challenge.id }),
    });

    setChallenge((prev) => (prev ? { ...prev, joined: true } : prev));
    setJoiningChallenge(false);
  }

  async function handleReact(userId: string, activityType: string) {
    await fetch("/api/react", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to_user_id: userId, activity_type: activityType }),
    });

    setActivities((prev) =>
      prev.map((a) =>
        a.user_id === userId && a.type === activityType
          ? { ...a, reacted: true }
          : a
      )
    );
  }

  if (loading) {
    return (
      <div className="p-section-gap space-y-4">
        <div className="skeleton h-8 w-40" />
        <div className="skeleton h-20 w-full" />
        <div className="skeleton h-20 w-full" />
        <div className="skeleton h-20 w-full" />
      </div>
    );
  }

  // locked state
  if (streak < 5) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-8 text-center">
        <EmptyStateIllustration type="locked" size={80} />
        <h1 className="text-2xl font-bold text-foreground mb-3 mt-4">unlock crew</h1>
        <p className="text-muted text-base mb-8">
          complete 5 check-ins to join the crew.
        </p>

        {/* progress bar */}
        <div className="w-full max-w-xs">
          <div className="h-2 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all"
              style={{ width: `${(streak / 5) * 100}%` }}
            />
          </div>
          <p className="text-muted text-sm mt-3">
            day {streak} of 5
          </p>
        </div>
      </div>
    );
  }

  const joinedMembers = members.filter((m) => m.joined);
  const crewRings = [
    {
      label: "checked in",
      count: joinedMembers.filter((m) => m.has_checked_in_today).length,
      color: "var(--color-green)",
    },
    {
      label: "mood up",
      count: joinedMembers.filter((m) => m.mood_trend === "up").length,
      color: "var(--color-accent)",
    },
    {
      label: "songs shared",
      count: joinedMembers.filter((m) => m.today_song).length,
      color: "var(--color-orange)",
    },
  ];

  return (
    <div className="p-section-gap pb-8">
      <FadeIn delay={0}>
        <h1 className="text-2xl font-bold text-foreground">crew</h1>
      </FadeIn>

      {/* circle today */}
      {joinedMembers.length > 0 && (
        <FadeIn delay={25}>
          <div className="mt-section-gap grid grid-cols-3 gap-3">
            {crewRings.map((ring) => (
              <div
                key={ring.label}
                className="bg-card rounded-card p-3 flex flex-col items-center"
                style={{ boxShadow: "var(--color-card-shadow)" }}
              >
                <Ring
                  value={(ring.count / joinedMembers.length) * 100}
                  size={56}
                  strokeWidth={4}
                  color={ring.color}
                >
                  <span className="text-sm font-bold text-foreground font-mono">
                    {ring.count}/{joinedMembers.length}
                  </span>
                </Ring>
                <p className="text-muted text-[10px] mt-2">{ring.label}</p>
              </div>
            ))}
          </div>
        </FadeIn>
      )}

      {/* your circle */}
      <FadeIn delay={50}>
        <div className="mt-section-gap">
          <p className="text-foreground text-base font-medium mb-3">your circle</p>

          {members.length === 0 ? (
            <div className="flex flex-col items-center py-6">
              <EmptyStateIllustration type="empty-circle" size={64} />
              <p className="text-muted text-sm mt-3">
                add people to your circle in settings
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="bg-card rounded-card p-card-padding"
                  style={{ boxShadow: "var(--color-card-shadow)" }}
                >
                  {member.joined ? (
                    <div className="flex items-center gap-3">
                      {/* status dot */}
                      <div
                        className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                          member.has_checked_in_today
                            ? "bg-green"
                            : "bg-border"
                        }`}
                      />

                      {/* name + trend */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-foreground text-sm font-medium truncate">
                            {member.name}
                          </span>
                          <MoodIcon trend={member.mood_trend} />
                        </div>
                        <p className="text-muted text-xs mt-0.5 truncate">
                          {member.has_checked_in_today
                            ? `checked in today · ${TREND_LABELS[member.mood_trend]}`
                            : "no check-in yet today"}
                        </p>
                        {member.today_song && (
                          <p className="text-muted text-xs truncate">
                            ♪ {member.today_song.title}, {member.today_song.artist}
                          </p>
                        )}
                      </div>

                      {/* today's song thumbnail */}
                      {member.today_song ? (
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-background flex-shrink-0">
                          {member.today_song.album_art_url && (
                            <Image
                              src={member.today_song.album_art_url}
                              alt={member.today_song.title}
                              fill
                              className="object-cover"
                              sizes="40px"
                            />
                          )}
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-background flex items-center justify-center flex-shrink-0">
                          <Music size={14} className="text-muted/40" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-muted text-sm">
                      {member.name} — invited, not yet joined
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </FadeIn>

      {/* this week's challenge */}
      <FadeIn delay={100}>
        <div className="mt-section-gap">
          <p className="text-foreground text-base font-medium mb-3">
            this week&apos;s challenge
          </p>

          {challenge ? (
            <div
              className="bg-card rounded-card p-card-padding space-y-4"
              style={{ boxShadow: "var(--color-card-shadow)" }}
            >
              <div>
                <p className="text-foreground font-medium">{challenge.title}</p>
                <p className="text-muted text-sm mt-1">{challenge.description}</p>
                <p className="text-muted/60 text-xs mt-2">
                  {challenge.days_remaining} days remaining
                </p>
              </div>

              {challenge.joined ? (
                <div>
                  <div className="flex items-center justify-between text-xs text-muted mb-1.5">
                    <span>your progress</span>
                    <span>{challenge.user_progress} of 7 days</span>
                  </div>
                  <div className="h-2 bg-background rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all"
                      style={{
                        width: `${(challenge.user_progress / 7) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleJoinChallenge}
                  disabled={joiningChallenge}
                  className="w-full bg-accent text-white text-sm font-medium py-3 rounded-btn transition-colors hover:bg-accent-light disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  join challenge
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          ) : (
            <div
              className="bg-card rounded-card p-card-padding"
              style={{ boxShadow: "var(--color-card-shadow)" }}
            >
              <p className="text-muted text-sm">
                no challenge this week. rest up.
              </p>
            </div>
          )}
        </div>
      </FadeIn>

      {/* activity */}
      <FadeIn delay={150}>
        <div className="mt-section-gap">
          <p className="text-foreground text-base font-medium mb-3">recent</p>

          {activities.length === 0 ? (
            <div className="flex flex-col items-center py-6">
              <EmptyStateIllustration type="wave" size={64} />
              <p className="text-muted text-sm mt-3">
                no activity from your circle yet today
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {activities.map((activity, i) => (
                <div
                  key={`${activity.user_id}-${activity.type}-${i}`}
                  className="bg-card rounded-card p-3 flex items-center gap-3"
                  style={{ boxShadow: "var(--color-card-shadow)" }}
                >
                  {/* icon */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      activity.type === "checkin"
                        ? "bg-green/10"
                        : "bg-accent/10"
                    }`}
                  >
                    {activity.type === "checkin" ? (
                      <CheckCircle2 size={16} className="text-green" />
                    ) : (
                      <Music size={16} className="text-accent" />
                    )}
                  </div>

                  {/* text */}
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground text-sm">
                      <span className="font-medium">{activity.name}</span>{" "}
                      {activity.type === "checkin"
                        ? "checked in"
                        : "shared a song"}
                    </p>
                    {activity.detail && (
                      <p className="text-muted text-xs truncate mt-0.5">
                        {activity.detail}
                      </p>
                    )}
                  </div>

                  {/* react button */}
                  <button
                    onClick={() =>
                      !activity.reacted &&
                      handleReact(activity.user_id, activity.type)
                    }
                    disabled={activity.reacted}
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      activity.reacted
                        ? "bg-accent/10"
                        : "bg-transparent border border-border hover:border-accent/40"
                    }`}
                  >
                    <Heart
                      size={14}
                      className={
                        activity.reacted
                          ? "text-accent fill-accent"
                          : "text-muted/40"
                      }
                    />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </FadeIn>
    </div>
  );
}
