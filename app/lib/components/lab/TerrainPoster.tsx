"use client";

import { ROLES } from "@/app/lib/components/home/RoleCycle";
import WaveField from "@/app/lib/components/shared/WaveField";
import TerrainField from "./TerrainField";

const SLOTS = [
  { x: 0.52, y: -0.15 },
  { x: 0.73, y: -0.15 },
  { x: 0.52, y: 0.06 },
  { x: 0.73, y: 0.06 },
];

export default function TerrainPoster() {
  return (
    <section
      aria-label="Snehil Kakani meta image, terrain"
      className="relative isolate h-[630px] w-[1200px] overflow-hidden bg-bg text-fg"
    >
      <WaveField
        frozenAtMs={4000}
        intensity={1.7}
        mute={1}
        className="pointer-events-none absolute inset-0 z-0"
      />
      <TerrainField
        slots={SLOTS}
        slotSize={0.19}
        className="pointer-events-none absolute inset-0 z-[1] block h-full w-full"
      />

      <h1 className="absolute left-12 top-32 z-10 m-0 font-display text-[length:var(--size-meta-poster)] font-bold leading-[0.8] tracking-[var(--track-display-xl)] text-fg">
        <span className="block whitespace-nowrap">SNEHIL</span>
        <span className="ml-10 block whitespace-nowrap">KAKANI</span>
      </h1>

      <ul className="absolute inset-x-12 bottom-11 z-10 m-0 flex list-none items-baseline p-0 font-sans text-[length:var(--text-meta-ribbon)] leading-none">
        {ROLES.map((role, index) => (
          <li key={role} className="whitespace-nowrap">
            {index > 0 ? (
              <span aria-hidden="true" className="px-3 text-dim2">
                /
              </span>
            ) : null}
            <span
              className={
                index === 0 ? "font-medium text-fg" : "font-normal text-dim"
              }
            >
              {role}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
