"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { Search, Music, X, Headphones, Zap, Moon, Brain, RefreshCw } from "lucide-react";
import { FadeIn } from "@/components/fade-in";
import { EmptyStateIllustration } from "@/components/empty-state-illustration";

type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  album_art_url: string;
  preview_url: string | null;
  spotify_url: string;
};

type SelectedSong = {
  spotify_track_id: string;
  title: string;
  artist: string;
  album_art_url: string;
  preview_url: string | null;
  spotify_url: string;
};

type CircleSong = {
  member_name: string;
  title: string | null;
  artist: string | null;
  album_art_url: string | null;
  spotify_url: string | null;
};

const PLAYLISTS = [
  {
    label: "calm",
    icon: Headphones,
    gradient: "from-accent/80 to-accent",
    url: "https://open.spotify.com/playlist/37i9dQZF1DWZd79rJ6a7lp",
  },
  {
    label: "energy",
    icon: Zap,
    gradient: "from-orange/80 to-orange",
    url: "https://open.spotify.com/playlist/37i9dQZF1DX76Wlfdnj7AP",
  },
  {
    label: "sleep",
    icon: Moon,
    gradient: "from-foreground/80 to-foreground",
    url: "https://open.spotify.com/playlist/37i9dQZF1DWZd79rJ6a7lp",
  },
  {
    label: "focus",
    icon: Brain,
    gradient: "from-green/80 to-green",
    url: "https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ",
  },
] as const;

export default function MusicPage() {
  const [selectedSong, setSelectedSong] = useState<SelectedSong | null>(null);
  const [circleSongs, setCircleSongs] = useState<CircleSong[]>([]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Track[]>([]);
  const [searching, setSearching] = useState(false);
  const [showSearch, setShowSearch] = useState(true);
  const [loading, setLoading] = useState(true);
  const [searchError, setSearchError] = useState<string | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // load existing song + circle songs
  useEffect(() => {
    async function load() {
      const [songRes, circleRes] = await Promise.all([
        fetch("/api/song/today").then((r) => r.json()),
        fetch("/api/song/circle").then((r) => r.json()),
      ]);

      if (songRes.song) {
        setSelectedSong({
          spotify_track_id: songRes.song.spotify_track_id,
          title: songRes.song.title,
          artist: songRes.song.artist,
          album_art_url: songRes.song.album_art_url,
          preview_url: songRes.song.preview_url,
          spotify_url: songRes.song.spotify_url,
        });
        setShowSearch(false);
      }

      if (circleRes.songs) {
        setCircleSongs(circleRes.songs);
      }

      setLoading(false);
    }

    load();
  }, []);

  // debounced search
  const handleSearch = useCallback((value: string) => {
    setQuery(value);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!value.trim()) {
      setResults([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    setSearchError(null);

    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/spotify/search?q=${encodeURIComponent(value.trim())}`
        );
        const data = await res.json();
        if (data.error) {
          setSearchError(data.error);
          setResults([]);
        } else {
          setResults(data.tracks || []);
        }
      } catch {
        setSearchError("search failed — check your connection");
        setResults([]);
      }
      setSearching(false);
    }, 400);
  }, []);

  async function selectTrack(track: Track) {
    const song: SelectedSong = {
      spotify_track_id: track.id,
      title: track.title,
      artist: track.artist,
      album_art_url: track.album_art_url,
      preview_url: track.preview_url,
      spotify_url: track.spotify_url,
    };

    setSelectedSong(song);
    setShowSearch(false);
    setQuery("");
    setResults([]);

    // save to DB
    await fetch("/api/song", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(song),
    });
  }

  if (loading) {
    return (
      <div className="p-section-gap space-y-4">
        <div className="skeleton h-8 w-24" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-24 w-full" />
        <div className="skeleton h-6 w-32 mt-4" />
        <div className="skeleton h-16 w-full" />
        <div className="skeleton h-16 w-full" />
      </div>
    );
  }

  return (
    <div className="p-section-gap pb-8">
      {/* header */}
      <FadeIn delay={0}>
        <h1 className="text-2xl font-bold text-foreground">music</h1>
      </FadeIn>

      {/* your song today */}
      <FadeIn delay={50}>
        <div className="mt-section-gap">
          <p className="text-foreground text-base font-medium mb-3">your song today</p>

          {/* selected song card */}
          {selectedSong && !showSearch && (
            <div
              className="bg-card rounded-card p-card-padding flex items-center gap-4"
              style={{ boxShadow: "var(--color-card-shadow)" }}
            >
              <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-background">
                {selectedSong.album_art_url && (
                  <Image
                    src={selectedSong.album_art_url}
                    alt={selectedSong.title}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-foreground font-medium truncate">
                  {selectedSong.title}
                </p>
                <p className="text-muted text-sm truncate">
                  {selectedSong.artist}
                </p>
                <button
                  onClick={() => setShowSearch(true)}
                  className="text-accent text-xs mt-2 transition-colors hover:text-accent-light"
                >
                  change
                </button>
              </div>
            </div>
          )}

          {/* search */}
          {showSearch && (
            <div>
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="what song matches how you feel?"
                  autoFocus
                  className="w-full bg-card border border-border rounded-lg pl-10 pr-10 py-3 text-sm text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent transition-colors"
                />
                {query && (
                  <button
                    onClick={() => {
                      setQuery("");
                      setResults([]);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted/50 hover:text-muted transition-colors"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* search results */}
              {searching && (
                <div className="mt-2 space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3 p-2">
                      <div className="skeleton w-12 h-12 rounded-lg flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="skeleton h-4 w-3/4" />
                        <div className="skeleton h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {searchError && !searching && (
                <div className="mt-2 flex items-center gap-2 px-1">
                  <p className="text-red text-xs flex-1">{searchError}</p>
                  <button
                    onClick={() => handleSearch(query)}
                    className="text-accent text-xs font-medium flex items-center gap-1 hover:text-accent-light transition-colors"
                  >
                    <RefreshCw size={12} />
                    retry
                  </button>
                </div>
              )}

              {!searching && results.length > 0 && (
                <div
                  className="mt-2 bg-card rounded-card overflow-hidden"
                  style={{ boxShadow: "var(--color-card-shadow)" }}
                >
                  {results.map((track) => (
                    <button
                      key={track.id}
                      onClick={() => selectTrack(track)}
                      className="w-full flex items-center gap-3 p-3 hover:bg-background transition-colors text-left border-b border-border last:border-b-0"
                    >
                      <div className="relative w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden bg-background">
                        {track.album_art_url && (
                          <Image
                            src={track.album_art_url}
                            alt={track.album}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-foreground text-sm font-medium truncate">
                          {track.title}
                        </p>
                        <p className="text-muted text-xs truncate">
                          {track.artist}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* back to selected if exists */}
              {selectedSong && (
                <button
                  onClick={() => setShowSearch(false)}
                  className="mt-3 text-muted text-xs hover:text-foreground transition-colors"
                >
                  cancel
                </button>
              )}
            </div>
          )}
        </div>
      </FadeIn>

      {/* circle songs */}
      <FadeIn delay={100}>
        <div className="mt-section-gap">
          <p className="text-foreground text-base font-medium mb-3">your circle</p>

          {circleSongs.length === 0 ? (
            <div className="flex flex-col items-center py-6">
              <EmptyStateIllustration type="headphones" size={64} />
              <p className="text-muted text-sm mt-3">
                add people to your circle to see their songs
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {circleSongs.map((member, i) => (
                <div key={i}>
                  {member.title ? (
                    <a
                      href={member.spotify_url || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-card rounded-card p-3 flex items-center gap-3 transition-colors hover:bg-background block"
                      style={{ boxShadow: "var(--color-card-shadow)" }}
                    >
                      <div className="relative w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden bg-background">
                        {member.album_art_url && (
                          <Image
                            src={member.album_art_url}
                            alt={member.title}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-muted text-xs">{member.member_name}</p>
                        <p className="text-foreground text-sm font-medium truncate">
                          {member.title}
                        </p>
                        <p className="text-muted text-xs truncate">
                          {member.artist}
                        </p>
                      </div>
                    </a>
                  ) : (
                    <div
                      className="bg-card rounded-card p-3 flex items-center gap-3"
                      style={{ boxShadow: "var(--color-card-shadow)" }}
                    >
                      <div className="w-12 h-12 flex-shrink-0 rounded-lg bg-background flex items-center justify-center">
                        <Music size={18} className="text-muted/40" />
                      </div>
                      <p className="text-muted text-sm">
                        {member.member_name} hasn&apos;t shared yet today
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </FadeIn>

      {/* mood playlists */}
      <FadeIn delay={150}>
        <div className="mt-section-gap">
          <p className="text-foreground text-base font-medium mb-3">
            playlists for you
          </p>
          <div className="grid grid-cols-2 gap-3">
            {PLAYLISTS.map((pl) => {
              const Icon = pl.icon;
              return (
                <a
                  key={pl.label}
                  href={pl.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`h-[120px] rounded-card bg-gradient-to-br ${pl.gradient} flex flex-col items-center justify-center gap-2 transition-transform hover:scale-[1.02] active:scale-[0.98]`}
                >
                  <Icon size={28} className="text-white" />
                  <span className="text-white text-sm font-medium">
                    {pl.label}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
