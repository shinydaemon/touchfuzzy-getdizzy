import type { Matilda } from '../characters/Matilda';
import { ease, lerp, over, wobble, type Script } from '../core/script';
import type { Mover } from '../player/Mover';
import type { BasketToy } from './BasketToy';
import type { Effects } from './Effects';

/** The bit of lawn toys stay on. */
const LEFT = 250, RIGHT = 1010;

interface PlayTime { toy: BasketToy; m: Matilda; mover: Mover; fx: Effects }
/**
 * trick: what the toy does when it is tapped or batted. It always finishes.
 * cat: how Matilda plays with it. She can be called away at any moment.
 */
export interface ToyPlay { trick: (toy: BasketToy, to: number) => Script; cat: (p: PlayTime) => Script }

const far = (x: number) => (x > (LEFT + RIGHT) / 2 ? LEFT : RIGHT);

function* swat({ m, mover }: PlayTime) { m.play('swat'); mover.say('swat'); yield 0.24; }
/** Run up to a spot beside the toy, on whichever side she is. */
function* reach({ mover }: PlayTime, x: number, away = 165): Script {
  yield* mover.walkTo(x + (mover.x < x ? -away : away));
  mover.face(x);
}

const scurry: ToyPlay['trick'] = function* (toy, to) {
  const from = toy.x, time = Math.abs(to - from) / 640 + 0.2;
  toy.sound();
  toy.face(to < from ? 1 : -1); // the drawing faces left
  yield* over(time, (k) => toy.pose(lerp(from, to, k), -Math.abs(Math.sin(k * time * 26)) * 9, Math.sin(k * time * 30) * 6), ease.inOut);
  toy.pose(to);
};

const flop: ToyPlay['trick'] = function* (toy, to) {
  const from = toy.x, x = Math.abs(to - from) > 110 ? from + Math.sign(to - from) * 110 : to;
  toy.sound();
  yield* over(0.55, (k) => toy.pose(lerp(from, x, k), -4 * 170 * k * (1 - k), k * 360));
  yield* over(0.5, (k) => toy.pose(x, -Math.abs(wobble(k, 2)) * 26, wobble(k, 3) * 30));
  toy.pose(x);
};

const roll: ToyPlay['trick'] = function* (toy, to) {
  const from = toy.x, time = Math.abs(to - from) / 560 + 0.3;
  toy.sound();
  yield* over(time, (k) => toy.pose(lerp(from, to, k), -Math.abs(Math.sin(k * Math.PI * 3)) * 34 * (1 - k), ((to - from) * k) * 1.1), ease.out);
  toy.pose(to, 0, (to - from) * 1.1);
};

const drift: ToyPlay['trick'] = function* (toy, to) {
  const from = toy.x;
  toy.sound();
  yield* over(0.5, (k) => toy.pose(lerp(from, to, k * 0.4), -360 * k, -30 * k), ease.out);
  yield* over(2, (k) => toy.pose(lerp(from, to, 0.4 + k * 0.6) + Math.sin(k * Math.PI * 4) * 80 * (1 - k * 0.6), -360 * (1 - k), Math.cos(k * Math.PI * 4) * -30));
  toy.pose(to);
};

const spring: ToyPlay['trick'] = function* (toy, to) {
  const from = toy.x;
  toy.sound();
  for (const [i, high] of [150, 270, 110].entries()) {
    yield* over(0.3 + high / 700, (k) => {
      const s = Math.max(0, Math.cos(k * Math.PI * 2)) * 0.45;
      toy.pose(lerp(from, to, (i + k) / 3), -4 * high * k * (1 - k), Math.sin(k * Math.PI) * 14, 1 + s * 0.5, 1 - s);
    });
  }
  yield* over(0.3, (k) => toy.pose(to, 0, 0, 1 + wobble(k, 2) * 0.2, 1 - wobble(k, 2) * 0.3));
  toy.pose(to);
};

export const toyPlays: Record<string, ToyPlay> = {
  /** It runs. She runs after it. */
  mouse: {
    trick: scurry,
    *cat(p) {
      const { toy, m, mover } = p;
      mover.face(toy.x); m.play('stare'); yield 0.4;
      for (let i = 0; i < 3; i++) {
        const to = i < 2 ? far(toy.x) : 620;
        toy.act(to);
        yield 0.18;
        yield* reach(p, to);
        yield () => !toy.busy;
        yield* swat(p);
      }
      m.play('bat'); mover.say('trill'); yield 1;
      m.play('cheer'); yield 1.2;
    },
  },
  /** A fish out of water, and very much a cat. */
  fish: {
    trick: flop,
    *cat(p) {
      const { toy, m, mover } = p;
      yield* reach(p, toy.x);
      for (let i = 0; i < 3; i++) {
        yield* swat(p);
        toy.act(toy.x + m.facing * 110);
        yield () => !toy.busy;
        yield* reach(p, toy.x);
      }
      m.play('bat'); mover.say('trill');
      yield* over(1.2, (k) => toy.pose(toy.x, -Math.abs(Math.sin(k * 24)) * 12, Math.sin(k * 40) * 14));
      toy.pose(toy.x);
      m.play('sit'); mover.say('meow'); yield 1.2;
    },
  },
  /** Jingle, jingle, bonk. */
  bell_ball: {
    trick: roll,
    *cat(p) {
      const { toy, m, mover } = p;
      yield* reach(p, toy.x);
      for (let i = 0; i < 2; i++) {
        yield* swat(p);
        const to = far(toy.x);
        toy.act(to);
        yield 0.25;
        yield* reach(p, to);
        yield () => !toy.busy;
      }
      yield* swat(p);
      toy.act(toy.x + m.facing * 70); // against the edge, and straight back on to her nose
      yield () => !toy.busy;
      toy.act(mover.x + m.facing * 105);
      yield () => !toy.busy;
      m.play('shake'); mover.say('sneeze'); yield 0.9;
      m.play('cheer'); yield 1.2;
    },
  },
  /** Up it goes, down it floats, and lands exactly where feathers always land. */
  feather: {
    trick: drift,
    *cat(p) {
      const { toy, m, mover, fx } = p;
      const gaze = () => { m.watch = { x: toy.x, y: toy.y }; };
      yield* reach(p, toy.x, 90);
      for (let i = 0; i < 2; i++) {
        yield* swat(p);
        toy.act(toy.x + (toy.x > 620 ? -210 : 210));
        m.play('stare');
        yield* over(1.5, gaze);
        yield* mover.walkTo(toy.x + (mover.x < toy.x ? -60 : 60));
        yield* mover.leap(130, () => { mover.say('swat'); fx.burst('plume', toy.x, toy.y, 3, 190); });
        yield () => !toy.busy;
        yield* reach(p, toy.x, 90);
      }
      // hop: on to her head
      m.watch = null;
      m.play('idle');
      const x0 = toy.x;
      yield* over(0.5, (k) => toy.pose(lerp(x0, m.headTop.x, k), lerp(0, m.headTop.y + 6 - toy.ground, k) - 4 * 120 * k * (1 - k), k * -20));
      m.play('stare');
      yield* over(1.3, () => toy.pose(m.headTop.x, m.headTop.y + 6 - toy.ground, -20));
      m.play('shake'); mover.say('sneeze');
      const to = mover.x - m.facing * 180;
      yield 0.35;
      toy.act(to < LEFT || to > RIGHT ? 620 : to);
      yield 1;
      m.play('cheer'); yield 1.2;
    },
  },
  /** Anything it can do, she can do. */
  spring: {
    trick: spring,
    *cat(p) {
      const { toy, m, mover } = p;
      yield* reach(p, toy.x, 230);
      yield* swat(p);
      toy.act(toy.x);
      for (const h of [90, 170, 70]) yield* mover.leap(h, () => {});
      yield () => !toy.busy;
      m.play('stare'); yield 0.5;
      const over_ = mover.x - (toy.x - mover.x);
      toy.act(Math.max(LEFT, Math.min(RIGHT, over_)));
      yield* over(1.2, () => { m.watch = { x: toy.x, y: toy.y }; });
      m.watch = null;
      mover.face(toy.x);
      yield () => !toy.busy;
      yield* mover.leap(220, () => mover.say('meow'));
      m.play('cheer'); yield 1.2;
    },
  },
};
