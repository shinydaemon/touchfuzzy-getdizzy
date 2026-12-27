// Small drawing helpers used to author the SVG artwork.
// The SVG files they write are the real assets: the game never runs this code.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../../src/assets/art');
const r1 = (n) => Math.round(n * 10) / 10;
export const pt = (x, y) => `${r1(x)} ${r1(y)}`;

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cr = (a, b, c, d, t) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);

/** Sample a closed Catmull-Rom curve at roughly even spacing. */
export function sampleClosed(points, step) {
  const n = points.length;
  const dense = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
    for (let j = 0; j < 40; j++) dense.push([cr(a[0], b[0], c[0], d[0], j / 40), cr(a[1], b[1], c[1], d[1], j / 40)]);
  }
  const cum = [0];
  for (let i = 1; i <= dense.length; i++) {
    const p = dense[i - 1], q = dense[i % dense.length];
    cum.push(cum[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  const total = cum[dense.length];
  const count = Math.max(3, Math.round(total / step));
  const out = [];
  let k = 0;
  for (let i = 0; i < count; i++) {
    const s = (total * i) / count;
    while (cum[k + 1] < s) k++;
    const f = (s - cum[k]) / (cum[k + 1] - cum[k] || 1);
    const p = dense[k], q = dense[(k + 1) % dense.length];
    out.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
  }
  return out;
}

/** Smooth closed path through points. */
export function blob(points) {
  const n = points.length;
  let d = `M${pt(...points[0])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
    d += `C${pt(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6)} ${pt(c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6)} ${pt(...c)}`;
  }
  return d + 'Z';
}

/**
 * Closed fluffy outline. Points must run clockwise on screen.
 * len: tuft length, or (x, y) => length. flow: [x, y] or (x, y) => [x, y], the way the fur lies.
 */
export function fur(points, { step = 20, len = 14, flow = [0, 0], jitter = 0.45, seed = 1 } = {}) {
  const rand = rng(seed);
  const p = sampleClosed(points, step);
  const n = p.length;
  let d = `M${pt(...p[0])}`;
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const tl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (b[1] - a[1]) / tl, ny = -(b[0] - a[0]) / tl;
    const f = typeof flow === 'function' ? flow(mx, my) : flow;
    let dx = nx + f[0], dy = ny + f[1];
    const dl = Math.hypot(dx, dy) || 1;
    dx /= dl; dy /= dl;
    const base = typeof len === 'function' ? len(mx, my) : len;
    const l = base * (1 - jitter / 2 + rand() * jitter);
    const tip = [mx + dx * l, my + dy * l];
    d += `Q${pt(a[0] + nx * l * 0.55, a[1] + ny * l * 0.55)} ${pt(...tip)}`;
    d += `Q${pt(b[0] + nx * l * 0.12 + dx * l * 0.12, b[1] + ny * l * 0.12 + dy * l * 0.12)} ${pt(...b)}`;
  }
  return d + 'Z';
}

/** A little clump of fur strokes, for texture inside a shape. ang in degrees, 90 = down. */
export function clump(x, y, ang, size, n = 3, spread = 26) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2;
    const a = ((ang + k * spread * 0.5) * Math.PI) / 180;
    const px = -Math.sin(((ang) * Math.PI) / 180), py = Math.cos(((ang) * Math.PI) / 180);
    const sx = x + px * k * size * 0.42, sy = y + py * k * size * 0.42;
    const l = size * (1 - Math.abs(k) * 0.18);
    const ex = sx + Math.cos(a) * l, ey = sy + Math.sin(a) * l;
    d += `M${pt(sx, sy)}Q${pt((sx + ex) / 2 + px * size * 0.14, (sy + ey) / 2 + py * size * 0.14)} ${pt(ex, ey)}`;
  }
  return d;
}

export function save(name, w, h, body, defs = '') {
  const file = join(OUT, name + '.svg');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(
    file,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n${defs ? `<defs>${defs}</defs>\n` : ''}${body.trim()}\n</svg>\n`,
  );
}
