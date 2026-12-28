"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import {
  Check,
  Link2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
} from "lucide-react";
import { BEAT_DURATIONS } from "@/app/lib/data/beat-durations";
import { EASE_OUT, SPRING_UI } from "@/app/lib/motion";
import { beats as beatTime } from "@/app/lib/tempo";
import { useMotionPreference } from "@/app/lib/components/shared/MotionPreference";
import { beatSlug } from "@/app/lib/data/beats";
import { BEAT_PEAKS } from "@/app/lib/data/beat-peaks";
import BeatField from "./BeatField";
import BeatGlyph from "./BeatGlyph";
import Waveform from "./Waveform";
import MusicHeader from "./MusicHeader";
import { formatTime } from "./format";
import { useMusicPlayer } from "./MusicPlayerProvider";

const ROW = 72;

const clock = (seconds: number) => (seconds > 0 ? formatTime(seconds) : "0:00");

const ICON_BUTTON =
  "flex h-10 w-10 items-center justify-center rounded-sm text-dim transition-[color,opacity] duration-[120ms] ease-[var(--ease-press)] hover:text-fg active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function QuickLook({ index }: { index: number }) {
  const reduceMotion = useMotionPreference();
  const {
    tracks,
    playbackState,
    error,
    currentTime: liveTime,
    duration: liveDuration,
    bars,
    toggleTrack,
    skip,
    handleScrub,
    closeTrack,
  } = useMusicPlayer();

  const [copied, setCopied] = useState(false);
  const copyLink = () => {
    void navigator.clipboard
      .writeText(`${location.origin}/music?beat=${beatSlug(tracks[index])}`)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      });
  };

  const [scrub, setScrub] = useState<number | null>(null);
  const scrubRef = useRef<number | null>(null);
  const dragging = useRef(false);
  const startScrub = () => {
    dragging.current = true;
    const end = () => {
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      dragging.current = false;
      if (scrubRef.current !== null) handleScrub(scrubRef.current);
      scrubRef.current = null;
      setScrub(null);
    };
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  const present = useIsPresent();
  const frozen = useRef({ currentTime: liveTime, duration: liveDuration });
  if (present)
    frozen.current = { currentTime: liveTime, duration: liveDuration };
  const { duration } = frozen.current;
  const currentTime = scrub ?? frozen.current.currentTime;

  const beat = tracks[index];
  const isPlaying = playbackState === "playing";
  const isLoading = playbackState === "loading";
  const length = (duration > 0 ? duration : BEAT_DURATIONS[beat.file]) ?? 0;
  const progress = length > 0 ? Math.min(currentTime / length, 1) : 0;

  return (
    <motion.div
      role="dialog"
      aria-label={`Preview of ${beat.name}`}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={reduceMotion ? { duration: 0 } : SPRING_UI}
      style={{ transformOrigin: "100% 100%" }}
      className="pointer-events-auto relative w-full overflow-hidden rounded-sm border border-rule bg-card shadow-none sm:w-[46rem] sm:max-w-[calc(100vw-3rem)]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          maskImage: "linear-gradient(to right, transparent 15%, black 70%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 15%, black 70%)",
        }}
      >
        <BeatField
          seed={beat.seed ?? index}
          peaks={BEAT_PEAKS[beat.file] ?? []}
          progress={progress}
          length={length}
          levels={bars}
          animate={isPlaying}
        />
      </div>

      <div className="relative flex items-center gap-3 px-2 pt-3 sm:px-7 sm:pt-5">
        <button
          type="button"
          onClick={closeTrack}
          aria-label="Close preview"
          className={ICON_BUTTON}
        >
          <X size={16} strokeWidth={2.25} aria-hidden="true" />
        </button>
        <p className="m-0 min-w-0 flex-1 truncate font-sans text-[length:var(--text-meta)] font-semibold text-fg">
          {beat.name}
        </p>
        <span
          aria-live="polite"
          className="font-sans text-[length:var(--text-micro)] text-dim"
        >
          {copied ? "Link copied" : ""}
        </span>
        <button
          type="button"
          onClick={copyLink}
          aria-label={`Copy link to ${beat.name}`}
          className={ICON_BUTTON}
        >
          {copied ? (
            <Check size={16} strokeWidth={2.25} aria-hidden="true" />
          ) : (
            <Link2 size={16} strokeWidth={2.25} aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="relative px-5 pt-8 sm:px-10 sm:pt-12">
        <p className="m-0 font-display text-[length:var(--size-display-xl)] font-bold leading-none tabular-nums tracking-[var(--track-display-xl)] text-fg">
          {clock(currentTime)}
        </p>
        <div className="mt-6 flex items-end justify-between sm:mt-10">
          <div className="-ml-3 flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => skip(-1)}
              aria-label="Previous track"
              className={ICON_BUTTON}
            >
              <SkipBack size={16} strokeWidth={2.25} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => toggleTrack(index)}
              aria-pressed={isPlaying}
              aria-label={
                isLoading ? "Cancel loading" : isPlaying ? "Pause" : "Play"
              }
              className="flex h-12 w-12 items-center justify-center rounded-sm bg-fg text-bg transition-opacity duration-[120ms] ease-[var(--ease-press)] hover:opacity-90 active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {isPlaying || isLoading ? (
                <Pause
                  size={18}
                  strokeWidth={1.75}
                  fill="currentColor"
                  aria-hidden="true"
                />
              ) : (
                <Play
                  size={18}
                  strokeWidth={1.75}
                  fill="currentColor"
                  aria-hidden="true"
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => skip(1)}
              aria-label="Next track"
              className={ICON_BUTTON}
            >
              <SkipForward size={16} strokeWidth={2.25} aria-hidden="true" />
            </button>
          </div>
          <p className="m-0 translate-y-[0.15em] font-sans text-[length:var(--text-body)] font-medium leading-none tabular-nums tracking-[var(--track-text-sm)] text-fg">
            {beat.tempo} <span className="text-dim">BPM</span>
          </p>
        </div>
        {error && (
          <p className="m-0 mt-4 font-sans text-[length:var(--text-micro)] text-dim">
            {error}
          </p>
        )}
      </div>

      <div className="group relative h-10 has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-accent sm:h-12">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1.5 origin-bottom bg-border transition-transform duration-300 ease-in-out group-hover:scale-y-[1.75]"
        >
          <span
            className="absolute inset-0 origin-left bg-accent"
            style={{ transform: `scaleX(${progress})` }}
          />
        </span>
        <input
          type="range"
          min={0}
          max={length || 1}
          step={0.1}
          value={Math.min(currentTime, length || 1)}
          onPointerDown={startScrub}
          onChange={(event) => {
            const time = Number(event.target.value);
            if (!dragging.current) return handleScrub(time);
            scrubRef.current = time;
            setScrub(time);
          }}
          aria-label={`Seek ${beat.name}`}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
    </motion.div>
  );
}

export default function MusicFinder() {
  const reduceMotion = useMotionPreference();
  const {
    tracks,
    activeIndex,
    currentTime,
    duration,
    toggleTrack,
    playTrack,
    closeTrack,
  } = useMusicPlayer();
  const listRef = useRef<HTMLUListElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const linked = useRef(false);
  useEffect(() => {
    if (linked.current) return;
    linked.current = true;
    const wanted = new URLSearchParams(location.search).get("beat");
    const index = tracks.findIndex((beat) => beatSlug(beat) === wanted);
    if (index < 0) return;
    playTrack(index, false);
    const row = listRef.current?.querySelectorAll("[data-row]")[index];
    if (!row) return;
    window.scrollTo({
      top: row.getBoundingClientRect().top + scrollY - innerHeight * 0.25,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [tracks, playTrack, reduceMotion]);
  useEffect(() => {
    history.replaceState(
      null,
      "",
      activeIndex === null
        ? location.pathname
        : `?beat=${beatSlug(tracks[activeIndex])}`,
    );
  }, [activeIndex, tracks]);

  const rows = () =>
    Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>("[data-row]") ?? [],
    );
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.target instanceof HTMLInputElement) return;
    if (event.key === "Escape" && activeIndex !== null) {
      const row = rows()[activeIndex];
      closeTrack();
      row?.focus();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const list = rows();
    const from = list.indexOf(document.activeElement as HTMLButtonElement);
    const base = from >= 0 ? from : (activeIndex ?? -1);
    const next = Math.min(
      Math.max(base + (event.key === "ArrowDown" ? 1 : -1), 0),
      list.length - 1,
    );
    event.preventDefault();
    list[next]?.focus();
    if (activeIndex !== null && next !== activeIndex) toggleTrack(next);
  };

  return (
    <div className="pb-16 pt-8">
      <div className="px-6 sm:px-8 lg:px-12">
        <MusicHeader />
      </div>
      <motion.section
        aria-label="Beats"
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "100000px 0px -6% 0px" }}
        transition={{ duration: beatTime(0.75), ease: EASE_OUT }}
        onKeyDown={onKeyDown}
        className="relative overflow-hidden border-y border-border"
      >
        <ul ref={listRef} className="m-0 list-none p-0">
          {tracks.map((beat, index) => {
            const selected = activeIndex === index;
            const length = BEAT_DURATIONS[beat.file] ?? 0;
            const full = selected && duration > 0 ? duration : length;
            const progress =
              selected && full > 0 ? Math.min(currentTime / full, 1) : 0;
            return (
              <li
                key={beat.name}
                className="border-b border-border last:border-b-0"
              >
                <button
                  type="button"
                  data-row
                  onClick={() => toggleTrack(index)}
                  aria-pressed={selected}
                  aria-label={`${beat.name}, ${beat.category}, ${beat.tempo} BPM`}
                  className={`flex w-full items-center gap-3 px-6 text-left sm:gap-5 transition-colors duration-[120ms] ease-[var(--ease-press)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-fg sm:px-8 lg:px-12 ${
                    selected
                      ? "bg-accent text-fg"
                      : "text-dim hover:bg-white/[0.03] hover:text-fg"
                  }`}
                  style={{ height: ROW }}
                >
                  <span
                    aria-hidden="true"
                    className={`hidden w-6 font-sans text-[length:var(--text-meta)] tabular-nums sm:block ${selected ? "text-fg" : "text-dim2"}`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <BeatGlyph
                    seed={beat.seed ?? index}
                    width={44}
                    cell={2.7}
                    mono={selected}
                  />
                  <span className="min-w-0 flex-1 basis-0 truncate font-sans text-[length:var(--text-body)] font-medium tracking-[var(--track-text-sm)] text-fg">
                    {beat.name}
                  </span>
                  <span className="hidden w-full max-w-[34rem] md:block">
                    <Waveform
                      peaks={BEAT_PEAKS[beat.file] ?? []}
                      progress={progress}
                      selected={selected}
                    />
                  </span>
                  <span
                    className={`w-10 text-right font-sans text-[length:var(--text-meta)] sm:w-12 tabular-nums tracking-[var(--track-text-sm)] ${selected ? "text-fg" : "text-dim"}`}
                  >
                    {formatTime(length)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </motion.section>
      {mounted &&
        createPortal(
          <div
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              const row = rows()[activeIndex ?? 0];
              closeTrack();
              row?.focus();
            }}
            className="pointer-events-none fixed inset-x-3 bottom-20 z-30 flex justify-end sm:inset-x-auto sm:bottom-24 sm:right-6"
          >
            <AnimatePresence>
              {activeIndex !== null && <QuickLook index={activeIndex} />}
            </AnimatePresence>
          </div>,
          document.body,
        )}
    </div>
  );
}
