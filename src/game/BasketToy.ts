import type Phaser from 'phaser';
import { artInfo } from '../art/artLoader';
import { sound } from '../audio/sound';
import { ScriptRunner, clamp, ease, lerp, over, wobble, type Script } from '../core/script';
import { toyPlays } from './toyPlay';

const IN_BASKET = 31, OUT = 52;

/** A toy on the home screen. It lives in the basket, and hops out to play. */
export class BasketToy {
  /** Out on the lawn, or on its way there or back. */
  out = false;
  readonly ground = 1072;
  private readonly image: Phaser.GameObjects.Image;
  private readonly unit: number;
  private readonly runner = new ScriptRunner();
  private flip = 1;
  private resting = 0;

  /** slot: its place in the basket. */
  constructor(scene: Phaser.Scene, readonly name: string, private readonly slot: { x: number; y: number; turn: number; depth: number }) {
    const { width, height, res } = artInfo(`toys/${name}`);
    this.unit = 116 / Math.max(width, height) / res;
    this.image = scene.add.image(0, 0, `toys/${name}`);
    this.settle();
  }

  get x() { return this.image.x; }
  get y() { return this.image.y; }
  /** Doing a trick, or in the air. */
  get busy() { return this.runner.busy; }
  sound() { sound.play(`toy_${this.name}`, { x: this.x }); }
  face(dir: 1 | -1) { this.flip = dir; }

  /** On the lawn: x across, dy up (negative) from the grass. */
  pose(x: number, dy = 0, turn = 0, sx = 1, sy = 1) {
    this.resting = 0;
    this.image.setPosition(x, this.ground + dy).setAngle(turn).setScale(this.unit * 1.12 * sx * this.flip, this.unit * 1.12 * sy);
  }

  private settle() {
    this.out = false;
    this.flip = 1;
    this.image.setPosition(this.slot.x, this.slot.y).setAngle(this.slot.turn).setScale(this.unit).setDepth(IN_BASKET + this.slot.depth);
  }

  /** Do its trick, ending up at x. */
  act(to: number) { this.runner.clear(); this.runner.run(toyPlays[this.name].trick(this, clamp(to, 210, 1050))); }

  hopOut(to: number) {
    this.out = true;
    this.runner.clear();
    this.sound();
    this.image.setDepth(OUT);
    this.runner.run(this.fly(to, this.ground, 260, 1.12));
  }

  goHome() {
    if (!this.out) return;
    this.runner.clear();
    this.runner.run(this.fly(this.slot.x, this.slot.y, 300, 1), () => { sound.play('basket', { x: this.slot.x }); this.settle(); this.jiggle(); });
  }

  /** New from a room: down out of the sky and in. */
  dropIn(delay: number) {
    const { x, y, turn } = this.slot;
    this.image.setPosition(x, -900);
    this.runner.run((function* (this: BasketToy): Script {
      yield delay;
      yield* over(0.7, (k) => this.image.setPosition(x, lerp(-260, y, k)).setAngle(turn + (1 - k) * 200), ease.in);
      this.sound();
      sound.play('basket', { x });
      yield* over(0.45, (k) => this.image.setPosition(x, y - Math.abs(wobble(k, 1.5)) * 60).setAngle(turn));
      this.settle();
    }).call(this));
  }

  private *fly(x: number, y: number, high: number, size: number): Script {
    const x0 = this.x, y0 = this.y, s0 = Math.abs(this.image.scaleX) / this.unit;
    yield* over(0.62, (k) => this.image.setPosition(lerp(x0, x, k), lerp(y0, y, k) - 4 * high * k * (1 - k)).setAngle(k * (x < x0 ? -360 : 360)).setScale(this.unit * lerp(s0, size, k)));
  }

  jiggle() {
    if (this.busy || this.out) return;
    const { x, y, turn } = this.slot;
    this.runner.run(over(0.6, (k) => this.image.setPosition(x, y - Math.abs(wobble(k, 2)) * 34).setAngle(turn + wobble(k, 3) * 14)));
  }

  update(dt: number) {
    this.runner.update(dt);
    // Left lying about for a while, it takes itself home.
    if (this.out && !this.busy && (this.resting += dt) > 3.2) this.goHome();
  }

  get tapArea() { return { id: 'toy:' + this.name, left: this.x - 66, top: this.y - 66, width: 132, height: 132 }; }
}
