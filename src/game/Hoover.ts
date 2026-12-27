import type Phaser from 'phaser';
import { sound } from '../audio/sound';
import { ScriptRunner, over, wobble, clamp } from '../core/script';
import { LAYER, pivotImage } from '../rooms/RoomObject';
import type { Effects } from './Effects';

const SPEED = 185, FLOOR = 1052, OFF_FOR = 40, WAIT_FOR = 16;

/** Trundles through now and then. It means no harm. */
export class Hoover {
  /** 'waiting' is stopped, looking worried, because Isaac is on his way. */
  state: 'away' | 'rolling' | 'waiting' | 'off' = 'away';
  x = 0;
  dir: 1 | -1 = 1;
  /** Holds back politely while this is true. */
  hold = false;
  private hurry = false;
  private readonly root: Phaser.GameObjects.Container;
  private readonly parts: Record<'body' | 'brush' | 'wheelA' | 'wheelB' | 'open' | 'wide' | 'shut' | 'light', Phaser.GameObjects.Image>;
  private readonly shell: Phaser.GameObjects.Container;
  private readonly tricks = new ScriptRunner();
  private startled = 0;
  private timer = 0;
  private time = 0;
  private squeeze = 0;

  constructor(scene: Phaser.Scene, private readonly fx: Effects, private readonly width: number) {
    const img = (name: string, pivot: readonly [number, number], x: number, y: number) => pivotImage(scene, `hoover/${name}`, pivot).setPosition(x, y);
    this.parts = {
      body: img('body', [160, 200], 0, -26), brush: img('brush', [40, 56], 128, -2),
      wheelA: img('wheel', [35, 35], -78, -32), wheelB: img('wheel', [35, 35], 52, -32),
      open: img('eyes_open', [55, 35], 62, -108), wide: img('eyes_wide', [55, 35], 62, -108), shut: img('eyes_shut', [55, 35], 62, -108),
      light: img('light', [30, 30], -84, -200),
    };
    const p = this.parts;
    this.shell = scene.add.container(0, 0, [p.body, p.open, p.wide, p.shut, p.light]);
    this.root = scene.add.container(0, FLOOR, [scene.add.ellipse(0, 0, 290, 30, 0x7a4a2c, 0.24), p.brush, this.shell, p.wheelA, p.wheelB]).setDepth(LAYER.hoover);
    this.reset();
  }

  reset() { this.tricks.clear(); this.state = 'away'; this.hold = this.hurry = false; this.root.setVisible(false); }

  get here() { return this.state !== 'away'; }
  get tapArea() { return { id: 'hoover', left: this.x - 170, top: FLOOR - 250, width: 340, height: 260 }; }

  /** Comes in from just out of sight, and heads across. */
  enter(view: { left: number; right: number }, rand: () => number) {
    this.dir = rand() < 0.5 ? 1 : -1;
    this.x = this.dir > 0 ? Math.max(-200, view.left - 260) : Math.min(this.width + 200, view.right + 260);
    this.state = 'rolling';
    this.hurry = false;
    this.startled = 0;
    this.root.setVisible(true);
  }

  /** Oh! A cat! */
  startle() { this.startled = 1.1; this.oh(); }
  /** Tapped, or surprised. */
  oh() { sound.play('hoover_oh', { x: this.x }); this.bump(); }
  wait() { if (this.state === 'rolling') { this.state = 'waiting'; this.timer = WAIT_FOR; } this.bump(); }
  switchOff() {
    this.state = 'off';
    sound.play('hoover_off', { x: this.x });
    this.timer = OFF_FOR;
    this.bump();
  }
  /** The room is finished: off home at once. */
  leave() { this.hurry = true; this.hold = false; if (this.here) this.state = 'rolling'; }

  bump() { this.tricks.clear(); this.tricks.run(over(0.5, (k) => { this.squeeze = wobble(k, 2) * 0.12; })); }

  /** How loud its motor is from here, 0 to 1. */
  loudness(view: { left: number; right: number }) {
    if (!this.here || this.state === 'off') return 0;
    const beyond = Math.max(view.left - this.x, this.x - view.right, 0);
    return clamp(1 - beyond / 500, 0, 1) * (this.state === 'waiting' || this.startled > 0 ? 0.45 : 0.9);
  }

  update(dt: number, view: { left: number; right: number }) {
    if (!this.here) return;
    this.time += dt;
    this.startled -= dt;
    this.tricks.update(dt);
    const moving = this.state === 'rolling' && this.startled <= 0 && !this.hold;
    if (moving) {
      const step = SPEED * (this.hurry ? 3.4 : 1) * dt;
      this.x += this.dir * step;
      this.parts.wheelA.rotation += step / 28;
      this.parts.wheelB.rotation += step / 28;
      const gone = this.dir > 0 ? this.x > Math.min(view.right + 300, this.width + 200) : this.x < Math.max(view.left - 300, -200);
      if (gone) return this.reset();
    }
    if (this.state === 'waiting' && (this.timer -= dt) < 0) this.state = 'rolling';
    if (this.state === 'off') {
      const before = this.timer;
      this.timer -= dt;
      if (Math.floor(before / 1.7) !== Math.floor(this.timer / 1.7)) this.fx.float('zed', this.x + this.dir * 50, FLOOR - 200);
      if (this.timer < 0) { this.state = 'rolling'; sound.play('hoover_on', { x: this.x }); this.bump(); }
    }
    const on = this.state !== 'off', p = this.parts, hum = on ? 1 : 0;
    this.root.setPosition(this.x, FLOOR).setScale(this.dir, 1);
    this.shell.setPosition(0, Math.sin(this.time * 34) * 1.6 * hum).setScale(1 + this.squeeze, 1 - this.squeeze).setAngle(moving ? Math.sin(this.time * 6) * 1.6 : 0);
    p.brush.setX(128 + Math.sin(this.time * 40) * 3 * hum);
    p.light.setVisible(on && this.time % 0.8 < 0.55);
    const worried = this.startled > 0 || this.state === 'waiting';
    p.shut.setVisible(!on || (!worried && this.time % 3.1 < 0.12));
    p.wide.setVisible(on && worried);
    p.open.setVisible(!p.shut.visible && !p.wide.visible);
    p.open.setX(62 + clamp(Math.sin(this.time * 1.3) * 8, -5, 5));
  }
}
