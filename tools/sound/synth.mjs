// A very small synthesiser. Everything is a Float32Array at 44.1 kHz.
// The MP3 files it makes are the real assets: the game never runs this code.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SR = 44100;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '../../src/assets/sound');
const TAU = Math.PI * 2;

let seed = 1;
export const reseed = (n) => { seed = n; };
export const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const lerp = (a, b, k) => a + (b - a) * k;

/** Straight lines through [time, value] points. */
export const curve = (...pts) => (t) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
  return pts[pts.length - 1][1];
};
const fn = (v) => (typeof v === 'function' ? v : () => v);

export function make(sec, f) { const b = new Float32Array(Math.round(sec * SR)); for (let i = 0; i < b.length; i++) b[i] = f(i / SR, i); return b; }
/** Attack, then an exponential fade. */
export const pluck = (a, decay) => (t) => (t < a ? t / a : Math.exp(-(t - a) / decay));
export const noise = (sec, env = 1) => { const e = fn(env); return make(sec, (t) => (rnd() * 2 - 1) * e(t)); };

/** harmonics: loudness of each partial, 1st upwards. */
export function tone(sec, freq, env, harmonics = [1]) {
  const f = fn(freq), e = fn(env), sum = harmonics.reduce((a, b) => a + b, 0);
  let ph = 0;
  return make(sec, (t) => { const hz = f(t); ph += (TAU * hz) / SR; let v = 0; for (let n = 0; n < harmonics.length; n++) if (hz * (n + 1) < 17000) v += Math.sin(ph * (n + 1)) * harmonics[n]; return (v / sum) * e(t) * Math.min(1, (sec - t) / 0.012); });
}
/** Partials at any ratio, each with its own fade. For bells, wood and glass. */
export function struck(sec, freq, parts, attack = 0.002) {
  return make(sec, (t) => { let v = 0; for (const [ratio, amp, decay] of parts) v += Math.sin(TAU * freq * ratio * t) * amp * Math.exp(-t / decay); return v * Math.min(1, t / attack, (sec - t) / (sec * 0.35)); });
}
/** Plucked string. */
export function string(sec, freq, bright = 0.5, sustain = 0.996) {
  const n = SR / freq, len = Math.floor(n), line = new Float32Array(len + 1);
  let last = 0;
  for (let i = 0; i <= len; i++) { const w = rnd() * 2 - 1; last = last + (w - last) * bright; line[i] = last; }
  let p = 0, prev = 0; const frac = n - len;
  return make(sec, (t) => { const a = line[p], b = line[(p + 1) % (len + 1)], v = lerp(a, b, frac); line[p] = (v + prev) * 0.5 * sustain; prev = v; p = (p + 1) % (len + 1); return v * Math.min(1, t / 0.003) * Math.min(1, (sec - t) / 0.05); });
}

/** Filter whose pitch can move. kind: low, high or band. */
export function filter(b, kind, freq, q = 0.8) {
  const f = fn(freq), qf = fn(q); let a = 0, c = 0;
  return b.map((x, i) => {
    const t = i / SR, g = Math.tan((Math.PI * clamp(f(t), 20, 18000)) / SR), k = 1 / qf(t), a1 = 1 / (1 + g * (g + k)), v3 = x - c, v1 = a1 * a + g * a1 * v3, v2 = c + g * v1;
    a = 2 * v1 - a; c = 2 * v2 - c;
    return kind === 'low' ? v2 : kind === 'band' ? v1 * k : x - k * v1 - v2;
  });
}
export const gain = (b, g) => { const e = fn(g); return b.map((x, i) => x * e(i / SR)); };
export const soft = (b, drive) => b.map((x) => Math.tanh(x * drive));
/** Lay sounds over each other: [sound, start time, loudness]. */
export function mix(...parts) {
  const len = Math.max(...parts.map(([b, at = 0]) => Math.round(at * SR) + b.length)), out = new Float32Array(len);
  for (const [b, at = 0, g = 1] of parts) { const o = Math.round(at * SR); for (let i = 0; i < b.length; i++) out[o + i] += b[i] * g; }
  return out;
}
/** A small warm room. */
export function room(b, wet = 0.2, size = 1, tail = 0.7) {
  const len = b.length + Math.round(tail * SR), out = new Float32Array(len), src = new Float32Array(len); src.set(b);
  for (const [d, g] of [[1557, 0.78], [1617, 0.77], [1491, 0.79], [1422, 0.8], [1277, 0.81], [1356, 0.8]]) {
    const n = Math.round(d * size), line = new Float32Array(n); let p = 0, lp = 0;
    for (let i = 0; i < len; i++) { const y = line[p]; lp = y * 0.6 + lp * 0.4; line[p] = src[i] + lp * g; p = (p + 1) % n; out[i] += y; }
  }
  let w = out;
  for (const n of [225, 556]) { const line = new Float32Array(n); let p = 0; w = w.map((x) => { const y = line[p], v = x + y * 0.5; line[p] = v; p = (p + 1) % n; return y - v * 0.5; }); }
  return w.map((x, i) => src[i] * (1 - wet * 0.4) + x * wet * 0.16 * Math.min(1, (len - i) / (0.1 * SR)));
}
/** Make the end run seamlessly into the start. */
export function loop(b, fade = 0.25) { const n = Math.round(fade * SR), out = b.slice(0, b.length - n); for (let i = 0; i < n; i++) { const k = i / n; out[i] = b[i] * Math.sqrt(k) + b[out.length + i] * Math.sqrt(1 - k); } return out; }

// ---- voices: a buzzing source through moving mouth shapes ---------------------------------

export const VOWEL = { m: [260, 1100, 2200, 0.22], i: [290, 2250, 3000, 0.75], e: [500, 1850, 2500, 0.95], a: [760, 1250, 2550, 1], o: [560, 880, 2400, 0.95], u: [330, 850, 2250, 0.7], h: [600, 1500, 2500, 0], y: [520, 1450, 2450, 0.8] };
/**
 * shape: [time, vowel] points. pitch: Hz over time. size: 1 for a grown-up, higher for smaller creatures.
 * breath: how airy it is.
 */
export function voice(sec, { pitch, shape, size = 1, env, breath = 0.08, vibrato = [5.5, 0.012], rough = 0.006 }) {
  const f = fn(pitch), e = fn(env), at = [0, 1, 2, 3].map((k) => curve(...shape.map(([t, v]) => [t, VOWEL[v][k]])));
  let ph = 0, wob = 0;
  const src = make(sec, (t) => {
    wob += (rnd() * 2 - 1 - wob) * 0.004;
    const hz = f(t) * (1 + Math.sin(TAU * vibrato[0] * t) * vibrato[1] + wob * rough * 40);
    ph += hz / SR; const p = ph % 1;
    // rounded glottal pulse
    const g = p < 0.6 ? Math.sin((Math.PI * p) / 0.6) ** 2 * (1 - p * 0.5) : 0;
    return g - 0.28 + (rnd() * 2 - 1) * breath * (0.3 + g);
  });
  let prev = 0; const bright = src.map((x) => { const y = x - prev * 0.94; prev = x; return y; });
  const band = (k, q, g) => gain(filter(bright, 'band', (t) => at[k](t) * size, q), g);
  return gain(mix([band(0, 5, 1.5)], [band(1, 8, 1.1)], [band(2, 9, 0.6)], [filter(bright, 'band', 3700 * Math.sqrt(size), 7), 0, 0.25]), (t) => at[3](t) * e(t));
}

// ---- writing files ---------------------------------------------------------------------------

/** Loudest 150 ms, as a level. */
export const level = (b) => { const n = Math.round(0.15 * SR); let s = 0, best = 0; for (let i = 0; i < b.length; i++) { s += b[i] ** 2; if (i >= n) s -= b[i - n] ** 2; best = Math.max(best, s / n); } return Math.sqrt(best); };
/** name: path under src/assets/sound, without the ending. sounds: one for mono, two for stereo. db: how loud. */
export function write(name, sounds, { db = -18, rate = '64k' } = {}) {
  const ch = Array.isArray(sounds) ? sounds : [sounds], clean = ch.map((c) => filter(c, 'high', 40, 0.7));
  let g = 10 ** (db / 20) / Math.max(...clean.map(level), 1e-9);
  const peak = Math.max(...clean.map((c) => c.reduce((a, b) => Math.max(a, Math.abs(b)), 0)));
  g = Math.min(g, 0.89 / peak);
  const n = clean[0].length, pcm = Buffer.alloc(n * 2 * ch.length);
  for (let i = 0; i < n; i++) clean.forEach((c, k) => pcm.writeInt16LE(Math.round(clamp(c[i] * g, -1, 1) * 32767), (i * ch.length + k) * 2));
  const file = join(OUT, name + '.mp3');
  mkdirSync(dirname(file), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', SR, '-ac', ch.length, '-i', '-', '-map_metadata', '-1', '-b:a', rate, file], { input: pcm, maxBuffer: 1e9 });
}
