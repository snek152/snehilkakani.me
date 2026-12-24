import { readFile, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const BEATS_TS = path.join(ROOT, "app/lib/data/beats.ts");
const OUT_FILE = path.join(ROOT, "app/lib/data/beat-peaks.ts");
const BARS = 120;
const RATE = 8000;

const source = await readFile(BEATS_TS, "utf8");
const files = [...source.matchAll(/file:\s*"(\/beats\/[^"]+)"/g)].map(
  (m) => m[1],
);

const out = {};
for (const file of files) {
  const run = spawnSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      path.join(ROOT, "public", file),
      "-ac",
      "1",
      "-ar",
      String(RATE),
      "-f",
      "s16le",
      "-",
    ],
    { maxBuffer: 1 << 30 },
  );
  if (run.status !== 0)
    throw new Error(`ffmpeg failed for ${file}: ${run.stderr}`);
  const pcm = new Int16Array(
    run.stdout.buffer,
    run.stdout.byteOffset,
    run.stdout.length >> 1,
  );
  const rms = [];
  for (let b = 0; b < BARS; b++) {
    const from = Math.floor((b * pcm.length) / BARS);
    const to = Math.floor(((b + 1) * pcm.length) / BARS);
    let sum = 0;
    for (let i = from; i < to; i++) sum += pcm[i] * pcm[i];
    rms.push(Math.sqrt(sum / Math.max(1, to - from)));
  }
  const max = Math.max(...rms) || 1;
  out[file] = rms.map((v) => Math.round((v / max) * 100));
}

const body = Object.entries(out)
  .map(([f, p]) => `  "${f}": [${p.join(",")}],`)
  .join("\n");
await writeFile(
  OUT_FILE,
  `export const BEAT_PEAKS: Record<string, number[]> = {\n${body}\n};\n`,
);
console.log(`wrote ${files.length} beats`);
