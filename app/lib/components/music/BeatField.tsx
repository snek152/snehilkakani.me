"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";
import { bayer } from "@/app/lib/halftone";
import { useMotionPreference } from "@/app/lib/components/shared/MotionPreference";

const LEVELS = 4;
const FG = "239, 239, 239";
const ACCENT = "68, 120, 238";
const SPAN = 0.2;
const norm = (v: MotionValue<number>) => Math.max(0, (v.get() - 0.12) / 0.88);

const unit = (n: number) => {
  const s = Math.sin(n * 12.9898 + 4.1) * 43758.5453;
  return s - Math.floor(s);
};

export default function BeatField({
  seed,
  peaks,
  progress,
  length,
  levels,
  animate,
}: {
  seed: number;
  peaks: number[];
  progress: number;
  length: number;
  levels: MotionValue<number>[];
  animate: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useMotionPreference();
  const live = useRef({ progress, length });
  live.current = { progress, length };
  const st = useRef({ t: 0, ph: 0, pos: progress, sm: [0, 0, 0, 0, 0] });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const s = st.current;
    const mode = (seed >> 1) & 1;
    const cell = 5 + Math.floor(unit(seed + 1) * 3);
    const freq = 7 + unit(seed + 2) * 6;
    const sp = 0.8 + unit(seed + 6) * 0.8;
    const cx0 = 0.55 + unit(seed + 3) * 0.3;
    const cy0 = 0.35 + unit(seed + 4) * 0.3;

    const env = (p: number) => {
      const n = peaks.length;
      if (n === 0) return 0.4;
      const f = Math.min(1, Math.max(0, p)) * (n - 1);
      const i = Math.floor(f);
      const a = peaks[i] / 100;
      const b = peaks[Math.min(n - 1, i + 1)] / 100;
      return 0.12 + 0.88 * (a + (b - a) * (f - i));
    };
    const at = (u: number, shift = 0) => env(s.pos + (u - 0.3) * SPAN + shift);

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let dpr = 1;

    const size = () => {
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      if (w === 0 || h === 0) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / cell);
      return true;
    };

    const draw = () => {
      if (w === 0) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const fg: Path2D[] = [];
      const ac: Path2D[] = [];
      for (let i = 0; i < LEVELS; i++) {
        fg.push(new Path2D());
        ac.push(new Path2D());
      }
      const t = s.t;
      const bass = s.sm[0];
      const mids = s.sm[2];
      const highs = s.sm[4];
      const ph = s.ph;

      const put = (
        gx: number,
        gy: number,
        b: number,
        accent: boolean,
        gate = 0.8,
      ) => {
        if (b <= 0.04 || gx < 0 || gy < 0 || gx >= cols || gy >= rows) return;
        if (b < bayer(gx, gy) * gate) return;
        const lvl = Math.min(LEVELS - 1, Math.floor(b * LEVELS));
        const rad = cell * (0.12 + 0.3 * Math.min(1, b));
        const px = (gx + 0.5) * cell;
        const py = (gy + 0.5) * cell;
        const path = (accent ? ac : fg)[lvl];
        path.moveTo(px + rad, py);
        path.arc(px, py, rad, 0, Math.PI * 2);
      };

      const fq = freq * (1 + 0.06 * highs);
      const band = (v: number, k: number, p: number) =>
        Math.pow(1 - Math.min(1, Math.abs(v) * k), p);
      const cx = (w * cx0) / h;
      const cy = cy0;
      for (let gy = 0; gy < rows; gy++) {
        const y0 = ((gy + 0.5) * cell) / h;
        const depth = gy / rows;
        const z = 1.7 - 0.9 * depth;
        const fog = 0.7 + 0.3 * depth;
        for (let gx = 0; gx < cols; gx++) {
          const mask =
            0.4 + 0.6 * Math.min(1, Math.max(0, (gx / cols - 0.1) / 0.4));
          const dx = (((gx + 0.5) * cell) / h - cx) * z;
          const dy = (y0 - cy) * z;
          const x = cx + dx;
          const y = cy + dy;
          const r = Math.hypot(dx, dy);
          const eR = at(r * 1.2);
          const eU = at(gx / cols);
          const sw = 0.12 + 0.18 * bass;
          const d0 = Math.hypot(
            dx - sw * Math.cos(t * 0.21 * sp),
            dy - sw * Math.sin(t * 0.17 * sp),
          );
          const d1 = Math.hypot(
            dx + 0.25 * Math.cos(t * 0.13 * sp + 2),
            dy + 0.2 * Math.sin(t * 0.19 * sp),
          );
          const d2 = Math.hypot(
            dx - 0.3 * Math.sin(t * 0.11 * sp),
            dy - 0.25 * Math.cos(t * 0.15 * sp + 1),
          );
          const d3 = Math.hypot(
            dx - 0.55 * Math.cos(t * 0.09 * sp + 4),
            dy - 0.35 * Math.sin(t * 0.12 * sp + 3),
          );
          const vi =
            (Math.sin(d0 * fq - ph) +
              Math.sin(d1 * fq * 1.07 + ph * 0.8) +
              Math.sin(d2 * fq * 0.93 - ph * 0.6) +
              Math.sin(d3 * fq * 0.8 + ph * 0.5)) /
            4;
          const wa = 0.3 + 0.1 * mids;
          const xm = cx + dx * 0.7;
          const ym = cy + dy * 0.7;
          const wx = xm + wa * Math.sin(ym * 3.1 + t * 0.12 * sp + eU * 2);
          const wy = ym + wa * Math.sin(xm * 2.7 - t * 0.1 * sp);
          const vm = Math.sin(
            (Math.sin(wx * freq * 0.7) +
              Math.sin(wy * freq * 0.7) +
              Math.hypot(wx - cx, wy - cy) * freq * 0.6) *
              1.4 -
              ph * 0.35,
          );
          const bi = band(vi, 2.2, 2.8) * (0.55 + 0.45 * eR);
          const bm = band(vm, 0.8, 2.8) * (0.55 + 0.45 * eU);
          const primary = mode === 0 ? bi : bm;
          const secondary = (mode === 0 ? bm : bi) * 0.7;
          const gain = mask * fog * (0.85 + 0.1 * bass);
          const accent = Math.sin(x * 2.3 - y * 1.7 + t * 0.08 + seed) > 0.6;
          const useSecondary = secondary > primary;
          const bf = Math.min(1, Math.max(primary, secondary) * gain * 0.8);
          put(
            gx,
            gy - Math.round(bf * 2 * (1 - depth * 0.5)),
            bf,
            useSecondary ? !accent : accent,
            0.7,
          );
        }
      }

      for (let i = 0; i < LEVELS; i++) {
        const a = 0.2 + 0.8 * ((i + 1) / LEVELS);
        ctx.fillStyle = `rgba(${FG}, ${a * 0.5})`;
        ctx.fill(fg[i]);
        ctx.fillStyle = `rgba(${ACCENT}, ${a * 0.65})`;
        ctx.fill(ac[i]);
      }
    };

    const resize = () => {
      if (size()) draw();
    };
    s.pos = live.current.progress;
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    if (animate && !reduceMotion) {
      let last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        for (let i = 0; i < 5; i++) {
          s.sm[i] += (norm(levels[i]) - s.sm[i]) * 0.1;
        }
        const energy = s.sm.reduce((a, b) => a + b, 0) / 5;
        s.t += dt * (0.4 + 0.3 * energy);
        s.ph += dt * sp * (0.3 + 1.2 * energy);
        const { progress: target, length: len } = live.current;
        s.pos += len > 0 ? dt / len : 0;
        s.pos += (target - s.pos) * 0.04;
        draw();
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [seed, peaks, levels, animate, reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    />
  );
}
