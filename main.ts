// CALDERA GLIDER hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with the vendored make.fun library. Before copying, it enforces the
// bounty screenshot gate itself so a bad shot fails here, not on the server:
// 3-4 screenshots, each a PNG or JPEG of at most 256 KiB, long side at
// most 1280 px, short side at least 480 px.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const MAX_SHOTS = 4;
const MIN_SHOTS = 3;
const MAX_SHOT_BYTES = 262144; // 256 KiB
const MAX_LONG_SIDE = 1280;
const MIN_SHORT_SIDE = 480;

function pngSize(buf: Buffer): [number, number] | null {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (buf.length < 24 || sig.some((b, i) => buf[i] !== b)) return null;
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

function jpegSize(buf: Buffer): [number, number] | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    // SOF0..SOF15 except DHT/JPG/DAC carry the frame size.
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    }
    i += 2 + len;
  }
  return null;
}

function checkScreenshots(dir: string): string[] {
  const problems: string[] = [];
  if (!existsSync(dir)) return [`screenshots/ is missing`];
  const names = readdirSync(dir).filter((n) => !n.startsWith('.')).sort();
  if (names.length < MIN_SHOTS || names.length > MAX_SHOTS) {
    problems.push(`screenshots/ holds ${names.length} files, the gate wants ${MIN_SHOTS}-${MAX_SHOTS}`);
  }
  for (const name of names) {
    const path = join(dir, name);
    const size = statSync(path).size;
    if (size > MAX_SHOT_BYTES) problems.push(`${name} is ${size} bytes, over the 256 KiB cap`);
    const buf = readFileSync(path);
    const dims = pngSize(buf) ?? jpegSize(buf);
    if (!dims) {
      problems.push(`${name} is not a readable PNG or JPEG`);
      continue;
    }
    const [w, h] = dims;
    if (Math.max(w, h) > MAX_LONG_SIDE) problems.push(`${name} is ${w}x${h}, long side over ${MAX_LONG_SIDE}`);
    if (Math.min(w, h) < MIN_SHORT_SIDE) problems.push(`${name} is ${w}x${h}, short side under ${MIN_SHORT_SIDE}`);
  }
  return problems;
}

const shotProblems = checkScreenshots(join(here, 'screenshots'));
if (shotProblems.length > 0) {
  for (const p of shotProblems) console.error(`screenshot gate: ${p}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('CALDERA GLIDER dossier written to', join(out, 'dossier.json'));
