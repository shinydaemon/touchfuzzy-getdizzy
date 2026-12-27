import type Phaser from 'phaser';
import { Joint, Puppet, mixPose, solveLimb, type PartSpec, type Point } from './puppet';
import type { Hand, PersonAnimation, PersonPose } from './personPoses';

/** A person's build. Points on the body are measured from the hips, points on the face from the chin. */
export interface PersonRig {
  /** Back to front. Needs the part names used below. N is the side nearer to us, F the far side. */
  parts: Record<string, PartSpec>;
  hipY: number; thigh: number; shin: number; sole: number;
  /** Near and far leg. */
  hips: readonly [number, number];
  shoulderN: readonly [number, number]; shoulderF: readonly [number, number];
  upperArm: number; forearm: number;
  collar: readonly [number, number]; neck: number;
  /** Size of the head drawing. */
  head: number;
  /** Left x, right x, y. */
  eyes: readonly [number, number, number];
  brow: number; mouth: readonly [number, number];
  skirt?: readonly [number, number];
  shadow: readonly [number, number];
}

/** A person's body: draws a pose and plays animations. Isaac and Annabelle are both one of these. */
export class Person<Name extends string> extends Puppet {
  private anim: PersonAnimation;
  private time = 0;
  protected pose: PersonPose;
  private readonly target: PersonPose;
  private from: PersonPose;
  private blend = 1;
  private blinkIn = 3;
  timeScale = 1;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  /** Where the far hand is, and how it is turned. */
  protected grip = new Joint();

  constructor(scene: Phaser.Scene, private readonly rig: PersonRig, private readonly animations: Record<Name, PersonAnimation>, private readonly rest: () => PersonPose, private animName: Name) {
    super(scene, rig.parts);
    this.anim = animations[animName];
    this.pose = rest();
    this.target = rest();
    this.from = rest();
    this.shadow = scene.add.ellipse(6, 0, rig.shadow[0], rig.shadow[1], 0x7a4a2c, 0.24);
    this.root.addAt(this.shadow, 0);
  }

  /** A point on the body, in room space. */
  protected outside(p: Point): Point { return { x: this.root.x + p.x * this.root.scaleX, y: this.root.y + this.pose.lift + p.y }; }
  /** The palm of the hand that does things, in room space. */
  get handAt(): Point { return this.outside(this.grip.at(0, 26)); }

  get playing(): Name { return this.animName; }

  play(name: Name): void {
    this.from = { ...this.pose };
    this.blend = 0;
    this.anim = this.animations[name];
    this.animName = name;
    this.time = 0;
  }

  update(dt: number): void {
    this.time += dt * this.timeScale;
    if (this.time >= this.anim.duration) this.time = this.anim.loop ? this.time % this.anim.duration : this.anim.duration;
    Object.assign(this.target, this.rest());
    this.anim.sample(this.time, this.target);
    this.blend = Math.min(1, this.blend + dt / 0.28);
    const k = this.blend * this.blend * (3 - 2 * this.blend);
    mixPose(this.from, this.target, k, this.pose);
    this.blinkIn -= dt;
    if (this.blinkIn < 0.14) this.pose.lid *= Math.abs(this.blinkIn - 0.07) / 0.07;
    if (this.blinkIn <= 0) this.blinkIn = 2.2 + Math.random() * 3.5;
    this.apply();
  }

  protected apply(): void {
    const p = this.pose, r = this.rig;
    this.halos.setY(p.lift);
    this.fills.setY(p.lift);
    this.shadow.setScale(1 + p.lift / 400, 1);
    const hips = new Joint(p.hipX, r.hipY + p.hipY, p.hipRot);
    const torso = new Joint(hips.x + 2, hips.y - 2, p.hipRot + p.torso);
    this.put('torso', torso, torso.rot);

    const leg = (id: 'N' | 'F', x: number, fx: number, fy: number, rot: number) => {
      const from = hips.at(x, 0);
      const s = solveLimb(from, { x: x * 1.15 + fx, y: -r.sole + fy }, r.thigh, r.shin, -1);
      this.put(`leg${id}1`, from, s.upper);
      this.put(`leg${id}2`, s.joint, s.lower);
      this.put(`foot${id}`, s.end, rot);
    };
    leg('N', r.hips[0], p.footNX, p.footNY, p.footNR);
    leg('F', r.hips[1], p.footFX, p.footFY, p.footFR);

    if (r.skirt) this.put('skirt', torso.at(r.skirt[0], r.skirt[1]), p.hipRot + p.torso * 0.5 + p.skirt, p.flare, 1);

    this.arm('N', torso.at(r.shoulderN[0], r.shoulderN[1]), p.armN1, p.armN2, p.wristN, p.handN);
    this.arm('F', torso.at(r.shoulderF[0], r.shoulderF[1]), p.armF1, p.armF2, p.wristF, p.handF);

    const collar = torso.at(r.collar[0], r.collar[1]);
    this.put('neck', collar, torso.rot * 0.6 + p.headRot * 0.3);
    this.head(new Joint(collar.x + 2, collar.y - r.neck + p.headY, torso.rot * 0.4 + p.headRot, r.head, r.head));
    this.props(p.prop);
  }

  private arm(id: 'N' | 'F', from: Point, a1: number, a2: number, wrist: number, hand: Hand) {
    const elbow = new Joint(from.x, from.y, a1).at(0, this.rig.upperArm);
    const end = new Joint(elbow.x, elbow.y, a2).at(0, this.rig.forearm);
    this.put(`arm${id}1`, from, a1);
    this.put(`arm${id}2`, elbow, a2);
    if (id === 'F') this.grip = new Joint(end.x, end.y, a2 + wrist);
    // The far hand is mirrored so both thumbs point forwards.
    for (const h of ['relaxed', 'open', 'point'] as const) this.show(`hand${id}${h}`, hand === h, end, a2 + wrist, id === 'N' && h === 'open' ? -1 : 1);
  }

  private head(h: Joint) {
    const p = this.pose, r = this.rig, H = r.head;
    for (const n of ['hairBack', 'head', 'hairFront']) this.put(n, h, h.rot, H, H);
    for (const [side, x] of [['L', r.eyes[0]], ['R', r.eyes[1]]] as const) {
      const open = p.eyes === 'open', eye = h.at(x, r.eyes[2]), lid = Math.max(0.08, p.lid);
      this.show(`eye${side}`, open, eye, h.rot, H, lid * H);
      this.show(`pupil${side}`, open, h.at(x + p.lookX * 0.8, r.eyes[2] + 2 + p.lookY * 0.7), h.rot, H, lid * H);
      this.show(`closed${side}`, p.eyes === 'closed', eye, h.rot, H, H);
      this.show(`happy${side}`, p.eyes === 'happy', eye, h.rot, H, H);
      this.put(`brow${side}`, h.at(x + (side === 'L' ? -2 : 2), r.brow + p.brow), h.rot + (side === 'L' ? -4 : 8) * (Math.PI / 180), side === 'L' ? 1 : 0.9);
    }
    const m = h.at(r.mouth[0], r.mouth[1]);
    this.show('smile', p.mouth === 'smile', m, h.rot, H, H);
    this.show('grin', p.mouth === 'grin', m, h.rot, H, H);
    this.show('hmm', p.mouth === 'hmm', m, h.rot, H, H);
  }

  /** Extra things a character may hold. */
  protected props(_prop: PersonPose['prop']): void {}
}
