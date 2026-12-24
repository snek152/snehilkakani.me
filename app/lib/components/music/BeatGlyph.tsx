"use client";

import { useEffect, useRef } from "react";
import { bayer } from "@/app/lib/halftone";

const FG = "239, 239, 239";
const ACCENT = "68, 120, 238";
type Params = {
  w: number;
  fy: number;
  fx: number;
  fu: number;
  fv: number;
  fr: number;
  mix: number;
  ph: number[];
  ox: number;
  oy: number;
  exp: number;
  rot: number;
  squash: number;
};

function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function params(seed: number): Params {
  const r = rng(seed * 7919 + 13);
  return {
    w: 0.3 + r() * 0.5,
    fy: 1.5 + r() * 2.5,
    fx: 1.5 + r() * 2.5,
    fu: 1.5 + r() * 3,
    fv: 1.5 + r() * 3,
    fr: 3 + r() * 5,
    mix: r(),
    ph: [r() * 6.28, r() * 6.28, r() * 6.28, r() * 6.28],
    ox: (r() - 0.5) * 0.8,
    oy: (r() - 0.5) * 0.8,
    exp: 2 + r() * 2.5,
    rot: r() * Math.PI,
    squash: 0.7 + r() * 0.3,
  };
}

const smooth = (lo: number, hi: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};

function field(x: number, y: number, p: Params): number {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const ex = (x * c - y * s) / p.squash;
  const ey = x * s + y * c;
  const edge = (Math.abs(ex) ** p.exp + Math.abs(ey) ** p.exp) ** (1 / p.exp);
  const env = smooth(1.05, 0.5, edge);
  if (env <= 0) return -1;
  const u = x + p.w * Math.sin(p.fy * y + p.ph[0]);
  const v = y + p.w * Math.sin(p.fx * x + p.ph[1]);
  const lin = 0.5 + 0.5 * Math.sin(p.fu * u + p.fv * v + p.ph[2]);
  const rad =
    0.5 + 0.5 * Math.cos(p.fr * Math.hypot(u - p.ox, v - p.oy) + p.ph[3]);
  return Math.min(1, Math.pow(lin + (rad - lin) * p.mix, 0.6) * env * 1.3);
}

export default function BeatGlyph({
  seed,
  width,
  cell,
  mono,
}: {
  seed: number;
  width: number;
  cell: number;
  mono: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const p = params(seed);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(width * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.max(4, Math.round(width / cell));
    const pitch = width / n;
    const R = width / 2;
    const lit = new Path2D();
    const shade = new Path2D();
    for (let gy = 0; gy < n; gy++) {
      for (let gx = 0; gx < n; gx++) {
        const px = (gx + 0.5) * pitch;
        const py = (gy + 0.5) * pitch;
        const b = field((px - R) / R, (py - R) / R, p);
        if (b < 0.08 + bayer(gx, gy) * 0.3) continue;
        const rad = pitch * 0.55 * Math.pow(b, 0.7);
        const path = mono || b > 0.55 ? lit : shade;
        path.moveTo(px + rad, py);
        path.arc(px, py, rad, 0, Math.PI * 2);
      }
    }
    ctx.fillStyle = `rgb(${FG})`;
    ctx.fill(lit);
    ctx.fillStyle = `rgb(${ACCENT})`;
    ctx.fill(shade);
  }, [seed, width, cell, mono]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="shrink-0"
      style={{ width, height: width }}
    />
  );
}
