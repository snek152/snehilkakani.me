"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { MotionValue } from "motion/react";
import type { Beat } from "@/app/lib/data/beats";
import { useMotionPreference } from "@/app/lib/components/shared/MotionPreference";
import { useAudioAnalyser } from "./useAudioAnalyser";
import { useMediaSession } from "./useMediaSession";

type PlaybackState = "loading" | "playing" | "paused" | "error";

interface MusicPlayerContextValue {
  activeIndex: number | null;
  playbackState: PlaybackState;
  error: string | null;
  currentTime: number;
  duration: number;
  bars: MotionValue<number>[];
  tracks: Beat[];

  playTrack: (index: number, autoplay?: boolean) => void;
  toggleTrack: (index: number) => void;
  skip: (direction: 1 | -1) => void;
  handleScrub: (event: React.ChangeEvent<HTMLInputElement>) => void;
  closeTrack: () => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextValue | null>(null);

export function useMusicPlayer() {
  const ctx = useContext(MusicPlayerContext);
  if (!ctx) {
    throw new Error("useMusicPlayer must be used within MusicPlayerProvider");
  }
  return ctx;
}

export function MusicPlayerProvider({
  tracks,
  children,
}: {
  tracks: Beat[];
  children: React.ReactNode;
}) {
  const prefersReducedMotion = useMotionPreference();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeIndexRef = useRef<number | null>(null);
  const playbackRequestRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [playbackState, setPlaybackState] = useState<PlaybackState>("paused");
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const { bars, ensureAnalyser } = useAudioAnalyser(
    audioRef,
    playbackState === "playing",
    prefersReducedMotion,
  );

  const attemptPlay = useCallback(
    (audio: HTMLAudioElement, index: number) => {
      const request = ++playbackRequestRef.current;
      setError(null);
      setPlaybackState("loading");

      ensureAnalyser();

      void audio.play().catch(() => {
        if (
          request !== playbackRequestRef.current ||
          activeIndexRef.current !== index
        ) {
          return;
        }

        setError("Couldn't play this track.");
        setPlaybackState("error");
      });
    },
    [ensureAnalyser],
  );

  const playTrack = useCallback(
    (index: number, autoplay = true) => {
      const audio = audioRef.current;
      const beat = tracks[index];
      if (!audio || !beat) return;
      activeIndexRef.current = index;
      setActiveIndex(index);
      setError(null);
      setPlaybackState(autoplay ? "loading" : "paused");
      setCurrentTime(0);
      setDuration(0);
      audio.src = beat.file;
      audio.load();
      if (autoplay) attemptPlay(audio, index);
    },
    [attemptPlay, tracks],
  );

  const closeTrack = useCallback(() => {
    const audio = audioRef.current;
    ++playbackRequestRef.current;
    activeIndexRef.current = null;
    setActiveIndex(null);
    setError(null);
    setPlaybackState("paused");
    setCurrentTime(0);
    setDuration(0);
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const updateDuration = () => {
      setDuration(
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : 0,
      );
    };
    const onPlay = () => {
      setError(null);
      setPlaybackState("loading");
    };
    const onPlaying = () => {
      setError(null);
      setPlaybackState("playing");
    };
    const onPause = () => {
      if (audio.paused && !audio.ended) setPlaybackState("paused");
    };
    const onWaiting = () => {
      if (!audio.paused) setPlaybackState("loading");
    };
    const onTimeUpdate = () => {
      setCurrentTime(
        Number.isFinite(audio.currentTime) ? audio.currentTime : 0,
      );
    };
    const onError = () => {
      if (activeIndexRef.current === null) return;
      setError("Couldn't play this track.");
      setPlaybackState("error");
    };
    const onEnded = () => {
      const index = activeIndexRef.current;
      if (index === null) return;
      const next = index + 1;
      if (next < tracks.length) {
        playTrack(next);
        return;
      }

      closeTrack();
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("durationchange", updateDuration);
    audio.addEventListener("error", onError);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("durationchange", updateDuration);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("ended", onEnded);
    };
  }, [playTrack, closeTrack, tracks.length]);

  const disposeAudio = useCallback(() => {
    ++playbackRequestRef.current;
    activeIndexRef.current = null;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
  }, []);

  useEffect(() => disposeAudio, [disposeAudio]);

  const toggleTrack = useCallback(
    (index: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (activeIndexRef.current !== index) {
        playTrack(index);
        return;
      }

      if (playbackState === "error") {
        playTrack(index);
        return;
      }

      if (playbackState === "playing" || playbackState === "loading") {
        ++playbackRequestRef.current;
        audio.pause();
        setPlaybackState("paused");
      } else {
        attemptPlay(audio, index);
      }
    },
    [attemptPlay, playbackState, playTrack],
  );

  const skip = useCallback(
    (direction: 1 | -1) => {
      const index = activeIndexRef.current;
      if (index === null) return;
      const next = index + direction;
      if (next >= 0 && next < tracks.length) playTrack(next);
    },
    [playTrack, tracks.length],
  );

  const handleScrub = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const audio = audioRef.current;
      const nextTime = Number(event.target.value);
      if (
        !audio ||
        !Number.isFinite(nextTime) ||
        !Number.isFinite(audio.duration) ||
        audio.duration <= 0
      ) {
        return;
      }

      const clampedTime = Math.min(Math.max(nextTime, 0), audio.duration);
      audio.currentTime = clampedTime;
      setCurrentTime(clampedTime);
    },
    [],
  );

  const onMediaToggle = useCallback(() => {
    if (activeIndexRef.current !== null) toggleTrack(activeIndexRef.current);
  }, [toggleTrack]);

  useMediaSession({
    audioRef,
    beat: activeIndex === null ? null : tracks[activeIndex],
    playing: playbackState === "playing",
    currentTime,
    duration,
    onToggle: onMediaToggle,
    onSkip: skip,
  });

  const value = useMemo<MusicPlayerContextValue>(
    () => ({
      activeIndex,
      playbackState,
      error,
      currentTime,
      duration,
      bars,
      tracks,
      playTrack,
      toggleTrack,
      skip,
      handleScrub,
      closeTrack,
    }),
    [
      activeIndex,
      playbackState,
      error,
      currentTime,
      duration,
      bars,
      tracks,
      playTrack,
      toggleTrack,
      skip,
      handleScrub,
      closeTrack,
    ],
  );

  return (
    <MusicPlayerContext.Provider value={value}>
      <audio ref={audioRef} preload="none" />
      {children}
    </MusicPlayerContext.Provider>
  );
}
