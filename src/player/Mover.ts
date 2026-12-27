import { sound, type PlayOptions } from '../audio/sound';
import type { Matilda } from '../characters/Matilda';
import { HOP, RUN_SPEED, WALK_SPEED } from '../characters/matildaPoses';
import { clamp, lerp, over, type Script } from '../core/script';
import { findRoute, onto, type Surface } from './surfaces';

const WALK_RATE = 1.8;
const RUN_FROM = 520;

/** Moves Matilda about the room. It is told where to go and never sees a tap. */
export class Mover {
  surface: Surface | null;
  /** True in mid-air. New orders wait until she lands. */
  airborne = false;
  /** Object she is sitting in or hanging from, if any. */
  inside: string | null = null;
  /** Runs everywhere, however short the way. */
  hurry = false;
  private onLeave: (() => void) | null = null;

  constructor(readonly matilda: Matilda, private readonly surfaces: () => Surface[], start: Surface, x: number) {
    this.surface = start;
    matilda.setPosition(x, start.y);
  }

  get x() { return this.matilda.x; }
  get y() { return this.matilda.y; }

  /** A noise from Matilda herself. */
  say(name: string, options?: PlayOptions) { sound.play(name, { x: this.x, ...options }); }

  face(x: number) { if (Math.abs(x - this.x) > 6) this.matilda.setFacing(x > this.x ? 1 : -1); }

  /** She lets go of the ground to do something special. tidy runs when she next moves off. */
  occupy(object: string, tidy: () => void) {
    this.surface = null;
    this.inside = object;
    this.onLeave = tidy;
  }

  private leave() {
    this.inside = null;
    const tidy = this.onLeave;
    this.onLeave = null;
    tidy?.();
    this.matilda.root.setRotation(0).setVisible(true).setAlpha(1);
    this.matilda.root.scaleY = 1;
    this.matilda.shadowOn = true;
    this.matilda.timeScale = 1;
  }

  /** Get back onto something solid. */
  *settle(): Script {
    if (this.surface) return;
    const { x, y } = this;
    this.leave();
    const below = this.surfaces().filter((s) => x >= s.x1 - 40 && x <= s.x2 + 40 && s.y >= y - 30);
    const land = below.length ? below.reduce((a, b) => (b.y < a.y ? b : a)) : this.surfaces()[0];
    yield* this.hop(onto(land, x), land.y, land, 60);
  }

  *walkTo(x: number): Script {
    const s = this.surface!;
    const goal = onto(s, x);
    if (Math.abs(goal - this.x) < 8) return;
    const run = this.hurry || Math.abs(goal - this.x) > RUN_FROM;
    const speed = run ? RUN_SPEED * (this.hurry ? 1.25 : 1) : WALK_SPEED * WALK_RATE;
    this.face(goal);
    try {
      this.matilda.play(run ? 'run' : 'walk');
      this.matilda.timeScale = run ? 1.25 : WALK_RATE;
      while (Math.abs(goal - this.x) > 1) {
        const dt = yield;
        this.matilda.setPosition(this.x + clamp(goal - this.x, -speed * dt, speed * dt), s.y);
      }
    } finally {
      this.matilda.timeScale = 1;
    }
  }

  /** One hop through the air to any point. */
  *hop(x: number, y: number, onto: Surface | null, clearance = 80, turn = 0): Script {
    const m = this.matilda, x0 = this.x, y0 = this.y;
    this.face(x);
    try {
      m.liftScale = 0;
      m.play('hop');
      m.timeScale = 1.6;
      yield HOP.crouch / 1.6;
      this.say('hop');
      this.airborne = true;
      this.surface = null;
      const air = 0.36 + Math.hypot(x - x0, y - y0) / 1900;
      const height = clearance + Math.abs(y - y0) * 0.3;
      m.timeScale = HOP.air / air;
      m.shadowOn = false;
      const r0 = m.root.rotation;
      yield* over(air, (k) => {
        m.setPosition(lerp(x0, x, k), lerp(y0, y, k) - 4 * height * k * (1 - k));
        m.root.setRotation(lerp(r0, turn, k));
      });
      this.airborne = false;
      this.surface = onto;
      m.shadowOn = onto !== null;
      if (onto) {
        this.say('land');
        m.timeScale = 1.7;
        yield HOP.land / 1.7;
      }
    } finally {
      this.airborne = false;
      m.liftScale = 1;
      m.timeScale = 1;
    }
  }

  /** Jump straight up and come back down, doing something at the top. */
  *leap(height: number, top: () => void): Script {
    const m = this.matilda, y0 = this.y;
    this.airborne = true;
    let done = false;
    try {
      m.play('swat');
      this.say('hop', { rate: 1.1 });
      m.shadowOn = false;
      yield* over(0.36 + height / 900, (k) => {
        m.setPosition(this.x, y0 - 4 * height * k * (1 - k));
        if (k >= 0.5 && !done) { done = true; top(); }
      });
      m.setPosition(this.x, y0);
      this.say('land', { volume: 0.7 });
    } finally {
      this.airborne = false;
      m.shadowOn = true;
    }
  }

  /** Walk and hop to a spot. Falls back to the floor below if there is no way up. */
  *travel(x: number, target: Surface): Script {
    yield* this.settle();
    const all = this.surfaces();
    const route = findRoute(this.surface!, target, all) ?? findRoute(this.surface!, all[0], all) ?? [];
    for (const next of route) {
      const land = onto(next, x), here = this.surface!;
      const away = Math.abs(this.x - land);
      if (away < 90 || away > 300) {
        const spots = [onto(here, land - 170), onto(here, land + 170)];
        yield* this.walkTo(spots.reduce((a, b) => (Math.abs(b - this.x) < Math.abs(a - this.x) ? b : a)));
      }
      yield* this.hop(land, next.y, next);
    }
    yield* this.walkTo(x);
    this.matilda.play('idle');
  }
}
