import Phaser from 'phaser';
import { artKeys, loadArt, artInfo, PAD } from '../art/artLoader';
import { Matilda } from '../characters/Matilda';
import { WALK_SPEED, type MatildaAnimationName } from '../characters/matildaPoses';
import { Isaac } from '../characters/Isaac';
import { Annabelle } from '../characters/Annabelle';
import { ANNABELLE_WALK_SPEED, type AnnabelleAnimationName } from '../characters/annabellePoses';
import { ISAAC_WALK_SPEED, type IsaacAnimationName } from '../characters/isaacPoses';

export type View = 'both' | 'matilda' | 'annabelle' | 'isaac';

const FLOOR = 1010;
const HOME = { matilda: 1590, annabelle: 2130, isaac: 1190 };
const VIEWS: Record<View, { x: number; y: number; w: number; h: number }> = {
  both: { x: 1660, y: 635, w: 1290, h: 1020 },
  matilda: { x: 1590, y: 845, w: 620, h: 500 },
  annabelle: { x: 2060, y: 720, w: 560, h: 680 },
  isaac: { x: 1200, y: 600, w: 560, h: 920 },
};

/** Test page only: shows the characters on a plain room, driven by the buttons on the page. */
export class CharacterScene extends Phaser.Scene {
  matilda!: Matilda;
  isaac!: Isaac;
  annabelle!: Annabelle;
  private bubbleIn = 0;
  ready = false;
  onReady: () => void = () => {};
  onMatilda: (name: MatildaAnimationName) => void = () => {};
  private toy!: Phaser.GameObjects.Image;
  private toyV = 0;
  private view: View = 'both';
  private cam = { x: 1600, y: 635, zoom: 0.5 };
  private zTimer = 0;
  private watchFor = 0;
  /** Set by the screenshot tool to step time by hand. */
  manual = false;

  constructor() { super('characters'); }

  async create() {
    const { textures } = this;
    await Promise.all([
      loadArt(textures, artKeys('matilda'), 2.5, 6),
      loadArt(textures, artKeys('isaac'), 2, 5),
      loadArt(textures, artKeys('annabelle'), 2, 5),
      loadArt(textures, ['toys/pompom'], 2, 5),
      loadArt(textures, ['fx/bubble'], 2),
      loadArt(textures, ['scenery/test_room'], 1.25),
    ]);
    const img = (key: string, x: number, y: number) => this.add.image(x, y, key).setScale(1 / artInfo(key).res);
    img('scenery/test_room', -PAD, -PAD).setOrigin(0);
    this.isaac = new Isaac(this);
    this.isaac.setPosition(HOME.isaac, FLOOR - 30);
    this.toy = img('toys/pompom', 0, 0).setVisible(false);
    this.matilda = new Matilda(this);
    this.matilda.setPosition(HOME.matilda, FLOOR);
    this.annabelle = new Annabelle(this);
    this.annabelle.setPosition(HOME.annabelle, FLOOR - 14);
    this.annabelle.setFacing(-1);
    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => this.tap(ptr.worldX, ptr.worldY));
    this.scale.on('resize', () => this.frame(1));
    this.frame(1);
    this.ready = true;
    this.onReady();
  }

  private tap(x: number, y: number) {
    this.matilda.watch = { x, y };
    this.watchFor = 1.6;
    const ring = this.add.circle(x, y, 26).setStrokeStyle(8, 0xfff6e2);
    this.tweens.add({ targets: ring, scale: 2.6, alpha: 0, duration: 420, ease: 'Quad.out', onComplete: () => ring.destroy() });
  }

  show(view: View) { this.view = view; }

  playMatilda(name: MatildaAnimationName) {
    const m = this.matilda;
    if (name !== 'walk') { m.setPosition(HOME.matilda, FLOOR); m.setFacing(1); }
    m.play(name, name === 'hop' ? () => this.time.delayedCall(450, () => m.playing === 'hop' && this.playMatilda('hop')) : undefined);
    this.toy.setVisible(name === 'bat').setPosition(HOME.matilda + 222, FLOOR - 26);
    this.toyV = 0;
    this.zTimer = 0.6;
    this.onMatilda(name);
  }

  playIsaac(name: IsaacAnimationName) {
    if (name !== 'walk') { this.isaac.setPosition(HOME.isaac, FLOOR - 30); this.isaac.setFacing(1); }
    this.isaac.play(name);
  }

  playAnnabelle(name: AnnabelleAnimationName) {
    if (name !== 'walk') { this.annabelle.setPosition(HOME.annabelle, FLOOR - 14); this.annabelle.setFacing(-1); }
    this.annabelle.play(name);
    this.bubbleIn = 1;
  }

  private frame(k: number) {
    const v = VIEWS[this.view], { width, height } = this.scale, c = this.cam;
    const zoom = Math.min(width / v.w, height / v.h);
    // The floor stays in shot and the backdrop always fills the frame.
    const halfW = width / zoom / 2, halfH = height / zoom / 2;
    const x = Phaser.Math.Clamp(v.x, halfW, 3200 - halfW), y = halfH * 2 > 1200 ? 600 : Phaser.Math.Clamp(v.y, halfH, 1200 - halfH);
    c.x += (x - c.x) * k; c.y += (y - c.y) * k; c.zoom += (Math.max(zoom, height / 1200) - c.zoom) * k;
    this.cameras.main.setZoom(c.zoom).centerOn(c.x, c.y);
  }

  update(_: number, ms: number) { if (this.ready && !this.manual) this.step(Math.min(ms, 50) / 1000); }

  step(dt: number) {
    const pace = (who: Matilda | Isaac | Annabelle, speed: number, home: number, range: number) => {
      const x = who.x + who.facing * speed * dt;
      who.setPosition(x, who.y);
      if (x > home + range) who.setFacing(-1);
      if (x < home - range) who.setFacing(1);
    };
    if (this.matilda.playing === 'walk') pace(this.matilda, WALK_SPEED, HOME.matilda, this.view === 'matilda' ? 90 : 230);
    if (this.isaac.playing === 'walk') pace(this.isaac, ISAAC_WALK_SPEED, HOME.isaac, 160);
    if (this.annabelle.playing === 'walk') pace(this.annabelle, ANNABELLE_WALK_SPEED, HOME.annabelle, 150);
    // Matilda cannot take her eyes off the feather.
    if ((this.watchFor -= dt) < 0) this.matilda.watch = this.annabelle.playing === 'feather' ? this.annabelle.lureAt : null;
    this.matilda.update(dt);
    this.isaac.update(dt);
    this.annabelle.update(dt);
    if (this.annabelle.playing === 'bubbles' && (this.bubbleIn -= dt) < 0) this.bubble();
    if (this.matilda.playing === 'sleep' && (this.zTimer -= dt) < 0) this.sleepZ();
    this.batToy(dt);
    this.frame(1 - Math.exp(-dt * 7));
  }

  private batToy(dt: number) {
    if (!this.toy.visible) return;
    const hit = this.matilda.pawStrike();
    if (hit) this.toyV = 210;
    this.toyV *= Math.exp(-dt * 7);
    const back = (HOME.matilda + 222 - this.toy.x) * 1.6;
    this.toy.x += (this.toyV + back) * dt;
    this.toy.rotation += ((this.toyV + back) * dt) / 30;
  }

  private blown = 0;
  private bubble() {
    // Nine in a breath, then a pause while she breathes in.
    this.bubbleIn = ++this.blown % 9 ? 0.14 : 1.74;
    const { x, y } = this.annabelle.bubblesAt, dir = this.annabelle.facing;
    const b = this.add.image(x, y, 'fx/bubble').setScale(0.06);
    this.tweens.add({ targets: b, scale: 0.16 + Math.random() * 0.26, duration: 500, ease: 'Back.out' });
    this.tweens.add({ targets: b, x: x + dir * (160 + Math.random() * 420), duration: 3200, ease: 'Quad.out' });
    this.tweens.add({ targets: b, y: y - 120 - Math.random() * 260, duration: 3200, ease: 'Sine.inOut' });
    this.tweens.add({ targets: b, alpha: 0, scale: 0.5, delay: 3000, duration: 160, onComplete: () => b.destroy() });
  }

  private sleepZ() {
    this.zTimer = 1.5;
    const z = this.add.image(this.matilda.x + 130, FLOOR - 170, 'matilda/sleep_z').setScale(0.16).setAlpha(0);
    this.tweens.add({ targets: z, x: '+=70', y: '-=130', scale: 0.4, duration: 2600, ease: 'Sine.out', onComplete: () => z.destroy() });
    this.tweens.add({ targets: z, alpha: 1, duration: 500, yoyo: true, hold: 1300 });
  }
}
