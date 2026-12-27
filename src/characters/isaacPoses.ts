import { DEG } from './puppet';
import { footStep, personRest, pulse, type PersonAnimation, type PersonPose } from './personPoses';

/** Isaac's natural stance: one hand in his pocket. */
export const isaacRest = (): PersonPose => ({ ...personRest(), handN: 'pocket', armN1: 16 * DEG, armN2: -44 * DEG });

const CYCLE = 1.05, STRIDE = 136;
export const ISAAC_WALK_SPEED = STRIDE / (CYCLE * 0.6);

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
  bend: {
    // cupboards and switches that are low down
    duration: 2.6, loop: true,
    sample(t, p) {
      const d = pulse(t, 0, 0.5, 2.1, 2.5), tug = pulse(t, 0.6, 0.75, 0.8, 1) * d;
      p.hipY = d * 96; p.hipX = d * -44; p.torso = d * 42 * DEG; p.headRot = d * -26 * DEG;
      p.footNX = d * -30; p.footNR = d * 22 * DEG; p.footNY = d * -8; p.footFX = d * 26;
      p.handF = d > 0.4 ? 'open' : 'relaxed'; p.armF1 = (-5 - d * 45 + tug * 16) * DEG; p.armF2 = (-13 - d * 40 + tug * 10) * DEG;
      p.handN = d > 0.4 ? 'relaxed' : 'pocket'; p.armN1 = (16 - d * 34) * DEG; p.armN2 = (-44 + d * 6) * DEG;
      p.lookX = 5; p.lookY = d * 5; p.brow = d * -3;
    },
  },
  carry: {
    // something held in front of him in both hands
    duration: 2, loop: true,
    sample(t, p) {
      const b = Math.sin((t / 2) * Math.PI * 2);
      p.handF = p.handN = 'open'; p.armF1 = (-24 + b) * DEG; p.armF2 = (-92 + b * 2) * DEG; p.armN1 = (-14 + b) * DEG; p.armN2 = (-94 + b * 2) * DEG;
      p.torso = -3 * DEG; p.headRot = 9 * DEG; p.lookX = 5; p.lookY = 5; p.brow = -5; p.footNX = -8; p.footFX = 12;
    },
  },
  cheer: {
    // cool, but pleased
    duration: 1.5, loop: true,
    sample(t, p) {
      const pump = pulse(t, 0.05, 0.25, 0.3, 0.5) + pulse(t, 0.55, 0.75, 0.8, 1), up = pulse(t, 0, 0.2, 1.2, 1.45);
      p.mouth = 'grin'; p.eyes = up > 0.6 ? 'happy' : 'open'; p.brow = -5; p.headRot = (3 + pump * 5) * DEG; p.torso = pump * -3 * DEG;
      p.armF1 = (-5 - up * 62 - pump * 26) * DEG; p.armF2 = (-13 - up * 128 - pump * 24) * DEG; p.hipY = pump * -5; p.footNX = -6; p.footFX = 10;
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
      const c = t / CYCLE, n = footStep(c, STRIDE, 26), f = footStep(c + 0.5, STRIDE, 26), s = Math.cos(c * Math.PI * 2);
      p.footNX = n.x + 24; p.footNY = n.y; p.footNR = n.r; p.footFX = f.x - 24; p.footFY = f.y; p.footFR = f.r;
      p.hipY = 9 + Math.cos(c * Math.PI * 4 + 0.4) * 4; p.torso = 3 * DEG; p.headRot = Math.sin(c * Math.PI * 4) * 1.4 * DEG; p.headY = Math.sin(c * Math.PI * 4) * 1.5;
      p.armF1 = (-4 - s * 22) * DEG; p.armF2 = (-20 - s * 26) * DEG; p.lookX = 5;
    },
  },
} satisfies Record<string, PersonAnimation>;

export type IsaacAnimationName = keyof typeof isaacAnimations;
