import { DEG } from './puppet';

export type Hand = 'relaxed' | 'open' | 'point' | 'pocket';
export type Prop = 'none' | 'feather' | 'bubbles';

/** How a person is standing. Limb angles are absolute: 0 hangs straight down, negative swings towards the way they face. */
export interface PersonPose {
  mouth: 'smile' | 'grin' | 'hmm';
  eyes: 'open' | 'closed' | 'happy';
  handN: Hand; handF: Hand;
  /** Held in the far hand. */
  prop: Prop;
  lift: number;
  hipX: number; hipY: number; hipRot: number;
  torso: number; headRot: number; headY: number;
  brow: number; lookX: number; lookY: number; lid: number;
  armN1: number; armN2: number; armF1: number; armF2: number;
  wristN: number; wristF: number;
  footNX: number; footNY: number; footNR: number; footFX: number; footFY: number; footFR: number;
  /** Swing and spread of a skirt, for those who wear one. */
  skirt: number; flare: number;
}

export const personRest = (): PersonPose => ({
  mouth: 'smile', eyes: 'open', handN: 'relaxed', handF: 'relaxed', prop: 'none', lift: 0,
  hipX: 0, hipY: 0, hipRot: 0, torso: 0, headRot: 0, headY: 0,
  brow: 0, lookX: 2, lookY: 0, lid: 1,
  armN1: 8 * DEG, armN2: -4 * DEG, armF1: -5 * DEG, armF2: -13 * DEG, wristN: 0, wristF: 0,
  footNX: 0, footNY: 0, footNR: 0, footFX: 0, footFY: 0, footFR: 0, skirt: 0, flare: 1,
});

export interface PersonAnimation { duration: number; loop: boolean; sample(t: number, p: PersonPose): void }

export const ease = (n: number) => { const t = Math.min(1, Math.max(0, n)); return t * t * (3 - 2 * t); };
/** Rises from a to b, holds, falls from c to d. */
export const pulse = (t: number, a: number, b: number, c: number, d: number) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));

/** One foot of a walk: position along the ground, height and tilt. The foot is down for 0.6 of the cycle. */
export function footStep(phase: number, stride: number, height: number) {
  const f = phase - Math.floor(phase), g = 0.6;
  if (f < g) return { x: stride * (0.5 - f / g), y: 0, r: f > 0.48 ? ((f - 0.48) / 0.12) * 14 * DEG : f < 0.08 ? (f / 0.08 - 1) * 12 * DEG : 0 };
  const k = (f - g) / (1 - g);
  return { x: stride * (-0.5 + ease(k)), y: -Math.sin(k * Math.PI) * height, r: (14 + 22 * Math.sin(k * Math.PI) - 26 * k) * DEG };
}
