import Phaser from 'phaser';
import { Joint, Puppet, mixPose, solveLimb, type PartSpec, type Point } from './puppet';
import { isaacAnimations, isaacRest, type Hand, type IsaacAnimation, type IsaacAnimationName } from './isaacPoses';

const art = (name: string, x: number, y: number, halo = true): PartSpec => ({ art: `isaac/${name}`, pivot: [x, y], halo });

/** Back to front. N is the side nearer to us, F the far side. */
const PARTS: Record<string, PartSpec> = {
  hairBack: art('hair_back', 114, 200),
  armF1: art('arm_upper', 45, 38), handFrelaxed: art('hand_relaxed', 45, 14), handFopen: art('hand_open', 49, 14), handFpoint: art('hand_point', 45, 14), armF2: art('arm_lower', 45, 26),
  footF: art('trainer', 52, 16), legF2: art('leg_lower', 55, 28), legF1: art('leg_upper', 60, 36),
  footN: art('trainer', 52, 16), legN2: art('leg_lower', 55, 28), legN1: art('leg_upper', 60, 36),
  torso: art('torso', 120, 262),
  neck: art('neck', 51, 70),
  head: art('head', 114, 200),
  eyeL: art('eye', 20, 22, false), eyeR: art('eye', 20, 22, false), pupilL: art('pupil', 15, 17, false), pupilR: art('pupil', 15, 17, false),
  closedL: art('eye_closed', 20, 22, false), closedR: art('eye_closed', 20, 22, false), happyL: art('eye_happy', 20, 22, false), happyR: art('eye_happy', 20, 22, false),
  smile: art('mouth_smile', 35, 20, false), grin: art('mouth_grin', 35, 20, false), hmm: art('mouth_hmm', 35, 20, false),
  hairFront: art('hair_front', 114, 200),
  browL: art('brow', 25, 11, false), browR: art('brow', 25, 11, false),
  armN1: art('arm_upper', 45, 38), handNrelaxed: art('hand_relaxed', 45, 14), handNopen: art('hand_open', 49, 14), handNpoint: art('hand_point', 45, 14), armN2: art('arm_lower', 45, 26),
};

const HIP_Y = -326, THIGH = 137, SHIN = 134.5, SOLE = 56, UPPER_ARM = 88, FOREARM = 98, HEAD = 1.12;

/** Isaac's body: draws a pose and plays animations. */
export class Isaac extends Puppet {
  private anim: IsaacAnimation = isaacAnimations.idle;
  private animName: IsaacAnimationName = 'idle';
  private time = 0;
  private pose = isaacRest();
  private readonly target = isaacRest();
  private from = isaacRest();
  private blend = 1;
  private blinkIn = 3;

  constructor(scene: Phaser.Scene) {
    super(scene, PARTS);
    this.root.addAt(scene.add.ellipse(6, 0, 260, 34, 0x7a4a2c, 0.24), 0);
    this.apply();
  }

  get playing(): IsaacAnimationName { return this.animName; }

  play(name: IsaacAnimationName): void {
    this.from = { ...this.pose };
    this.blend = 0;
    this.anim = isaacAnimations[name];
    this.animName = name;
    this.time = 0;
  }

  update(dt: number): void {
    this.time += dt;
    if (this.time >= this.anim.duration) this.time = this.anim.loop ? this.time % this.anim.duration : this.anim.duration;
    Object.assign(this.target, isaacRest());
    this.anim.sample(this.time, this.target);
    this.blend = Math.min(1, this.blend + dt / 0.28);
    const k = this.blend * this.blend * (3 - 2 * this.blend);
    mixPose(this.from, this.target, k, this.pose);
    this.blinkIn -= dt;
    if (this.blinkIn < 0.14) this.pose.lid *= Math.abs(this.blinkIn - 0.07) / 0.07;
    if (this.blinkIn <= 0) this.blinkIn = 2.2 + Math.random() * 3.5;
    this.apply();
  }

  private apply(): void {
    const p = this.pose;
    const hips = new Joint(p.hipX, HIP_Y + p.hipY, p.hipRot);
    const torso = new Joint(hips.x + 2, hips.y - 2, p.hipRot + p.torso);
    this.put('torso', torso, torso.rot);

    const leg = (id: 'N' | 'F', x: number, fx: number, fy: number, rot: number) => {
      const from = hips.at(x, 0);
      const s = solveLimb(from, { x: x * 1.15 + fx, y: -SOLE + fy }, THIGH, SHIN, -1);
      this.put(`leg${id}1`, from, s.upper);
      this.put(`leg${id}2`, s.joint, s.lower);
      this.put(`foot${id}`, s.end, rot);
    };
    leg('N', -34, p.footNX, p.footNY, p.footNR);
    leg('F', 38, p.footFX, p.footFY, p.footFR);

    this.arm('N', torso.at(-60, -190), p.armN1, p.armN2, p.wristN, p.handN);
    this.arm('F', torso.at(62, -190), p.armF1, p.armF2, p.wristF, p.handF);

    const collar = torso.at(2, -204);
    this.put('neck', collar, torso.rot * 0.6 + p.headRot * 0.3);
    this.head(new Joint(collar.x + 2, collar.y - 34 + p.headY, torso.rot * 0.4 + p.headRot, HEAD, HEAD));
  }

  private arm(id: 'N' | 'F', from: Point, a1: number, a2: number, wrist: number, hand: Hand) {
    const elbow = new Joint(from.x, from.y, a1).at(0, UPPER_ARM);
    const end = new Joint(elbow.x, elbow.y, a2).at(0, FOREARM);
    this.put(`arm${id}1`, from, a1);
    this.put(`arm${id}2`, elbow, a2);
    // The far hand is mirrored so both thumbs point forwards.
    for (const h of ['relaxed', 'open', 'point'] as const) this.show(`hand${id}${h}`, hand === h, end, a2 + wrist, id === 'N' && h === 'open' ? -1 : 1);
  }

  private head(h: Joint) {
    const p = this.pose;
    for (const n of ['hairBack', 'head', 'hairFront']) this.put(n, h, h.rot, HEAD, HEAD);
    for (const [side, x] of [['L', -22], ['R', 32]] as const) {
      const open = p.eyes === 'open', eye = h.at(x, -74), lid = Math.max(0.08, p.lid);
      this.show(`eye${side}`, open, eye, h.rot, HEAD, lid * HEAD);
      this.show(`pupil${side}`, open, h.at(x + p.lookX * 0.8, -72 + p.lookY * 0.7), h.rot, HEAD, lid * HEAD);
      this.show(`closed${side}`, p.eyes === 'closed', eye, h.rot, HEAD, HEAD);
      this.show(`happy${side}`, p.eyes === 'happy', eye, h.rot, HEAD, HEAD);
      this.put(`brow${side}`, h.at(x + (side === 'L' ? -2 : 2), -102 + p.brow), h.rot + (side === 'L' ? -4 : 8) * (Math.PI / 180), side === 'L' ? 1 : 0.9);
    }
    const m = h.at(8, -26);
    this.show('smile', p.mouth === 'smile', m, h.rot, HEAD, HEAD);
    this.show('grin', p.mouth === 'grin', m, h.rot, HEAD, HEAD);
    this.show('hmm', p.mouth === 'hmm', m, h.rot, HEAD, HEAD);
  }
}
