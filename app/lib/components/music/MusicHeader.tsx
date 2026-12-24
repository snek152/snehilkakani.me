"use client";

import { useRef } from "react";
import { useInView } from "motion/react";
import { BEAT_DURATIONS } from "@/app/lib/data/beat-durations";
import ManifestoHeading from "@/app/lib/components/home/ManifestoHeading";
import RouteSignal from "@/app/lib/components/shared/RouteSignal";
import { formatTime } from "./format";
import { useMusicPlayer } from "./MusicPlayerProvider";

export default function MusicHeader() {
  const { activeIndex, tracks } = useMusicPlayer();
  const headingRef = useRef<HTMLDivElement>(null);
  const headingActive = useInView(headingRef, {
    once: true,
    margin: "0px 0px -15% 0px",
  });
  const active = activeIndex === null ? null : tracks[activeIndex];

  return (
    <header className="relative mb-10 min-h-10 sm:mb-8">
      <div ref={headingRef}>
        <ManifestoHeading
          as="h1"
          id="music-heading"
          text="Music"
          active={headingActive}
          className="font-display text-[length:var(--size-display-lg)] font-bold tracking-[var(--track-display-lg)] text-fg text-balance"
        />
      </div>
      <RouteSignal
        scene="music"
        label={active ? active.name : "Catalog signal"}
        detail={
          active
            ? `${active.tempo} BPM · ${formatTime(BEAT_DURATIONS[active.file] ?? 0)}`
            : ""
        }
        className="mt-4 sm:absolute sm:right-0 sm:top-1/2 sm:mt-0 sm:-translate-y-1/2"
      />
    </header>
  );
}
