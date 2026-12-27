import type Phaser from 'phaser';
import type { PartSpec } from './puppet';
import { Person, type PersonRig } from './Person';
import { isaacAnimations, isaacRest, type IsaacAnimationName } from './isaacPoses';

const art = (name: string, x: number, y: number, halo = true): PartSpec => ({ art: `isaac/${name}`, pivot: [x, y], halo });

const RIG: PersonRig = {
  parts: {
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
  },
  hipY: -326, thigh: 137, shin: 134.5, sole: 56, hips: [-34, 38],
  shoulderN: [-60, -190], shoulderF: [62, -190], upperArm: 88, forearm: 98,
  collar: [2, -204], neck: 34, head: 1.12, eyes: [-22, 32, -74], brow: -102, mouth: [8, -26], shadow: [260, 34],
};

export class Isaac extends Person<IsaacAnimationName> {
  constructor(scene: Phaser.Scene) {
    super(scene, RIG, isaacAnimations, isaacRest, 'idle');
    this.apply();
  }
}
