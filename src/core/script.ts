/**
 * Scripts: little sequences written as generator functions, stepped by the game clock.
 *   yield 0.5            waits half a second
 *   yield () => ready    waits until something is true
 *   yield                waits one frame, and gives back its length in seconds
 * Cancelling a script runs its `finally` blocks, so it can always tidy up after itself.
 */
export type Wait = number | (() => boolean) | void;
export type Script = Generator<Wait, void, number>;

interface Running { script: Script; wait: Wait; onEnd?: () => void }
export type ScriptHandle = Running;

export class ScriptRunner {
  private running: Running[] = [];

  run(script: Script, onEnd?: () => void): ScriptHandle {
    const h: Running = { script, wait: undefined, onEnd };
    this.running.push(h);
    this.advance(h, 0);
    return h;
  }

  cancel(h: ScriptHandle | null): void {
    if (!h || !this.running.includes(h)) return;
    this.running = this.running.filter((r) => r !== h);
    h.script.return();
  }

  clear(): void { for (const h of [...this.running]) this.cancel(h); }

  get busy(): boolean { return this.running.length > 0; }

  update(dt: number): void {
    for (const h of [...this.running]) {
      if (!this.running.includes(h)) continue;
      if (typeof h.wait === 'function' && !h.wait()) continue;
      if (typeof h.wait === 'number' && (h.wait -= dt) > 0) continue;
      this.advance(h, dt);
    }
  }

  private advance(h: Running, dt: number) {
    const { done, value } = h.script.next(dt);
    h.wait = value;
    if (!done) return;
    this.running = this.running.filter((r) => r !== h);
    h.onEnd?.();
  }
}

export type Ease = (k: number) => number;
export const ease = {
  linear: (k: number) => k,
  in: (k: number) => k * k,
  out: (k: number) => 1 - (1 - k) ** 2,
  inOut: (k: number) => k * k * (3 - 2 * k),
  back: (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2,
  bounce: (k: number) => (k < 0.55 ? (k / 0.55) ** 2 : k < 0.85 ? 1 - 0.18 * (1 - ((k - 0.7) / 0.15) ** 2) : 1 - 0.04 * (1 - ((k - 0.925) / 0.075) ** 2)),
};

/** Call fn with 0 to 1 over a number of seconds. */
export function* over(seconds: number, fn: (k: number) => void, e: Ease = ease.linear): Script {
  let t = 0;
  while (t < seconds) {
    fn(e(t / seconds));
    t += yield;
  }
  fn(1);
}

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** A swing that dies away. k from 0 to 1. */
export const wobble = (k: number, swings: number) => Math.sin(k * Math.PI * 2 * swings) * (1 - k);
export const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export function random(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(items: readonly T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
