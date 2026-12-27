import { DEG } from './puppet';

/** Everything that can move on Matilda. Distances are art units, angles are radians, y is negative upwards. */
export interface MatildaPose {
  body: 'stand' | 'sit' | 'puff' | 'curl';
  mouth: 'smile' | 'open' | 'worried';
  eyes: 'open' | 'closed' | 'happy';
  lift: number; shiftX: number;
  bodyX: number; bodyY: number; bodyRot: number; bodySX: number; bodySY: number;
  headX: number; headY: number; headRot: number;
  earL: number; earR: number;
  lid: number; pupil: number; lookX: number; lookY: number;
  // feet: near front, far front, near back, far back. Offsets from the resting spot.
  nfX: number; nfY: number; ffX: number; ffY: number; nbX: number; nbY: number; fbX: number; fbY: number;
  tailAng: number; tailCurl: number; tailWave: number; tailSpeed: number;
}

export const restPose = (): MatildaPose => ({
  body: 'stand', mouth: 'smile', eyes: 'open',
  lift: 0, shiftX: 0,
  bodyX: 0, bodyY: 0, bodyRot: 0, bodySX: 1, bodySY: 1,
  headX: 0, headY: 0, headRot: 0, earL: 0, earR: 0,
  lid: 1, pupil: 1, lookX: 0, lookY: 0,
  nfX: 0, nfY: 0, ffX: 0, ffY: 0, nbX: 0, nbY: 0, fbX: 0, fbY: 0,
  tailAng: -168 * DEG, tailCurl: 122 * DEG, tailWave: 0.34, tailSpeed: 2.2,
});

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => { const t = clamp01(n); return t * t * (3 - 2 * t); };
/** 0 before a, 1 after b, smooth between. */
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
/** Rises from a to b, holds, falls from c to d. */
const pulse = (t: number, a: number, b: number, c: number, d: number) => ramp(t, a, b) * (1 - ramp(t, c, d));

export interface MatildaAnimation {
  /** Seconds. Looping animations repeat for ever. */
  duration: number;
  loop: boolean;
  /** Fill in the pose for time t. The pose arrives reset to the resting pose. */
  sample(t: number, p: MatildaPose): void;
}

/** One foot of the walk. Returns x along the ground and y lift. */
function step(phase: number, stride: number, height: number) {
  const f = phase - Math.floor(phase);
  const ground = 0.6;
  if (f < ground) return { x: stride * (0.5 - f / ground), y: 0 };
  const k = (f - ground) / (1 - ground);
  return { x: stride * (-0.5 + ease(k)), y: -Math.sin(k * Math.PI) * height };
}

export const WALK_CYCLE = 0.66;
export const WALK_STRIDE = 66;
/** Art units per second that keep her paws from sliding. */
export const WALK_SPEED = WALK_STRIDE / (WALK_CYCLE * 0.6);
const RUN_CYCLE = 0.42;
export const RUN_SPEED = 104 / (RUN_CYCLE * 0.6) * 1.25;
export const HOP = { crouch: 0.26, air: 0.5, land: 0.34, height: 170 };

export const matildaAnimations = {
  idle: {
    duration: 7, loop: true,
    sample(t, p) {
      const breath = Math.sin((t / 7) * Math.PI * 6);
      p.bodySY = 1 + breath * 0.014;
      p.headY = breath * -1.8;
      const look = pulse(t, 1.6, 1.9, 3.2, 3.6), tilt = pulse(t, 4.6, 4.9, 6, 6.4);
      p.lookX = look * 5 - tilt * 3; p.lookY = look * -4;
      p.headRot = look * -4 * DEG + tilt * 10 * DEG;
      p.earL = pulse(t, 4.2, 4.28, 4.32, 4.44) * -16 * DEG;
      p.earR = pulse(t, 1.4, 1.5, 1.55, 1.7) * 14 * DEG;
    },
  },
  sit: {
    duration: 6, loop: true,
    sample(t, p) {
      const breath = Math.sin((t / 6) * Math.PI * 4);
      p.body = 'sit';
      p.bodySY = 1 + breath * 0.012;
      p.headY = breath * -1.6;
      const happy = pulse(t, 2.4, 2.6, 4.2, 4.4);
      p.eyes = happy > 0.5 ? 'happy' : 'open';
      p.headRot = happy * -7 * DEG;
      p.tailAng = -176 * DEG; p.tailCurl = 105 * DEG; p.tailWave = 0.3; p.tailSpeed = 1.7;
    },
  },
  walk: {
    duration: WALK_CYCLE, loop: true,
    sample(t, p) {
      const c = t / WALK_CYCLE;
      const nb = step(c, WALK_STRIDE, 24), nf = step(c + 0.75, WALK_STRIDE, 28), fb = step(c + 0.5, WALK_STRIDE, 24), ff = step(c + 0.25, WALK_STRIDE, 28);
      p.nbX = nb.x; p.nbY = nb.y; p.nfX = nf.x; p.nfY = nf.y; p.fbX = fb.x; p.fbY = fb.y; p.ffX = ff.x; p.ffY = ff.y;
      const s = Math.sin(c * Math.PI * 4);
      p.bodyY = 6 + s * 2.6; p.bodyRot = Math.cos(c * Math.PI * 2) * 1.3 * DEG;
      p.headY = s * -2.4; p.headX = 5; p.headRot = Math.sin(c * Math.PI * 4 + 1) * 1.6 * DEG;
      p.lookX = 5;
      p.tailAng = -146 * DEG; p.tailCurl = 82 * DEG; p.tailWave = 0.24; p.tailSpeed = 5;
    },
  },
  hop: {
    duration: HOP.crouch + HOP.air + HOP.land, loop: false,
    sample(t, p) {
      const a = HOP.crouch, b = a + HOP.air, end = b + HOP.land;
      const crouch = pulse(t, 0, a * 0.7, a * 0.85, a + 0.05), squash = pulse(t, b - 0.02, b + 0.07, b + 0.1, end);
      const k = clamp01((t - a) / HOP.air), air = t > a && t < b ? Math.sin(k * Math.PI) : 0;
      p.lift = -4 * HOP.height * k * (1 - k);
      p.bodyY = crouch * 30 + squash * 26;
      p.bodySY = 1 - crouch * 0.12 - squash * 0.12 + air * 0.03; p.bodySX = 1 + crouch * 0.05 + squash * 0.06 + air * 0.05;
      p.bodyRot = (k > 0 && k < 1 ? (k - 0.5) * 34 * DEG * Math.min(1, air * 3) : 0) + crouch * 4 * DEG;
      p.headY = crouch * 8 + squash * 12 - air * 6; p.headRot = -p.bodyRot * 0.55;
      const up = air * (1 - k), down = air * k;
      p.nfX = up * 46 + down * 54; p.ffX = up * 34 + down * 42; p.nfY = p.ffY = -air * 30;
      p.nbX = -up * 62 + down * 34; p.fbX = -up * 50 + down * 44; p.nbY = p.fbY = -air * 20;
      p.pupil = 1 + (crouch + air) * 0.35; p.lookX = 5; p.lookY = crouch * -7 - up * 5 + down * 6;
      p.earL = air * -14 * DEG; p.earR = air * -10 * DEG;
      p.tailAng = -158 * DEG - up * 40 * DEG + down * 34 * DEG; p.tailCurl = (95 - air * 50) * DEG; p.tailWave = 0.12;
      if (squash > 0.5 && t > b) p.eyes = 'happy';
    },
  },
  bat: {
    duration: 2.6, loop: true,
    sample(t, p) {
      // a low wiggle, then three quick swipes
      const wiggle = pulse(t, 0, 0.25, 0.75, 0.95), w = Math.sin(t * 26) * wiggle;
      p.bodyRot = wiggle * 5 * DEG; p.bodyY = wiggle * 10; p.shiftX = w * 3;
      p.nbX = w * 4; p.fbX = -w * 4;
      const up = pulse(t, 0.8, 1, 2.1, 2.35);
      const swipe = up * Math.max(0, Math.sin((t - 1) * Math.PI * 2 / 0.38)) * (t < 2.14 ? 1 : 0);
      p.nfX = up * 126 + swipe * 24; p.nfY = -up * 156 + swipe * 100;
      p.bodyRot -= up * 5 * DEG; p.bodyX = -up * 8;
      p.headX = up * -4 + wiggle * 6; p.headY = wiggle * 16 + up * 2; p.headRot = up * 5 * DEG + swipe * 4 * DEG;
      p.lookX = 7; p.lookY = 7; p.pupil = 1.2 + wiggle * 0.35 + up * 0.2;
      p.earL = p.earR = wiggle * 6 * DEG;
      p.tailAng = -170 * DEG; p.tailCurl = (70 + up * 30) * DEG; p.tailWave = 0.45; p.tailSpeed = 7;
      if (t > 2.2) p.eyes = 'happy';
    },
  },
  puff: {
    duration: 2.8, loop: true,
    sample(t, p) {
      const hop = clamp01(t / 0.34), out = ramp(t, 2.45, 2.75);
      p.body = 'puff';
      p.mouth = 'worried';
      p.lift = -4 * 54 * hop * (1 - hop);
      const pop = 1 + pulse(t, 0, 0.12, 0.2, 0.4) * 0.14;
      const shake = Math.sin(t * 52) * (1 - out) * (t > 0.3 ? 1 : 0);
      p.shiftX = shake * 1.6 - ramp(t, 0.9, 1.5) * 26 + out * 26;
      p.bodySX = pop; p.bodySY = pop;
      p.nfX = -10; p.ffX = -4; p.nbX = 12; p.fbX = 6;
      const s = pulse(t, 0.9, 1, 1.4, 1.5) * Math.abs(Math.sin(t * 14)) * -10;
      p.nfY = s; p.fbY = s; p.nbY = -10 * pulse(t, 0.9, 1, 1.4, 1.5) - s; p.ffY = p.nbY;
      p.headX = -12; p.headY = 10; p.headRot = 5 * DEG;
      p.earL = -34 * DEG; p.earR = 34 * DEG;
      p.lid = 1.16; p.pupil = 1.75; p.lookX = 2;
      p.tailAng = -128 * DEG; p.tailCurl = 34 * DEG; p.tailWave = 0.05; p.tailSpeed = 30;
    },
  },
  sleep: {
    duration: 7.2, loop: true,
    sample(t, p) {
      const breath = Math.sin((t / 3.6) * Math.PI * 2);
      p.body = 'curl'; p.eyes = 'closed';
      p.bodySY = 1 + breath * 0.028; p.bodySX = 1 - breath * 0.006;
      p.headY = breath * -2.4; p.headRot = 12 * DEG + breath * 0.8 * DEG;
      p.earL = pulse(t, 5, 5.08, 5.12, 5.26) * -18 * DEG - 6 * DEG; p.earR = 8 * DEG;
    },
  },
  run: {
    duration: RUN_CYCLE, loop: true,
    sample(t, p) {
      const c = t / RUN_CYCLE, w = Math.sin(c * Math.PI * 2);
      const back = (o: number) => step(c + o, 104, 34), front = (o: number) => step(c + 0.5 + o, 108, 38);
      const nb = back(0), fb = back(0.1), nf = front(0), ff = front(0.1);
      p.nbX = nb.x; p.nbY = nb.y; p.fbX = fb.x; p.fbY = fb.y; p.nfX = nf.x; p.nfY = Math.max(-33, nf.y); p.ffX = ff.x; p.ffY = ff.y;
      p.bodyY = 14 - Math.abs(w) * 12; p.bodyRot = w * 7 * DEG; p.bodySX = 1.03 + w * 0.03;
      p.headX = 10; p.headY = 8 - w * 5; p.headRot = -w * 4 * DEG; p.lookX = 6; p.pupil = 1.2;
      p.earL = -12 * DEG; p.earR = -8 * DEG;
      p.tailAng = -172 * DEG; p.tailCurl = 40 * DEG; p.tailWave = 0.3; p.tailSpeed = 11;
    },
  },
  swat: {
    duration: 0.66, loop: false,
    sample(t, p) {
      const up = pulse(t, 0, 0.14, 0.46, 0.64), hit = pulse(t, 0.18, 0.28, 0.3, 0.44);
      p.nfX = up * 126 + hit * 26; p.nfY = up * -176 + hit * 84;
      p.bodyRot = up * -6 * DEG; p.headRot = up * 3 * DEG; p.headX = up * 4;
      p.lookX = 7; p.lookY = -1; p.pupil = 1 + up * 0.5; p.tailWave = 0.45; p.tailSpeed = 9;
    },
  },
  climb: {
    // Played with her whole body turned to face up the curtain, so the head is turned back level.
    duration: 0.5, loop: true,
    sample(t, p) {
      const c = t / 0.5;
      const a = step(c, 60, 16), b = step(c + 0.5, 60, 16);
      p.nfX = 26 + a.x; p.nfY = Math.max(-33, a.y); p.ffX = b.x; p.ffY = b.y; p.nbX = b.x; p.nbY = b.y; p.fbX = a.x; p.fbY = a.y;
      p.bodyY = 16; p.headRot = 66 * DEG; p.headX = 16; p.headY = 26; p.pupil = 1.4; p.lookY = -5;
      p.tailAng = 176 * DEG; p.tailCurl = 30 * DEG; p.tailSpeed = 8;
    },
  },
  cheer: {
    duration: 1.3, loop: false,
    sample(t, p) {
      const k = (t / 0.42) % 1, on = t < 1.26 ? 1 : 0;
      p.lift = -4 * 58 * k * (1 - k) * on;
      p.bodySY = 1 + Math.sin(k * Math.PI) * 0.05 * on; p.eyes = 'happy'; p.mouth = 'open';
      p.headRot = Math.sin(t * 10) * 6 * DEG;
      p.nfY = p.ffY = p.lift * 0.2; p.nbY = p.fbY = p.lift * 0.12;
      p.tailAng = -118 * DEG; p.tailCurl = 40 * DEG; p.tailWave = 0.5; p.tailSpeed = 14;
    },
  },
  shake: {
    duration: 0.9, loop: false,
    sample(t, p) {
      const on = pulse(t, 0, 0.1, 0.65, 0.88), w = Math.sin(t * 46) * on;
      p.eyes = on > 0.4 ? 'closed' : 'open'; p.headRot = w * 11 * DEG; p.shiftX = w * 4; p.bodyRot = w * 1.6 * DEG;
      p.earL = w * 24 * DEG; p.earR = w * 24 * DEG; p.mouth = 'worried'; p.tailSpeed = 22; p.tailWave = 0.4;
    },
  },
  chatter: {
    duration: 1.2, loop: true,
    sample(t, p) {
      p.body = 'sit'; p.mouth = Math.sin(t * 38) > 0 && t % 0.6 < 0.4 ? 'open' : 'smile';
      p.pupil = 1.5; p.headX = 6; p.headY = Math.sin(t * 38) * 1.2;
      p.tailAng = -176 * DEG; p.tailCurl = 105 * DEG; p.tailWave = 0.5; p.tailSpeed = 10;
    },
  },
  stare: {
    // Butter wouldn't melt: sits very still and looks straight at you.
    duration: 3, loop: true,
    sample(t, p) {
      p.body = 'sit'; p.headRot = -8 * DEG * pulse(t, 0.3, 0.6, 2.4, 2.8); p.lookY = pulse(t, 0.8, 0.9, 1.5, 1.7) * -7;
      p.pupil = 1.35; p.tailAng = -176 * DEG; p.tailCurl = 105 * DEG; p.tailWave = 0.15; p.tailSpeed = 2;
    },
  },
} satisfies Record<string, MatildaAnimation>;

export type MatildaAnimationName = keyof typeof matildaAnimations;
