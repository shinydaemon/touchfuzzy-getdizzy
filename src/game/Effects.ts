import type Phaser from 'phaser';
import { sound } from '../audio/sound';
import { artInfo } from '../art/artLoader';
import { LAYER } from '../rooms/RoomObject';

interface Bit { img: Phaser.GameObjects.Image; vx: number; vy: number; spin: number; pull: number; life: number; age: number }
export type BitName = 'leaf' | 'plume' | 'drop' | 'star' | 'heart';

/** Leaves, feathers, splashes and stars. */
export class Effects {
  private bits: Bit[] = [];
  private bubbles: { img: Phaser.GameObjects.Image; vx: number; vy: number; size: number; age: number; life: number }[] = [];
  constructor(private readonly scene: Phaser.Scene) {}

  burst(kind: BitName, x: number, y: number, count: number, power = 260) {
    const pull = { leaf: 300, plume: 130, drop: 900, star: 200, heart: -60 }[kind];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * (kind === 'star' ? 6.2 : 2.4), v = power * (0.55 + Math.random() * 0.7);
      const img = this.scene.add.image(x, y, `fx/${kind}`).setDepth(LAYER.effects).setScale((0.65 + Math.random() * 0.5) / artInfo(`fx/${kind}`).res);
      this.bits.push({ img, vx: Math.cos(a) * v, vy: Math.sin(a) * v, spin: kind === 'heart' || kind === 'drop' ? 0 : (Math.random() - 0.5) * 7, pull, life: kind === 'plume' ? 2 : 1.1, age: 0 });
    }
  }

  /** A soap bubble. It floats about until it is popped or its time is up. */
  blow(x: number, y: number, dir: number) {
    const img = this.scene.add.image(x, y, 'fx/bubble').setDepth(LAYER.effects - 1).setScale(0);
    this.bubbles.push({ img, vx: dir * (110 + Math.random() * 190), vy: -30 - Math.random() * 60, size: (0.45 + Math.random() * 0.7) / artInfo('fx/bubble').res, age: 0, life: 3.4 + Math.random() * 2 });
  }

  nearestBubble(x: number, y: number): { x: number; y: number } | null {
    let best = null, d = Infinity;
    for (const { img } of this.bubbles) { const q = Math.hypot(img.x - x, img.y - y); if (q < d) { d = q; best = img; } }
    return best && { x: best.x, y: best.y };
  }

  /** Pops the bubble nearest to a point, if there is one within reach. */
  popBubble(x: number, y: number, reach: number): boolean {
    const near = this.nearestBubble(x, y);
    if (!near || Math.hypot(near.x - x, near.y - y) > reach) return false;
    this.bubbles.find((b) => b.img.x === near.x && b.img.y === near.y)!.life = 0;
    return true;
  }

  /** Something that drifts up and fades, like a snore. */
  float(kind: 'zed', x: number, y: number) {
    const img = this.scene.add.image(x, y, `fx/${kind}`).setDepth(LAYER.effects).setScale(0.6 / artInfo(`fx/${kind}`).res);
    this.bits.push({ img, vx: 26, vy: -70, spin: 0.25, pull: 0, life: 1.8, age: 0 });
  }

  /** Shown the moment the screen is touched. */
  touch(x: number, y: number) {
    const ring = this.scene.add.circle(x, y, 30).setStrokeStyle(9, 0xfff6e2).setDepth(LAYER.effects + 5);
    this.scene.tweens.add({ targets: ring, scale: 2.4, alpha: 0, duration: 380, ease: 'Quad.out', onComplete: () => ring.destroy() });
  }

  /** A paw print where she is heading. */
  paw(x: number, y: number) {
    const paw = this.scene.add.image(x, y + 12, 'fx/paw').setDepth(LAYER.isaac + 1).setScale(0.9 / artInfo('fx/paw').res, 0.6 / artInfo('fx/paw').res).setAlpha(0.95);
    this.scene.tweens.add({ targets: paw, alpha: 0, delay: 500, duration: 700, onComplete: () => paw.destroy() });
  }

  update(dt: number) {
    this.bubbles = this.bubbles.filter((b) => {
      b.age += dt;
      if (b.age >= b.life) { sound.play('bubble_pop', { x: b.img.x, rate: 0.9 + Math.random() * 0.4 }); this.burst('drop', b.img.x, b.img.y, 4, 170); b.img.destroy(); return false; }
      b.vx *= Math.exp(-dt * 0.9);
      b.img.x += b.vx * dt;
      b.img.y += (b.vy + Math.sin(b.age * 2.4 + b.size * 9) * 34) * dt;
      b.img.setScale(b.size * Math.min(1, b.age * 3.5));
      return true;
    });
    this.bits = this.bits.filter((b) => {
      b.age += dt;
      if (b.age >= b.life) { b.img.destroy(); return false; }
      const drag = Math.exp(-dt * (b.pull === 130 ? 2.6 : 1.1));
      b.vx *= drag; b.vy = b.vy * drag + b.pull * dt;
      b.img.x += b.vx * dt; b.img.y += b.vy * dt; b.img.rotation += b.spin * dt;
      b.img.alpha = Math.min(1, (b.life - b.age) * 3);
      return true;
    });
  }
}
