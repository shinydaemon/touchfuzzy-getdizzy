import Phaser from 'phaser';
import { PAD, artInfo, haloKey } from '../art/artLoader';

export const DEG = Math.PI / 180;
export interface Point { x: number; y: number }

/** A position, rotation and scale, used to hang one body part from another. */
export class Joint {
  constructor(public x = 0, public y = 0, public rot = 0, public sx = 1, public sy = 1) {}
  at(px: number, py: number): Point {
    const c = Math.cos(this.rot), s = Math.sin(this.rot), x = px * this.sx, y = py * this.sy;
    return { x: this.x + x * c - y * s, y: this.y + x * s + y * c };
  }
}

/** Two-bone limb. Bones hang straight down at angle 0. bend: +1 or -1 picks the way the joint folds. */
export function solveLimb(from: Point, to: Point, a: number, b: number, bend: number) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(a - b) + 1), a + b - 0.5);
  const dir = Math.atan2(-dx, dy);
  const upper = dir + bend * Math.acos(Phaser.Math.Clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const joint = { x: from.x - Math.sin(upper) * a, y: from.y + Math.cos(upper) * a };
  const end = { x: from.x - Math.sin(dir) * d, y: from.y + Math.cos(dir) * d };
  return { upper, joint, lower: Math.atan2(-(end.x - joint.x), end.y - joint.y), end };
}

/** rim: draw only a plum outline, to separate a dark part from the dark fur behind it. */
export interface PartSpec { art: string; pivot: [number, number]; halo?: boolean; rim?: boolean }

interface Part { fill: Phaser.GameObjects.Image; halo?: Phaser.GameObjects.Image; res: number }

/**
 * A cut-out character. Parts are kept in two flat layers: all the pale outlines at the back, all the
 * artwork in front. That gives one clean outline round the whole character, never between its parts.
 */
export class Puppet {
  readonly root: Phaser.GameObjects.Container;
  protected readonly halos: Phaser.GameObjects.Container;
  protected readonly fills: Phaser.GameObjects.Container;
  private readonly parts = new Map<string, Part>();

  constructor(protected readonly scene: Phaser.Scene, specs: Record<string, PartSpec>) {
    this.halos = scene.add.container(0, 0);
    this.fills = scene.add.container(0, 0);
    this.root = scene.add.container(0, 0, [this.halos, this.fills]);
    for (const [name, spec] of Object.entries(specs)) {
      const info = artInfo(spec.art);
      const ox = (spec.pivot[0] + PAD) / (info.width + PAD * 2), oy = (spec.pivot[1] + PAD) / (info.height + PAD * 2);
      const make = (key: string, layer: Phaser.GameObjects.Container) => {
        const img = scene.add.image(0, 0, key).setOrigin(ox, oy);
        layer.add(img);
        return img;
      };
      this.parts.set(name, { res: info.res, fill: spec.rim ? make(haloKey(spec.art), this.fills).setTint(0x6a5f7b) : make(spec.art, this.fills), halo: spec.halo ? make(haloKey(spec.art), this.halos) : undefined });
    }
  }

  protected image(name: string): Phaser.GameObjects.Image {
    return this.parts.get(name)!.fill;
  }

  protected put(name: string, p: Point, rot = 0, sx = 1, sy = 1): void {
    const part = this.parts.get(name)!;
    const s = 1 / part.res;
    for (const img of [part.fill, part.halo]) img?.setPosition(p.x, p.y).setRotation(rot).setScale(sx * s, sy * s).setVisible(true);
  }

  protected hide(...names: string[]): void {
    for (const n of names) {
      const part = this.parts.get(n)!;
      part.fill.setVisible(false);
      part.halo?.setVisible(false);
    }
  }

  protected show(name: string, on: boolean, p: Point, rot = 0, sx = 1, sy = 1): void {
    if (on) this.put(name, p, rot, sx, sy);
    else this.hide(name);
  }

  get x() { return this.root.x; }
  get y() { return this.root.y; }
  setPosition(x: number, y: number) { this.root.setPosition(x, y); }
  /** 1 faces right, -1 faces left. */
  setFacing(dir: 1 | -1) { this.root.scaleX = Math.abs(this.root.scaleX) * dir; }
  get facing(): 1 | -1 { return this.root.scaleX < 0 ? -1 : 1; }
}

/** Mix every number in two poses. Anything that is not a number switches over at once. */
export function mixPose<T extends object>(from: T, to: T, k: number, out: T): T {
  for (const key of Object.keys(to) as (keyof T)[]) {
    const a = from[key], b = to[key];
    out[key] = (typeof a === 'number' && typeof b === 'number' ? a + (b - a) * k : b) as T[keyof T];
  }
  return out;
}
