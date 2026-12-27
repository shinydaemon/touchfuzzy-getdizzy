import type Phaser from 'phaser';
import type { PartSpec, Point } from './puppet';
import { Person, type PersonRig } from './Person';
import type { Prop } from './personPoses';
import { annabelleAnimations, annabelleRest, type AnnabelleAnimationName } from './annabellePoses';

const art = (name: string, x: number, y: number, halo = true): PartSpec => ({ art: `annabelle/${name}`, pivot: [x, y], halo });

const RIG: PersonRig = {
  parts: {
    hairBack: art('hair_back', 114, 200),
    wand: art('feather_wand', 35, 180), bubbleWand: art('bubble_wand', 30, 104),
    armF2: art('arm_lower', 35, 18), handFrelaxed: art('hand_relaxed', 35, 11), handFopen: art('hand_open', 38, 11), handFpoint: art('hand_point', 35, 11), armF1: art('arm_upper', 40, 32),
    footF: art('shoe', 38, 14), legF2: art('leg_lower', 40, 24), legF1: art('leg_upper', 40, 24),
    footN: art('shoe', 38, 14), legN2: art('leg_lower', 40, 24), legN1: art('leg_upper', 40, 24),
    torso: art('torso', 85, 192),
    skirt: art('skirt', 135, 32),
    neck: art('neck', 41, 46),
    head: art('head', 114, 200),
    eyeL: art('eye', 25, 29, false), eyeR: art('eye', 25, 29, false), pupilL: art('pupil', 18, 21, false), pupilR: art('pupil', 18, 21, false),
    closedL: art('eye_closed', 25, 29, false), closedR: art('eye_closed', 25, 29, false), happyL: art('eye_happy', 25, 29, false), happyR: art('eye_happy', 25, 29, false),
    smile: art('mouth_smile', 35, 20, false), grin: art('mouth_grin', 35, 20, false), hmm: art('mouth_hmm', 35, 20, false),
    browL: art('brow', 22, 10, false), browR: art('brow', 22, 10, false),
    hairFront: art('hair_front', 114, 200),
    armN2: art('arm_lower', 35, 18), handNrelaxed: art('hand_relaxed', 35, 11), handNopen: art('hand_open', 38, 11), handNpoint: art('hand_point', 35, 11), armN1: art('arm_upper', 40, 32),
    lure: art('feather_lure', 50, 14),
  },
  hipY: -190, thigh: 73, shin: 73, sole: 42, hips: [-20, 24],
  shoulderN: [-44, -150], shoulderF: [46, -150], upperArm: 56, forearm: 56,
  collar: [0, -150], neck: 31, head: 1.04, eyes: [-26, 38, -68], brow: -100, mouth: [8, -28], skirt: [0, -50], shadow: [190, 28],
};

export class Annabelle extends Person<AnnabelleAnimationName> {
  private readonly string: Phaser.GameObjects.Graphics;
  private swing = 0;
  private lastTip = 0;
  private lure: Point = { x: 0, y: 0 };
  private blower: Point = { x: 0, y: 0 };

  constructor(scene: Phaser.Scene) {
    super(scene, RIG, annabelleAnimations, annabelleRest, 'idle');
    this.string = scene.add.graphics();
    this.fills.add(this.string);
    this.apply();
  }

  private outside = (p: Point): Point => ({ x: this.root.x + p.x * this.root.scaleX, y: this.root.y + this.pose.lift + p.y });
  /** The dangling feather, in room space. */
  get lureAt(): Point { return this.outside(this.lure); }
  /** The ring she blows bubbles through, in room space. */
  get bubblesAt(): Point { return this.outside(this.blower); }

  protected props(prop: Prop): void {
    this.string?.clear();
    // Held upright, whichever way the arm is.
    const hand = this.grip.at(0, 26);
    this.show('wand', prop === 'feather', hand, 50 * (Math.PI / 180) + (this.grip.rot + 1.9) * 0.5);
    this.show('bubbleWand', prop === 'bubbles', hand, 0.1);
    this.show('lure', prop === 'feather', hand);
    this.blower = { x: hand.x + 8, y: hand.y - 74 };
    if (prop !== 'feather' || !this.string) return;
    const a = 50 * (Math.PI / 180) + (this.grip.rot + 1.9) * 0.5;
    const tip = { x: hand.x + Math.sin(a) * 158, y: hand.y - Math.cos(a) * 158 };
    // The feather trails behind the tip of the stick.
    this.swing += ((this.lastTip - tip.x) * 0.06 - this.swing) * 0.12;
    this.lastTip = tip.x;
    const len = 168, end = { x: tip.x + Math.sin(this.swing) * len, y: tip.y + Math.cos(this.swing) * len };
    this.lure = { x: end.x, y: end.y + 40 };
    this.put('lure', end, -this.swing * 1.4);
    this.string.lineStyle(4, 0x8a5a44).beginPath().moveTo(tip.x, tip.y);
    for (let i = 1; i <= 8; i++) { const k = i / 8; this.string.lineTo(tip.x + (end.x - tip.x) * k * k, tip.y + (end.y - tip.y) * k); }
    this.string.strokePath();
  }
}
