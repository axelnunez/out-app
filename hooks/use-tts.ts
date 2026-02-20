"use client";

import { useState, useRef, useCallback } from "react";

export function useTTS() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);

  const stopPlaying = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setIsPlaying(false);
    setPlayingMessageId(null);
  }, []);

  const playMessage = useCallback(
    async (text: string, messageId: string) => {
      // if currently playing the same message, stop it
      if (isPlaying && playingMessageId === messageId) {
        stopPlaying();
        return;
      }

      // stop any current playback
      stopPlaying();

      try {
        setIsPlaying(true);
        setPlayingMessageId(messageId);

        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });

        if (!res.ok) {
          throw new Error("TTS request failed");
        }

        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        blobUrlRef.current = url;

        const audio = new Audio(url);
        audioRef.current = audio;

        audio.onended = () => {
          stopPlaying();
        };

        audio.onerror = () => {
          stopPlaying();
        };

        await audio.play();
      } catch {
        stopPlaying();
      }
    },
    [isPlaying, playingMessageId, stopPlaying]
  );

  return {
    isPlaying,
    playingMessageId,
    playMessage,
    stopPlaying,
  };
}
