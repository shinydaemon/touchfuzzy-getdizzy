import type Phaser from 'phaser';
import { artInfo, PAD } from '../art/artLoader';
import { sound, type PlayOptions } from '../audio/sound';
import { ScriptRunner, over, wobble, type Script } from '../core/script';
import type { ObjectData } from './types';

export const LAYER = { wall: 10, furniture: 20, things: 30, isaac: 40, annabelle: 41, hoover: 45, matilda: 50, inFront: 60, night: 70, spotlight: 75, effects: 80 } as const;

export function pivotImage(scene: Phaser.Scene, key: string, pivot: readonly [number, number]): Phaser.GameObjects.Image {
  const { width, height, res } = artInfo(key);
  return scene.add.image(0, 0, key).setOrigin((pivot[0] + PAD) / (width + PAD * 2), (pivot[1] + PAD) / (height + PAD * 2)).setScale(1 / res);
}

/** One part of an object, moved relative to where the data file puts it. */
export class Part {
  private readonly unit: number;
  constructor(readonly image: Phaser.GameObjects.Image, readonly x0: number, readonly y0: number, private readonly flip: number, private readonly startHidden: boolean) {
    this.unit = image.scaleX;
    this.reset();
  }
  /** Move, turn (degrees) and scale from its resting place. */
  set(dx = 0, dy = 0, turn = 0, sx = 1, sy = sx): this {
    this.image.setPosition(this.x0 + dx, this.y0 + dy).setAngle(turn).setScale(this.unit * sx * this.flip, this.unit * sy);
    return this;
  }
  show(on: boolean): this { this.image.setVisible(on); return this; }
  get visible() { return this.image.visible; }
  reset() { this.set().show(!this.startHidden); this.image.setAlpha(1); }
}

/** Something in the room that can be tapped. Its own movements carry on even if Matilda is called away. */
export class RoomObject {
  readonly id: string;
  private readonly back: Phaser.GameObjects.Container;
  private readonly front: Phaser.GameObjects.Container;
  private readonly parts = new Map<string, Part>();
  private readonly acts = new ScriptRunner();
  private readonly nudges = new ScriptRunner();
  private readonly depth: number;
  /** Free for a reaction to remember something, such as whether a lamp is on. */
  state = 0;

  constructor(scene: Phaser.Scene, readonly data: ObjectData, order: number) {
    this.id = data.id;
    this.depth = LAYER[data.layer] + order * 0.1;
    this.back = scene.add.container(data.at[0], data.at[1]).setDepth(this.depth);
    this.front = scene.add.container(data.at[0], data.at[1]);
    for (const p of data.parts) {
      const image = pivotImage(scene, p.art, p.pivot);
      (p.front ? this.front : this.back).add(image);
      this.parts.set(p.name, new Part(image, p.at[0], p.at[1], p.flip ? -1 : 1, !!p.hidden));
    }
    this.raise(false);
  }

  get x() { return this.back.x; }
  get y() { return this.back.y; }
  get depthNow() { return this.back.depth; }
  part(name: string): Part {
    const p = this.parts.get(name);
    if (!p) throw new Error(`Object "${this.id}" has no part "${name}"`);
    return p;
  }

  /** Make a noise, from where it stands. */
  sound(name: string, options?: PlayOptions) { sound.play(name, { x: this.x, ...options }); }

  get busy() { return this.acts.busy; }
  act(script: Script) { this.acts.run(script); }
  update(dt: number) { this.acts.update(dt); this.nudges.update(dt); }

  moveTo(x: number, y = this.y) { this.back.setPosition(x, y); this.front.setPosition(x, y); }
  turn(degrees: number) { this.back.setAngle(degrees); this.front.setAngle(degrees); }
  squash(sx: number, sy: number) { this.back.setScale(sx, sy); this.front.setScale(sx, sy); }

  /** Bring the front parts in front of Matilda (she is inside), or put them back. */
  raise(on: boolean) { this.front.setDepth(on ? LAYER.inFront : this.depth + 0.05); }
  /** Bring the whole object in front of Matilda, for things that land on her. */
  overlap(on: boolean) { this.back.setDepth(on ? LAYER.inFront : this.depth); }
  spotlight(on: boolean) {
    this.back.setDepth(on ? LAYER.spotlight : this.depth);
    this.front.setDepth(on ? LAYER.spotlight + 2 : this.depth + 0.05);
  }

  /** The instant little squeeze that says "I felt that". */
  nudge(strength = 1) {
    this.nudges.clear();
    this.nudges.run(over(0.34, (k) => { const w = wobble(k, 1.5) * 0.07 * strength; this.squash(1 + w, 1 - w); }));
  }

  reset() {
    this.acts.clear();
    this.nudges.clear();
    this.state = 0;
    this.moveTo(this.data.at[0], this.data.at[1]);
    this.turn(0);
    this.squash(1, 1);
    for (const p of this.parts.values()) p.reset();
    this.spotlight(false);
    this.raise(false);
  }

  get tapArea() {
    const [l, t, width, height] = this.data.tap;
    return { id: this.id, left: this.x + l, top: this.y + t, width, height };
  }
}
