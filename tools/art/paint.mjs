// The paintbox: storybook outlines with soft shading built in.
// Any plain colour given to p, r or e is painted as a gentle gradient, lit from the top left.
import { readFileSync } from 'node:fs';
import { save as write } from './lib.mjs';

export const O = '#8a5a44';
export const WOOD = '#d99a62', WOODL = '#ecb880', WOODD = '#b97a48', CREAM = '#fff4dd', CORAL = '#ef8f7c', TEAL = '#7fbdb5', TEALD = '#4d857f', MUSTARD = '#f3c25a', BLUE = '#8db7d9', PINK = '#f3b0a6', LILAC = '#c9b3dc', INK = '#2b2732';

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Mix a colour towards another. */
export const tint = (h, to, k) => '#' + rgb(h).map((v, i) => Math.round(v + (rgb(to)[i] - v) * k).toString(16).padStart(2, '0')).join('');
const used = new Set();
const paint = (fill) => {
  if (!/^#[0-9a-f]{6}$/i.test(fill) || rgb(fill).reduce((a, b) => a + b) < 230) return fill;
  used.add(fill);
  return `url(#p${fill.slice(1)})`;
};
const gradients = () => [...used].map((h) => `<linearGradient id="p${h.slice(1)}" x1=".15" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${tint(h, '#fffbe8', 0.26)}"/><stop offset=".5" stop-color="${h}"/><stop offset="1" stop-color="${tint(h, '#a04a50', 0.17)}"/></linearGradient>`).join('');

export const st = (w = 5, c = O) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const line = (d, w = 4, c = O, o = 1) => `<path d="${d}" fill="none" ${st(w, c)}${o < 1 ? ` opacity="${o}"` : ''}/>`;
export const p = (d, fill, w = 5, c = O) => `<path d="${d}" fill="${paint(fill)}" ${w ? st(w, c) : ''}/>`;
export const r = (x, y, w, h, rx, fill, sw = 5, c = O) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${paint(fill)}" ${sw ? st(sw, c) : ''}/>`;
export const e = (x, y, rx, ry, fill, sw = 5, c = O) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${paint(fill)}" ${sw ? st(sw, c) : ''}/>`;
/** Flat shapes, for shadows and light. */
export const wash = (d, fill, o) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`;
export const at = (x, y, body, turn = 0, s = 1) => `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${body}</g>`;
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
/** A few long strokes of wood grain. */
export const grain = (x, y, w, h, c = '#b97a48') => many(Math.max(1, Math.round(h / 34)), (i) => { const gy = y + ((i + 0.6) * h) / Math.max(1, Math.round(h / 34)), a = x + w * (0.08 + ((i * 37) % 30) / 100), b = a + w * (0.3 + ((i * 53) % 25) / 100); return line(`M${a.toFixed(1)} ${gy.toFixed(1)}q${((b - a) / 2).toFixed(1)} ${i % 2 ? 5 : -5} ${(b - a).toFixed(1)} 0`, 2.5, c, 0.5); });

let copies = 0;
/** Another drawing, already saved, placed inside this one. */
export function embed(name, x, y, scale = 1, turn = 0, flip = false) {
  const src = readFileSync(new URL(`../../src/assets/art/${name}.svg`, import.meta.url), 'utf8');
  const [, w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(src), id = `c${copies++}`;
  const body = src.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/id="([^"]+)"/g, `id="${id}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${id}$1)`);
  return `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''} scale(${flip ? -scale : scale} ${scale})"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="visible">${body}</svg></g>`;
}

export function save(name, w, h, body, defs = '') { write(name, w, h, body, gradients() + defs); used.clear(); copies = 0; }
