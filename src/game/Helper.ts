import { sound } from '../audio/sound';
import { ScriptRunner, clamp, type Script } from '../core/script';
import type { XY } from '../rooms/types';

export type HelperId = 'isaac' | 'annabelle';

/** What Helper needs from a character. Isaac and Annabelle both fit. */
interface Body {
  readonly x: number; readonly y: number; readonly facing: number; readonly playing: string;
  timeScale: number;
  setPosition(x: number, y: number): void;
  setFacing(dir: 1 | -1): void;
  play(name: string): void;
  update(dt: number): void;
}

const WALK = 215, GO_HOME_AFTER = 9;

/** Walks a person about and gives them one job at a time. Once a job is `committed` it is always finished. */
export class Helper {
  /** The object being helped with, or on the way to. */
  job: string | null = null;
  committed = false;
  private readonly runner = new ScriptRunner();
  private queued: { job: string | null; make: () => Script } | null = null;
  private still = 0;
  private joy = 0;

  constructor(readonly id: HelperId, readonly body: Body, private readonly home: XY, private readonly width: number) { this.reset(); }

  get x() { return this.body.x; }
  get busy() { return this.runner.busy; }
  /** Friendly noises instead of words: say('hello') plays isaac_hello or annabelle_hello. */
  say(what: 'hello' | 'yes' | 'shrug' | 'hint' | 'giggle' | 'yay' | 'ok') { sound.play(`${this.id}_${what}`, { x: this.x }); }
  worksOn(object: string) { return this.job === object || this.queued?.job === object; }

  reset() {
    this.queued = null;
    this.committed = false;
    this.runner.clear();
    this.job = null;
    this.still = this.joy = 0;
    this.body.setPosition(this.home[0], this.home[1]);
    this.body.setFacing(1);
    this.body.play('idle');
  }

  /** A new order replaces the old one, or waits for it if it is past stopping. */
  order(job: string | null, make: () => Script) {
    if (this.committed) { this.queued = { job, make }; return; }
    this.queued = null;
    this.runner.clear();
    this.job = job;
    this.still = 0;
    this.runner.run(make(), () => { this.job = null; this.committed = false; });
  }

  stop() { if (!this.committed) { this.queued = null; this.runner.clear(); this.job = null; } }

  /** Hooray! Unless they have their hands full. */
  cheer() { this.joy = 1.5; }
  /** Stand about, happily. */
  rest() {
    const want = this.joy > 0 ? 'cheer' : 'idle';
    if (this.body.playing !== want) this.body.play(want);
  }

  face(x: number) { if (Math.abs(x - this.x) > 20) this.body.setFacing(x > this.x ? 1 : -1); }

  *walkTo(x: number): Script {
    const goal = clamp(x, 170, this.width - 170), far = Math.abs(goal - this.x);
    if (far < 12) return;
    const pace = far > 1100 ? 2.9 : far > 420 ? 2.3 : 1.6;
    this.face(goal);
    this.body.play('walk');
    try {
      this.body.timeScale = pace;
      while (Math.abs(goal - this.x) > 1) {
        const dt = yield;
        this.body.setPosition(this.x + clamp(goal - this.x, -WALK * pace * dt, WALK * pace * dt), this.body.y);
      }
    } finally { this.body.timeScale = 1; }
    this.body.play('idle');
  }

  update(dt: number) {
    this.joy -= dt;
    this.runner.update(dt);
    if (!this.busy) {
      if (this.queued) { const q = this.queued; this.queued = null; this.order(q.job, q.make); }
      else {
        this.rest();
        if ((this.still += dt) > GO_HOME_AFTER && Math.abs(this.x - this.home[0]) > 30) this.order(null, () => this.walkTo(this.home[0]));
      }
    }
    this.body.update(dt);
  }
}
