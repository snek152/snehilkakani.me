export default function Waveform({
  peaks,
  progress,
  selected,
}: {
  peaks: number[];
  progress: number;
  selected: boolean;
}) {
  const path = peaks
    .map((p, i) => {
      const h = Math.max(2, (p / 100) * 28);
      return `M${i + 0.2} ${16 - h / 2}h0.6v${h}h-0.6z`;
    })
    .join("");
  const bars = (
    <svg
      viewBox={`0 0 ${peaks.length} 32`}
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
    >
      <path d={path} fill="currentColor" />
    </svg>
  );
  return (
    <span
      aria-hidden="true"
      className={`relative block h-8 w-full ${selected ? "text-fg/35" : "text-dim2/60"}`}
    >
      {bars}
      <span
        className={`absolute inset-0 ${selected ? "text-fg" : "text-accent-text"}`}
        style={{ clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)` }}
      >
        {bars}
      </span>
    </span>
  );
}
