import { DEG } from './puppet';

export type Hand = 'relaxed' | 'open' | 'point' | 'pocket';

/** Limb angles are absolute: 0 hangs straight down, negative swings towards the way he faces. */
export interface IsaacPose {
  mouth: 'smile' | 'grin' | 'hmm';
  eyes: 'open' | 'closed' | 'happy';
  handN: Hand; handF: Hand;
  hipX: number; hipY: number; hipRot: number;
  torso: number; headRot: number; headY: number;
  brow: number; lookX: number; lookY: number; lid: number;
  armN1: number; armN2: number; armF1: number; armF2: number;
  wristN: number; wristF: number;
  footNX: number; footNY: number; footNR: number; footFX: number; footFY: number; footFR: number;
}

export const isaacRest = (): IsaacPose => ({
  mouth: 'smile', eyes: 'open', handN: 'pocket', handF: 'relaxed',
  hipX: 0, hipY: 0, hipRot: 0, torso: 0, headRot: 0, headY: 0,
  brow: 0, lookX: 2, lookY: 0, lid: 1,
  armN1: 16 * DEG, armN2: -44 * DEG, armF1: -5 * DEG, armF2: -13 * DEG, wristN: 0, wristF: 0,
  footNX: 0, footNY: 0, footNR: 0, footFX: 0, footFY: 0, footFR: 0,
});

export interface IsaacAnimation { duration: number; loop: boolean; sample(t: number, p: IsaacPose): void }

const ease = (n: number) => { const t = Math.min(1, Math.max(0, n)); return t * t * (3 - 2 * t); };
const pulse = (t: number, a: number, b: number, c: number, d: number) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));

const CYCLE = 1.05, STRIDE = 136;
export const ISAAC_WALK_SPEED = STRIDE / (CYCLE * 0.6);

function step(phase: number) {
  const f = phase - Math.floor(phase), g = 0.6;
  if (f < g) return { x: STRIDE * (0.5 - f / g), y: 0, r: f > 0.48 ? ((f - 0.48) / 0.12) * 14 * DEG : f < 0.08 ? (f / 0.08 - 1) * 12 * DEG : 0 };
  const k = (f - g) / (1 - g);
  return { x: STRIDE * (-0.5 + ease(k)), y: -Math.sin(k * Math.PI) * 26, r: (14 + 22 * Math.sin(k * Math.PI) - 26 * k) * DEG };
}

export const isaacAnimations = {
  idle: {
    duration: 8, loop: true,
    sample(t, p) {
      const breath = Math.sin((t / 8) * Math.PI * 4), lean = Math.sin((t / 8) * Math.PI * 2);
      p.hipX = lean * 5 - 5; p.torso = (-1.5 - lean * 1.2) * DEG; p.headRot = (3 + lean * 2) * DEG; p.headY = breath * -1.6;
      const look = pulse(t, 2.5, 2.9, 4.6, 5);
      p.lookX = 2 + look * 3; p.lookY = look * 4; p.brow = look * -3;
      p.armF1 = (-5 + breath) * DEG; p.armF2 = (-13 + breath * 1.5) * DEG;
      p.footNX = -6; p.footFX = 10;
    },
  },
  wave: {
    duration: 2.4, loop: true,
    sample(t, p) {
      const w = Math.sin((t / 0.6) * Math.PI * 2);
      p.mouth = 'grin'; p.eyes = t > 1.6 && t < 2.2 ? 'happy' : 'open'; p.brow = -5;
      p.armF1 = -128 * DEG; p.armF2 = (-186 + w * 15) * DEG; p.handF = 'open'; p.wristF = w * 9 * DEG;
      p.torso = -2 * DEG; p.headRot = (5 + w) * DEG; p.hipX = -4;
    },
  },
  point: {
    duration: 2.6, loop: true,
    sample(t, p) {
      const jab = pulse(t, 0.5, 0.65, 0.7, 0.9) + pulse(t, 1, 1.15, 1.2, 1.4);
      p.handF = 'point'; p.armF1 = (-66 - jab * 9) * DEG; p.armF2 = (-80 - jab * 5) * DEG;
      p.torso = (3 + jab * 1.5) * DEG; p.headRot = 4 * DEG; p.lookX = 6; p.lookY = 4; p.brow = -6;
      p.eyes = t > 1.9 && t < 2.3 ? 'happy' : 'open';
    },
  },
  reach: {
    duration: 2.8, loop: true,
    sample(t, p) {
      const up = pulse(t, 0, 0.45, 2.2, 2.7), w = Math.sin(t * 9) * up;
      p.handF = 'open'; p.armF1 = (-5 - up * 160) * DEG; p.armF2 = (-13 - up * (160 + w * 2)) * DEG; p.wristF = w * 5 * DEG;
      p.hipY = up * -20; p.footNR = p.footFR = up * 16 * DEG; p.footNY = p.footFY = up * -13;
      p.torso = up * 4 * DEG; p.headRot = up * -9 * DEG; p.lookX = 3 + up * 2; p.lookY = up * -6; p.brow = up * -5;
      p.handN = 'relaxed'; p.armN1 = (12 + up * 10) * DEG; p.armN2 = (4 + up * 12) * DEG;
    },
  },
  shrug: {
    duration: 2.4, loop: true,
    sample(t, p) {
      const up = pulse(t, 0.1, 0.4, 1.5, 1.9);
      p.handN = 'open'; p.handF = 'open';
      p.armN1 = (12 + up * 14) * DEG; p.armN2 = (8 + up * 100) * DEG; p.wristN = up * 14 * DEG;
      p.armF1 = (-10 - up * 14) * DEG; p.armF2 = (-13 - up * 95) * DEG; p.wristF = -up * 14 * DEG;
      p.headY = up * 7; p.headRot = up * 9 * DEG; p.brow = up * -8; p.lookX = 4; p.mouth = 'smile';
    },
  },
  walk: {
    duration: CYCLE, loop: true,
    sample(t, p) {
      const c = t / CYCLE, n = step(c), f = step(c + 0.5), s = Math.cos(c * Math.PI * 2);
      p.footNX = n.x + 24; p.footNY = n.y; p.footNR = n.r; p.footFX = f.x - 24; p.footFY = f.y; p.footFR = f.r;
      p.hipY = 9 + Math.cos(c * Math.PI * 4 + 0.4) * 4; p.torso = 3 * DEG; p.headRot = Math.sin(c * Math.PI * 4) * 1.4 * DEG; p.headY = Math.sin(c * Math.PI * 4) * 1.5;
      p.armF1 = (-4 - s * 22) * DEG; p.armF2 = (-20 - s * 26) * DEG; p.lookX = 5;
    },
  },
} satisfies Record<string, IsaacAnimation>;

export type IsaacAnimationName = keyof typeof isaacAnimations;
