import { DEG } from './puppet';
import { footStep, personRest, pulse, type PersonAnimation, type PersonPose } from './personPoses';

export const annabelleRest = (): PersonPose => ({ ...personRest(), armN1: 14 * DEG, armN2: 6 * DEG, armF1: -14 * DEG, armF2: -20 * DEG });

const CYCLE = 0.72, STRIDE = 92;
export const ANNABELLE_WALK_SPEED = STRIDE / (CYCLE * 0.6);

/** Annabelle is never quite still: everything has a bounce in it. */
export const annabelleAnimations = {
  idle: {
    duration: 6, loop: true,
    sample(t, p) {
      const sway = Math.sin((t / 6) * Math.PI * 4), breath = Math.sin((t / 6) * Math.PI * 8);
      p.hipX = sway * 5; p.torso = sway * -2 * DEG; p.headRot = sway * 4 * DEG; p.headY = breath * -1.2;
      p.skirt = Math.sin((t / 6) * Math.PI * 4 - 0.8) * 4 * DEG;
      p.armN1 = (16 + sway * 4) * DEG; p.armF1 = (-16 + sway * 4) * DEG;
      const heels = pulse(t, 3.6, 3.8, 4.1, 4.3);
      p.hipY = heels * -9; p.footNR = p.footFR = heels * 12 * DEG; p.footNY = p.footFY = heels * -7;
      if (heels > 0.5) { p.eyes = 'happy'; p.mouth = 'grin'; }
    },
  },
  walk: {
    // more of a skip
    duration: CYCLE, loop: true,
    sample(t, p) {
      const c = t / CYCLE, n = footStep(c, STRIDE, 26), f = footStep(c + 0.5, STRIDE, 26), s = Math.cos(c * Math.PI * 2);
      p.footNX = n.x + 12; p.footNY = n.y; p.footNR = n.r; p.footFX = f.x - 12; p.footFY = f.y; p.footFR = f.r;
      p.lift = -Math.abs(Math.sin(c * Math.PI * 2)) * 9; p.hipY = 5; p.torso = 3 * DEG;
      p.headRot = Math.sin(c * Math.PI * 2) * 3 * DEG; p.headY = Math.sin(c * Math.PI * 4) * 1.6; p.skirt = Math.sin(c * Math.PI * 4) * 4 * DEG; p.flare = 1.03;
      p.armN1 = (6 + s * 32) * DEG; p.armN2 = (-14 + s * 34) * DEG; p.armF1 = (-6 - s * 32) * DEG; p.armF2 = (-24 - s * 34) * DEG;
      p.lookX = 4; p.mouth = 'grin';
    },
  },
  wave: {
    duration: 2, loop: true,
    sample(t, p) {
      const w = Math.sin(t * Math.PI * 4);
      p.mouth = 'grin'; p.brow = -4; p.eyes = t > 1.3 && t < 1.85 ? 'happy' : 'open';
      p.armF1 = -100 * DEG; p.armF2 = (-138 + w * 18) * DEG; p.handF = 'open'; p.wristF = w * 10 * DEG;
      p.headRot = (6 + w * 2) * DEG; p.torso = w * 1.5 * DEG; p.skirt = -w * 3 * DEG; p.hipY = -Math.abs(w) * 3 + 2;
    },
  },
  cheer: {
    // toy found!
    duration: 1.5, loop: true,
    sample(t, p) {
      const k = (t / 0.5) % 1, air = 4 * k * (1 - k);
      p.lift = -air * 62; p.mouth = 'grin'; p.eyes = 'happy'; p.brow = -5;
      p.hipY = (1 - air) * 12; p.footNY = p.footFY = air * -12; p.footNX = -air * 14; p.footNR = air * 22 * DEG; p.footFR = air * 12 * DEG;
      p.handN = p.handF = 'open';
      p.armN1 = (116 + Math.sin(t * 20) * 8) * DEG; p.armN2 = (150 + Math.sin(t * 20) * 10) * DEG;
      p.armF1 = (-116 + Math.sin(t * 20) * 8) * DEG; p.armF2 = (-148 + Math.sin(t * 20) * 10) * DEG;
      p.flare = 1 + air * 0.1; p.headY = -air * 3; p.headRot = Math.sin(t * 12.6) * 4 * DEG;
    },
  },
  feather: {
    // dangling a feather for Matilda to chase
    duration: 2.4, loop: true,
    sample(t, p) {
      const w = Math.sin((t / 2.4) * Math.PI * 4);
      p.prop = 'feather'; p.armF1 = (-74 + w * 10) * DEG; p.armF2 = (-96 + w * 16) * DEG; p.wristF = -14 * DEG;
      p.torso = (5 + w * 2) * DEG; p.headRot = (5 + w * 3) * DEG; p.lookX = 5; p.lookY = 5; p.brow = -3; p.skirt = -w * 3 * DEG;
      p.mouth = 'grin'; p.eyes = t > 1.7 && t < 2.2 ? 'happy' : 'open'; p.armN1 = 22 * DEG; p.armN2 = -30 * DEG;
    },
  },
  bubbles: {
    // breathe in, then a long blow
    duration: 3, loop: true,
    sample(t, p) {
      const inhale = pulse(t, 0.1, 0.6, 0.7, 0.9), blow = pulse(t, 0.8, 1, 2.1, 2.4), smile = t > 2.4;
      p.prop = 'bubbles'; p.armF1 = (-34 + blow * 2) * DEG; p.armF2 = -146 * DEG; p.wristF = -14 * DEG;
      p.torso = (inhale * -4 + blow * 6) * DEG; p.headY = inhale * -4; p.headRot = (inhale * -5 + blow * 6) * DEG;
      p.mouth = smile ? 'grin' : blow > 0.3 ? 'hmm' : 'smile'; p.lookX = 6; p.lookY = -2 + blow * 3; p.brow = inhale * -5;
      p.eyes = smile && t < 2.85 ? 'happy' : 'open'; p.skirt = blow * -2 * DEG;
    },
  },
  crouch: {
    // helper: down low, reaching somewhere small
    duration: 3.2, loop: true,
    sample(t, p) {
      const d = pulse(t, 0, 0.45, 2.7, 3.1), feel = Math.sin(t * 7) * d;
      p.hipY = d * 84; p.hipX = d * -26; p.torso = d * 44 * DEG; p.headRot = d * -30 * DEG; p.skirt = d * -20 * DEG; p.flare = 1 + d * 0.06;
      p.footNX = d * -22; p.footNR = d * 26 * DEG; p.footNY = d * -8; p.footFX = d * 20;
      p.handF = d > 0.5 ? 'open' : 'relaxed'; p.armF1 = (-14 - d * (50 + feel * 6)) * DEG; p.armF2 = (-20 - d * (46 + feel * 10)) * DEG; p.wristF = feel * 8 * DEG;
      p.armN1 = (14 + d * 12) * DEG; p.armN2 = (6 - d * 44) * DEG;
      p.lookX = 2 + d * 4; p.lookY = d * 5; p.brow = d * -3; p.mouth = d > 0.5 && t < 2 ? 'hmm' : 'grin';
    },
  },
  offer: {
    // a hand held out: for stroking, feeding and rolling things
    duration: 1.4, loop: true,
    sample(t, p) {
      const d = pulse(t, -0.2, 0, 9, 10), w = Math.sin((t / 1.4) * Math.PI * 4);
      p.hipY = d * 26; p.footNX = -14; p.footFX = 14; p.torso = d * 16 * DEG; p.headRot = d * -4 * DEG; p.skirt = d * -8 * DEG;
      p.handF = 'open'; p.armF1 = (-56 + w * 7) * DEG; p.armF2 = (-66 + w * 9) * DEG; p.wristF = (10 + w * 12) * DEG;
      p.armN1 = 20 * DEG; p.armN2 = -24 * DEG; p.lookX = 5; p.lookY = 4; p.mouth = 'grin'; p.eyes = t > 0.95 && t < 1.35 ? 'happy' : 'open';
    },
  },
  giggle: {
    duration: 1.8, loop: true,
    sample(t, p) {
      const on = pulse(t, 0, 0.2, 1.4, 1.7), j = Math.sin(t * 30) * on;
      p.eyes = on > 0.4 ? 'happy' : 'open'; p.mouth = 'grin'; p.headRot = (on * 7 + j * 1.5) * DEG; p.headY = j * 2; p.torso = (on * 4 + j) * DEG; p.skirt = j * 2 * DEG;
      p.armN1 = (14 + on * 10) * DEG; p.armN2 = (6 - on * 100) * DEG; p.armF1 = (-14 + on * 2) * DEG; p.armF2 = (-20 + on * 96) * DEG; p.hipY = on * 4;
    },
  },
} satisfies Record<string, PersonAnimation>;

export type AnnabelleAnimationName = keyof typeof annabelleAnimations;
