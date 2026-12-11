"use client";

import { ROLES } from "@/app/lib/components/home/RoleCycle";
import TerrainField from "@/app/lib/components/lab/TerrainField";
import WaveField from "@/app/lib/components/shared/WaveField";

const FROZEN_MS = 4000;
const SLOTS = [
  { x: 1.3, y: -0.17 },
  { x: 1.64, y: -0.17 },
  { x: 1.3, y: 0.17 },
  { x: 1.64, y: 0.17 },
];

export default function TerrainBanner() {
  return (
    <section
      aria-label="Snehil Kakani LinkedIn banner, terrain"
      className="relative isolate h-[396px] w-[1584px] overflow-hidden bg-bg text-fg"
    >
      <WaveField
        frozenAtMs={FROZEN_MS}
        intensity={1.7}
        mute={1}
        className="pointer-events-none absolute inset-0 z-0"
      />

      <ul className="absolute left-[520px] top-1/2 z-10 m-0 grid -translate-y-1/2 list-none grid-cols-[auto_auto] gap-x-10 gap-y-7 p-0 font-sans text-[length:var(--text-meta-stack)] leading-none">
        {ROLES.map((role, index) => (
          <li
            key={role}
            className={
              index === 0
                ? "whitespace-nowrap font-medium text-fg"
                : "whitespace-nowrap font-normal text-dim"
            }
          >
            {role}
          </li>
        ))}
      </ul>

      <TerrainField
        slots={SLOTS}
        slotSize={0.31}
        className="pointer-events-none absolute inset-0 z-[1] block h-full w-full"
      />
    </section>
  );
}
