"use client";

import { useState, useRef, useCallback } from "react";

/**
 * TTS hook — tries ElevenLabs first, falls back to browser SpeechSynthesis.
 */
export function useTTS() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const stopPlaying = useCallback(() => {
    // stop ElevenLabs audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    // stop browser speech
    if (typeof speechSynthesis !== "undefined") {
      speechSynthesis.cancel();
    }
    utteranceRef.current = null;

    setIsPlaying(false);
    setPlayingMessageId(null);
  }, []);

  // browser fallback TTS
  const playBrowserTTS = useCallback(
    (text: string) => {
      if (typeof speechSynthesis === "undefined") {
        stopPlaying();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      // pick a good voice if available
      const voices = speechSynthesis.getVoices();
      const preferred = voices.find(
        (v) =>
          v.name.includes("Samantha") ||
          v.name.includes("Karen") ||
          v.name.includes("Google US English") ||
          (v.lang.startsWith("en") && v.localService)
      );
      if (preferred) utterance.voice = preferred;

      utterance.onend = () => stopPlaying();
      utterance.onerror = () => stopPlaying();
      utteranceRef.current = utterance;

      speechSynthesis.speak(utterance);
    },
    [stopPlaying]
  );

  const playMessage = useCallback(
    async (text: string, messageId: string) => {
      // if currently playing the same message, stop it
      if (isPlaying && playingMessageId === messageId) {
        stopPlaying();
        return;
      }

      // stop any current playback
      stopPlaying();

      setIsPlaying(true);
      setPlayingMessageId(messageId);

      try {
        // try ElevenLabs first
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });

        if (!res.ok) {
          // ElevenLabs failed — fall back to browser TTS
          playBrowserTTS(text);
          return;
        }

        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        blobUrlRef.current = url;

        const audio = new Audio(url);
        audioRef.current = audio;

        audio.onended = () => stopPlaying();
        audio.onerror = () => {
          // audio decode failed — fall back to browser TTS
          playBrowserTTS(text);
        };

        await audio.play();
      } catch {
        // network error — fall back to browser TTS
        playBrowserTTS(text);
      }
    },
    [isPlaying, playingMessageId, stopPlaying, playBrowserTTS]
  );

  return {
    isPlaying,
    playingMessageId,
    playMessage,
    stopPlaying,
  };
}
