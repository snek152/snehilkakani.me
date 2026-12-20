"use client";

import { useEffect, useRef } from "react";
import { ICONS } from "@/app/lib/components/lab/TerrainField";
import { HALFTONE_CELL, bayer } from "@/app/lib/halftone";

export const EXIT_MS = 1100;

const CELL = HALFTONE_CELL;
const MAX_DPR = 1.5;
const LEVELS = 6;
const HORIZON = 0.02;
const LIFT = 0.3;
const TRAVEL = 0.55;
const RISE_S = 1.3;
const FORM_AT_S = 0.6;
const FORM_SPREAD_S = 0.9;
const FORM_S = 0.7;
const PAD = 0.4;
const NEUTRAL = "200, 205, 220";
const ACCENT = "68, 120, 238";
const SLOTS = [
  { x: -0.17, y: -0.17 },
  { x: 0.17, y: -0.17 },
  { x: 0.17, y: 0.17 },
  { x: -0.17, y: 0.17 },
];

const clamp01 = (p: number) => Math.min(1, Math.max(0, p));

const lerp = (a: number, b: number, q: number) => a + (b - a) * q;

const noise = (gx: number, gy: number) => {
  const v = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

const ease = (p: number) => {
  const c = clamp01(p);
  return c * c * (3 - 2 * c);
};

function height(x: number, z: number, t: number) {
  const a = Math.sin(x * 0.9 + Math.sin(z * 0.7 + t * 0.2) * 1.6 + t * 0.15);
  const b = Math.sin(z * 1.4 + Math.sin(x * 0.8 - t * 0.1) * 1.3);
  const c = Math.sin(x * 0.5 + z * 0.7 + t * 0.12);
  const d = Math.sin(x * 2.1 + z * 1.7 + a * 1.4 + t * 0.3);
  const e = Math.sin(x * 0.28 + z * 0.35 - t * 0.08);
  const h = 1 - Math.abs(a * 0.36 + b * 0.26 + c * 0.16 + d * 0.12 + e * 0.3);
  return h * h;
}

export default function TerrainStage({ complete }: { complete: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const completeRef = useRef(complete);
  completeRef.current = complete;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height_ = 0;
    let cols = 0;
    let rows = 0;
    let icon = new Float32Array(0);
    let halo = new Float32Array(0);
    let raf = 0;
    let exitStart: number | null = null;

    const build = () => {
      const m = document.createElement("canvas");
      m.width = cols;
      m.height = rows;
      const g = m.getContext("2d", { willReadFrequently: true });
      if (!g) return;
      const unit = Math.min(rows, cols * 0.9);
      g.strokeStyle = "#fff";
      g.lineCap = "round";
      g.lineJoin = "round";
      ICONS.forEach((draw, i) => {
        const s = unit * 0.25;
        g.save();
        g.translate(cols / 2 + SLOTS[i].x * unit, rows / 2 + SLOTS[i].y * unit);
        draw(g, s, Math.max(2, s * 0.085));
        g.restore();
      });
      const data = g.getImageData(0, 0, cols, rows).data;
      icon = new Float32Array(cols * rows);
      for (let n = 0; n < icon.length; n++) {
        icon[n] = data[n * 4 + 3] > 120 ? 1 : 0;
      }
      let src = icon;
      for (let pass = 0; pass < 6; pass++) {
        const out = new Float32Array(cols * rows);
        for (let gy = 0; gy < rows; gy++) {
          for (let gx = 0; gx < cols; gx++) {
            let sum = 0;
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                const x = gx + dx;
                const y = gy + dy;
                if (x >= 0 && x < cols && y >= 0 && y < rows) {
                  sum = Math.max(sum, src[y * cols + x]);
                }
              }
            }
            out[gy * cols + gx] = sum;
          }
        }
        src = out;
      }
      for (let pass = 0; pass < 4; pass++) {
        const out = new Float32Array(cols * rows);
        for (let gy = 0; gy < rows; gy++) {
          for (let gx = 0; gx < cols; gx++) {
            let sum = 0;
            for (let dy = -2; dy <= 2; dy++) {
              for (let dx = -2; dx <= 2; dx++) {
                const x = Math.min(cols - 1, Math.max(0, gx + dx));
                const y = Math.min(rows - 1, Math.max(0, gy + dy));
                sum += src[y * cols + x];
              }
            }
            out[gy * cols + gx] = sum / 25;
          }
        }
        src = out;
      }
      halo = src;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = canvas.clientWidth;
      height_ = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height_ * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / CELL);
      rows = Math.ceil(height_ / CELL);
      if (cols === 0 || rows === 0) return;
      build();
    };

    const draw = (t: number, exit: number) => {
      ctx.clearRect(0, 0, width, height_);
      if (cols === 0) return;
      const rise = ease(t / RISE_S) * (1 - 0.8 * ease(exit));
      const alphaIn = ease(t / 0.9);
      const hy = height_ * HORIZON;
      const span = height_ - hy;
      const cx = width / 2;
      const K = width / 2;
      const lift = height_ * LIFT;
      const reach = Math.hypot(cols / 2, rows / 2);
      const form = (t - FORM_AT_S) / (FORM_SPREAD_S + FORM_S);

      const terrain = Array.from({ length: LEVELS }, () => new Path2D());
      const lit = Array.from({ length: LEVELS }, () => new Path2D());

      for (let gy = 0; gy < rows; gy++) {
        const sy = (gy + 0.5) * CELL;
        const d = sy - hy;
        if (d <= 0) continue;
        const s = d / span;
        if (s < 0.05) continue;
        const z = 1 / s;
        const fog = ease((s - 0.05) / 0.35) * (0.5 + 0.5 * s);
        for (let gx = 0; gx < cols; gx++) {
          const sx = (gx + 0.5) * CELL;
          const n = gy * cols + gx;
          const dist =
            Math.hypot((gx - cols / 2) / 1.15, (gy - rows / 2) * 1.3) / reach;
          const formP =
            (form * (FORM_SPREAD_S + FORM_S) - dist * FORM_SPREAD_S) / FORM_S;
          const clear = halo[n] * ease(formP);
          const h = lerp(
            height(((sx - cx) / K) * z * 0.9, z + t * TRAVEL, t) * rise,
            PAD * ease(t / RISE_S),
            clear,
          );
          const out = ease((exit * 1.6 - noise(gx, gy) * 0.6) / 1);
          if (out >= 0.99) continue;
          const a = icon[n] ? ease((formP - bayer(gx, gy) * 0.5) / 0.5) : 0;
          const hx =
            height(((sx - cx) / K) * z * 0.9 + 0.12, z + t * TRAVEL, t) * rise;
          const slope = clamp01(0.5 + (h - hx) * 5);
          const base = fog * (0.1 + 0.6 * h + 0.6 * slope * h);
          const ground = base * (1 - 0.2 * clear) * alphaIn;
          const px = sx;
          const py = sy - h * lift * s;
          if (a > 0.01) {
            const sweep = Math.sin(gx * 0.22 + gy * 0.34 - t * 2.4);
            const shimmer = clamp01(0.5 + 0.5 * sweep - bayer(gx, gy) * 0.55);
            const live = a * (1 - 0.3 * (1 - shimmer) * ease(t - 1));
            const level = Math.min(LEVELS - 1, Math.floor(live * LEVELS));
            const r = CELL * (0.12 + 0.32 * live) * (1 - out);
            lit[level].moveTo(sx + r, py);
            lit[level].arc(sx, py, r, 0, Math.PI * 2);
            continue;
          }
          const intensity = ground * (1 - out);
          if (intensity < 0.05) continue;
          const level = Math.min(
            LEVELS - 1,
            Math.floor(Math.min(1, intensity / 0.85) * LEVELS),
          );
          const r = CELL * (0.16 + 0.34 * Math.min(1, intensity / 0.85));
          terrain[level].moveTo(px + r, py);
          terrain[level].arc(px, py, r, 0, Math.PI * 2);
        }
      }

      for (let level = 0; level < LEVELS; level++) {
        ctx.fillStyle = `rgba(${NEUTRAL}, ${0.08 + (level / (LEVELS - 1)) * 0.5})`;
        ctx.fill(terrain[level]);
      }
      for (let level = 0; level < LEVELS; level++) {
        ctx.fillStyle = `rgba(${ACCENT}, ${0.4 + (level / (LEVELS - 1)) * 0.6})`;
        ctx.fill(lit[level]);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    const start = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (completeRef.current && exitStart === null) exitStart = now;
      const exit =
        exitStart === null ? 0 : Math.min(1, (now - exitStart) / EXIT_MS);
      draw((now - start) / 1000, exit);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="absolute inset-0 block h-full w-full"
    />
  );
}
