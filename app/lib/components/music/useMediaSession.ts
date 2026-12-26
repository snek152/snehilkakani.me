import { useEffect } from "react";
import type { RefObject } from "react";
import type { Beat } from "@/app/lib/data/beats";

type Params = {
  audioRef: RefObject<HTMLAudioElement | null>;
  beat: Beat | null;
  playing: boolean;
  currentTime: number;
  duration: number;
  onToggle: () => void;
  onSkip: (direction: 1 | -1) => void;
};

export function useMediaSession({
  audioRef,
  beat,
  playing,
  currentTime,
  duration,
  onToggle,
  onSkip,
}: Params) {
  useEffect(() => {
    if (!beat) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: beat.name,
      artist: "Snehil Kakani",
      album: "Beats",
      artwork: [
        { src: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
      ],
    });
    return () => {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = "none";
    };
  }, [beat]);

  useEffect(() => {
    if (!beat) return;
    const session = navigator.mediaSession;
    session.playbackState = playing ? "playing" : "paused";
    session.setActionHandler("play", () => {
      if (!playing) onToggle();
    });
    session.setActionHandler("pause", () => {
      if (playing) onToggle();
    });
    session.setActionHandler("previoustrack", () => onSkip(-1));
    session.setActionHandler("nexttrack", () => onSkip(1));
    session.setActionHandler("seekto", ({ seekTime }) => {
      const audio = audioRef.current;
      if (audio && seekTime !== undefined && audio.duration > 0) {
        audio.currentTime = seekTime;
      }
    });
    return () => {
      for (const action of [
        "play",
        "pause",
        "previoustrack",
        "nexttrack",
        "seekto",
      ] as const) {
        session.setActionHandler(action, null);
      }
    };
  }, [audioRef, beat, playing, onToggle, onSkip]);

  useEffect(() => {
    if (!beat || !(duration > 0)) return;
    navigator.mediaSession.setPositionState({
      duration,
      position: Math.min(currentTime, duration),
    });
  }, [beat, currentTime, duration]);
}
