import Phaser from 'phaser';
import { PAD, artInfo, haloKey } from '../art/artLoader';
import { DEG, Joint, Puppet, mixPose, solveLimb, type PartSpec, type Point } from './puppet';
import { matildaAnimations, restPose, type MatildaAnimation, type MatildaAnimationName, type MatildaPose } from './matildaPoses';

const art = (name: string, x: number, y: number, halo = true): PartSpec => ({ art: `matilda/${name}`, pivot: [x, y], halo });

/** Back to front. Pivots are in each file's own viewBox. The tail slots in behind everything here. */
const PARTS: Record<string, PartSpec> = {
  legFF1: art('leg_front_upper', 45, 26), legFF2: art('leg_front_lower', 45, 20),
  legFB1: art('leg_back_upper', 62, 48), legFB2: art('leg_back_lower', 45, 20),
  bodyStand: art('body_stand', 175, 108), bodySit: art('body_sit', 130, 262), bodyPuff: art('body_puff', 192, 150), bodyCurl: art('body_curl', 190, 194),
  legNB2: art('leg_back_lower', 45, 20), legNB1: art('leg_back_upper', 62, 48),
  legNF2: art('leg_front_lower', 45, 20), legNF1: art('leg_front_upper', 45, 26),
  mane: art('mane', 120, 70),
  // The same front leg again, drawn over the mane for when she lifts it to bat.
  batRim1: { art: 'matilda/leg_front_upper', pivot: [45, 26], rim: true }, batRim2: { art: 'matilda/leg_front_lower', pivot: [45, 20], rim: true },
  batNF1: art('leg_front_upper', 45, 26), batNF2: art('leg_front_lower', 45, 20),
  earL: art('ear_back', 54, 100), earR: art('ear_front', 56, 100),
  head: art('head', 114, 150),
  whiskers: art('whiskers', 121, 50, false),
  eyeL: art('eye', 30, 32, false), eyeR: art('eye', 30, 32, false),
  pupilL: art('pupil', 20, 25, false), pupilR: art('pupil', 20, 25, false),
  shineL: art('eye_shine', 20, 20, false), shineR: art('eye_shine', 20, 20, false),
  closedL: art('eye_closed', 30, 20, false), closedR: art('eye_closed', 30, 20, false),
  happyL: art('eye_happy', 30, 20, false), happyR: art('eye_happy', 30, 20, false),
  mouthSmile: art('mouth_smile', 35, 6, false), mouthOpen: art('mouth_open', 35, 6, false), mouthWorried: art('mouth_worried', 35, 6, false),
  nose: art('nose', 15, 11, false),
  tailCurl: art('tail_curl', 160, 100),
};

/** Where things attach, measured from the pivot of each body drawing. */
const BODIES = {
  stand: { base: [0, -136], neck: [100, -58], mane: [92, -54], tail: [-122, -28], feet: { nf: [70, 34], ff: [104, 32], nb: [-84, 32], fb: [-52, 30] } },
  sit: { base: [-20, 0], neck: [52, -196], mane: [44, -194], tail: [-84, -34], feet: { nf: [44, -92], ff: [76, -92], nb: [0, 0], fb: [0, 0] } },
  puff: { base: [0, -150], neck: [118, -18], mane: [104, -28], tail: [-108, -14], feet: { nf: [82, 50], ff: [106, 46], nb: [-80, 50], fb: [-54, 48] } },
  curl: { base: [0, 0], neck: [82, -52], mane: [0, 0], tail: [0, 0], feet: { nf: [0, 0], ff: [0, 0], nb: [0, 0], fb: [0, 0] } },
} as const;

const LEG = { front: [46, 62], back: [44, 62] } as const;
const BAT_REACH = 52;
const TAIL_POINTS = 26;
const TAIL_LENGTH = 268;

/** Matilda's body: knows how to draw a pose and play animations. It knows nothing about taps or rooms. */
export class Matilda extends Puppet {
  private readonly tails: Record<'soft' | 'puff', { fill: Phaser.GameObjects.Rope; halo: Phaser.GameObjects.Rope }>;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private anim: MatildaAnimation = matildaAnimations.idle;
  private animName: MatildaAnimationName = 'idle';
  private time = 0;
  private pose = restPose();
  private readonly target = restPose();
  private from = restPose();
  private blend = 1;
  private pop = 0;
  private tailPhase = 0;
  private blinkIn = 2;
  private pawOut = false;
  private onDone?: () => void;
  /** Optional spot for her eyes to follow, in world space. */
  watch: Point | null = null;
  /** Speeds the current animation up or down. */
  timeScale = 1;
  /** 0 when something else is moving her through the air, so the hop does not add its own height. */
  liftScale = 1;
  shadowOn = true;
  /** Something balanced on her head. */
  private hat: Phaser.GameObjects.Image | null = null;
  private readonly crown: Point = { x: 0, y: 0 };

  constructor(scene: Phaser.Scene) {
    super(scene, PARTS);
    this.shadow = scene.add.ellipse(0, 0, 270, 30, 0x7a4a2c, 0.24);
    this.root.addAt(this.shadow, 0);
    const rope = (key: string, layer: Phaser.GameObjects.Container) => {
      const { res } = artInfo('matilda/tail');
      const r = scene.add.rope(0, 0, key, undefined, Array.from({ length: TAIL_POINTS }, (_, i) => new Phaser.Math.Vector2(i, 0)), true).setScale(1 / res);
      layer.addAt(r, 0);
      return r;
    };
    const tail = (key: string) => ({ fill: rope(key, this.fills), halo: rope(haloKey(key), this.halos) });
    this.tails = { soft: tail('matilda/tail'), puff: tail('matilda/tail_puff') };
    this.apply();
  }

  /** Put a picture on her head, or take it off with null. Returns the old one. */
  wear(key: string | null): void {
    this.hat?.destroy();
    this.hat = null;
    if (!key) return;
    this.hat = this.scene.add.image(this.crown.x, this.crown.y, key).setOrigin(0.5, 0.86).setScale(0.8 / artInfo(key).res);
    this.fills.add(this.hat);
  }

  /** Top of her head, in room space. */
  get headTop(): Point {
    return { x: this.root.x + this.crown.x * this.facing, y: this.root.y + this.crown.y };
  }

  get playing(): MatildaAnimationName { return this.animName; }

  play(name: MatildaAnimationName, onDone?: () => void): void {
    this.from = { ...this.pose };
    this.blend = 0;
    if (this.pose.body !== matildaBody(name)) this.pop = 1;
    this.anim = matildaAnimations[name];
    this.animName = name;
    this.time = 0;
    this.onDone = onDone;
  }

  /** True on the frame a paw swipe lands. */
  pawStrike(): boolean {
    const out = this.pose.nfX > 140;
    const hit = out && !this.pawOut;
    this.pawOut = out;
    return this.animName === 'bat' && hit;
  }

  /** dt in seconds. */
  update(dt: number): void {
    dt *= this.timeScale;
    this.time += dt;
    const { duration, loop } = this.anim;
    if (this.time >= duration) {
      if (loop) this.time %= duration;
      else {
        this.time = duration;
        const done = this.onDone;
        this.onDone = undefined;
        done?.();
      }
    }
    Object.assign(this.target, restPose());
    this.anim.sample(this.time, this.target);
    this.blend = Math.min(1, this.blend + dt / 0.16);
    mixPose(this.from, this.target, this.blend, this.pose);
    this.tailPhase += dt * this.pose.tailSpeed;
    this.pop = Math.max(0, this.pop - dt / 0.22);
    this.blink(dt);
    this.apply();
  }

  private blink(dt: number) {
    this.blinkIn -= dt;
    if (this.blinkIn < 0.14 && this.pose.eyes === 'open' && this.pose.body !== 'puff') this.pose.lid *= Math.abs(this.blinkIn - 0.07) / 0.07;
    if (this.blinkIn <= 0) this.blinkIn = 1.8 + Math.random() * 3.2;
  }

  private apply(): void {
    const p = this.pose, spec = BODIES[p.body];
    p.lift *= this.liftScale;
    this.shadow.setVisible(this.shadowOn);
    const squash = Math.sin(this.pop * Math.PI) * 0.09;
    this.halos.setPosition(p.shiftX, p.lift);
    this.fills.setPosition(p.shiftX, p.lift);
    this.shadow.setScale((p.body === 'sit' ? 0.8 : p.body === 'curl' ? 1.2 : 1) * (1 + p.lift / 420), 1).setAlpha(1 + p.lift / 300);
    this.shadow.x = p.body === 'sit' ? -20 : 0;

    const body = new Joint(spec.base[0] + p.bodyX, spec.base[1] + p.bodyY, p.bodyRot, p.bodySX * (1 + squash), p.bodySY * (1 - squash));
    this.show('bodyStand', p.body === 'stand', body, body.rot, body.sx, body.sy);
    this.show('bodySit', p.body === 'sit', body, body.rot, body.sx, body.sy);
    this.show('bodyPuff', p.body === 'puff', body, body.rot, body.sx, body.sy);
    this.show('bodyCurl', p.body === 'curl', body, body.rot, body.sx, body.sy);
    this.show('tailCurl', p.body === 'curl', { x: 10, y: 6 }, 0, 1, 1 + (p.bodySY - 1) * 0.6);
    this.show('mane', p.body !== 'curl', body.at(spec.mane[0], spec.mane[1]), body.rot * 0.5 + p.headRot * 0.35, p.body === 'puff' ? 1.12 : 1, p.body === 'puff' ? 1.08 : 1 + (p.bodySY - 1) * 1.5);

    this.legs(body, spec.feet);
    this.head(body.at(spec.neck[0], spec.neck[1]));
    this.tail(body.at(spec.tail[0], spec.tail[1]));
  }

  private legs(body: Joint, feet: (typeof BODIES)[MatildaPose['body']]['feet']) {
    const p = this.pose;
    const leg = (id: 'NF' | 'FF' | 'NB' | 'FB', hip: readonly [number, number], fx: number, fy: number, front: boolean) => {
      const on = p.body === 'stand' || p.body === 'puff' || (p.body === 'sit' && front);
      if (id === 'NF') this.hide('batNF1', 'batNF2', 'batRim1', 'batRim2');
      if (!on) return this.hide(`leg${id}1`, `leg${id}2`);
      const [a, b] = LEG[front ? 'front' : 'back'];
      const lifted = id === 'NF' && p.body === 'stand' && fy < -34 && p.lift === 0;
      // A lifted paw comes from the front of the chest, so it shows clear of the mane.
      const from = body.at(hip[0] + (lifted ? BAT_REACH * Math.min(1, (-fy - 34) / 30) : 0), hip[1]);
      const rest = BODIES[p.body].base[0] + hip[0];
      const s = solveLimb(from, { x: rest + fx, y: fy }, a, b, front ? 1 : -1);
      const part = lifted ? 'batNF' : `leg${id}`;
      if (lifted) this.hide('legNF1', 'legNF2');
      if (lifted) { this.put('batRim1', from, s.upper); this.put('batRim2', s.joint, s.lower); }
      this.put(`${part}1`, from, s.upper);
      this.put(`${part}2`, s.joint, s.lower);
    };
    leg('NF', feet.nf, p.nfX, p.nfY, true);
    leg('FF', feet.ff, p.ffX, p.ffY, true);
    leg('NB', feet.nb, p.nbX, p.nbY, false);
    leg('FB', feet.fb, p.fbX, p.fbY, false);
    for (const n of ['legFF1', 'legFF2', 'legFB1', 'legFB2']) this.image(n).setTint(0xb9b2c4);
  }

  private head(neck: Point) {
    const p = this.pose;
    const h = new Joint(neck.x + p.headX, neck.y + p.headY, p.headRot);
    const on = (x: number, y: number) => h.at(x, y - 45); // from the middle of the face
    this.put('earL', on(-50, -34), h.rot - 14 * DEG + p.earL);
    this.put('earR', on(52, -34), h.rot + 14 * DEG + p.earR);
    this.put('head', h, h.rot);
    Object.assign(this.crown, on(0, -66));
    this.hat?.setPosition(this.crown.x, this.crown.y).setRotation(h.rot);
    this.put('whiskers', on(8, 28), h.rot + p.headY * 0.004);
    this.put('nose', on(9, 21), h.rot);
    const mouth = on(9, 32);
    this.show('mouthSmile', p.mouth === 'smile', mouth, h.rot);
    this.show('mouthOpen', p.mouth === 'open', mouth, h.rot);
    this.show('mouthWorried', p.mouth === 'worried', mouth, h.rot);

    let lx = p.lookX, ly = p.lookY;
    if (this.watch) {
      const dx = (this.watch.x - this.root.x) * this.facing - h.x, dy = this.watch.y - this.root.y - h.y + 45;
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120);
      lx = (dx / d) * 7 * k; ly = (dy / d) * 7 * k;
    }
    for (const [side, x] of [['L', -27], ['R', 41]] as const) {
      const open = p.eyes === 'open';
      const lid = Math.max(0.06, p.lid);
      this.show(`eye${side}`, open, on(x, -8), h.rot, Math.min(1.1, 0.85 + p.lid * 0.15), lid);
      this.show(`pupil${side}`, open, on(x + lx, -8 + ly * lid), h.rot, Math.min(1.9, p.pupil), lid * Math.min(1.18, 0.86 + p.pupil * 0.16));
      this.show(`shine${side}`, open && lid > 0.35, on(x + lx * 0.5, -10 + ly * 0.5), h.rot, 1, lid);
      this.show(`closed${side}`, p.eyes === 'closed', on(x, -2), h.rot);
      this.show(`happy${side}`, p.eyes === 'happy', on(x, -4), h.rot);
    }
  }

  private tail(root: Point) {
    const p = this.pose;
    for (const [kind, tail] of Object.entries(this.tails)) {
      const visible = p.body !== 'curl' && (kind === 'puff') === (p.body === 'puff');
      tail.fill.setVisible(visible);
      tail.halo.setVisible(visible);
      if (!visible) continue;
      const { width, res } = artInfo('matilda/tail');
      const seg = ((width + PAD * 2) / width) * TAIL_LENGTH / (TAIL_POINTS - 1);
      let x = root.x, y = root.y;
      const pts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i < TAIL_POINTS; i++) {
        const s = i / (TAIL_POINTS - 1);
        pts.push(new Phaser.Math.Vector2(x * res, y * res));
        const a = p.tailAng + p.tailCurl * s ** 1.25 + Math.sin(this.tailPhase - s * 3.2) * p.tailWave * (0.25 + s);
        x += Math.cos(a) * seg; y += Math.sin(a) * seg;
      }
      tail.fill.setPoints(pts);
      tail.halo.setPoints(pts);
    }
  }
}

function matildaBody(name: MatildaAnimationName): MatildaPose['body'] {
  const p = restPose();
  matildaAnimations[name].sample(0, p);
  return p.body;
}
