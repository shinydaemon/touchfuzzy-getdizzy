import { clamp } from '../core/script';

export interface Surface { id: string; readonly x1: number; readonly x2: number; readonly y: number }

export const HOP_UP = 460, HOP_DOWN = 720, HOP_ACROSS = 260;

const gap = (a: Surface, b: Surface) => Math.max(0, b.x1 - a.x2, a.x1 - b.x2);

export function canHop(a: Surface, b: Surface): boolean {
  const up = a.y - b.y;
  return a !== b && up <= HOP_UP && -up <= HOP_DOWN && gap(a, b) <= HOP_ACROSS;
}

/** Fewest hops, then least effort. Returns the surfaces after `from`, or null if there is no way. */
export function findRoute(from: Surface, to: Surface, all: Surface[]): Surface[] | null {
  const cost = new Map<Surface, number>([[from, 0]]), prev = new Map<Surface, Surface>();
  const open = new Set([from]);
  while (open.size) {
    const here = [...open].reduce((a, b) => (cost.get(b)! < cost.get(a)! ? b : a));
    open.delete(here);
    if (here === to) break;
    for (const next of all) {
      if (!canHop(here, next)) continue;
      const c = cost.get(here)! + 1000 + Math.abs(here.y - next.y) * 0.3 + gap(here, next);
      if (c < (cost.get(next) ?? Infinity)) { cost.set(next, c); prev.set(next, here); open.add(next); }
    }
  }
  if (from !== to && !prev.has(to)) return null;
  const path: Surface[] = [];
  for (let s = to; s !== from; s = prev.get(s)!) path.unshift(s);
  return path;
}

/** The surface a tap in the room was aimed at: one just under the finger, or the floor. */
export function surfaceNear(x: number, y: number, all: Surface[], floor: Surface): Surface {
  const under = all.filter((s) => x >= s.x1 - 60 && x <= s.x2 + 60 && y <= s.y + 50 && s.y - y < 260);
  return under.length ? under.reduce((a, b) => (b.y < a.y ? b : a)) : floor;
}

export const onto = (s: Surface, x: number) => clamp(x, s.x1, s.x2);
