import type { Annabelle } from '../characters/Annabelle';
import { ease, lerp, over, wobble, type Script } from '../core/script';
import type { ReactionContext } from './context';
import { cuckooPops, doorsOpen, goldfishJumps, lampClicks, neighbourVisits, tvPlays, yarnRolls } from './index';

/** The person helping, whichever it is. */
export interface HelpingHand {
  readonly x: number; readonly facing: number;
  readonly handAt: { x: number; y: number };
  play(name: string): void;
}

export interface HelpContext extends ReactionContext {
  who: HelpingHand;
  /** Whether a toy is about to come out. */
  toy: boolean;
}

/** What a helper does once they get there. These always run to the end. Call hit() when the toy should come out. */
export type Help = (c: HelpContext) => Script;

/** Both doors, easy when you have thumbs. */
const openDoors: Help = function* (c) {
  c.who.play('bend');
  yield 0.75;
  c.obj.act(doorsOpen(c.obj));
  yield 0.3;
  c.hit();
  if (!c.toy) c.fx.burst('plume', c.obj.x, c.obj.y - 80, 9, 380);
  yield 1.5;
};

/** Down comes the hat box. If there is no toy in it, there is a hat, and hats are for cats. */
const fetchDown: Help = function* (c) {
  const { obj, who } = c, x = obj.x, y = obj.y, lid = obj.part('lid');
  const held = () => ({ x: who.handAt.x + who.facing * 46, y: who.handAt.y + 34 });
  who.play('reach');
  yield 0.75;
  obj.sound('scrape', { volume: 0.6 });
  obj.overlap(true);
  try {
    yield* over(0.2, (k) => { const h = held(); obj.moveTo(lerp(x, h.x, k), lerp(y, h.y, k)); });
    who.play('carry');
    yield* over(0.7, () => { const h = held(); obj.moveTo(h.x, h.y); });
    c.hit();
    obj.sound('hat');
    if (!c.toy) { c.m.wear('living_room/hat'); c.fx.burst('star', c.m.headTop.x, c.m.headTop.y, 6, 240); }
    yield* over(1.8, (k) => { const h = held(); obj.moveTo(h.x, h.y); lid.set(Math.sin(k * Math.PI) * -40, -Math.sin(Math.min(1, k * 1.3) * Math.PI) * 130, Math.sin(k * Math.PI) * -34); });
    lid.set();
    who.play('reach');
    yield* over(0.6, (k) => { const h = held(); obj.moveTo(lerp(h.x, x, k), lerp(h.y, y, k)); }, ease.inOut);
  } finally {
    obj.moveTo(x, y);
    obj.overlap(false);
    lid.set();
  }
  obj.nudge();
  obj.sound('box', { volume: 0.7 });
  yield 0.3;
  if (!c.toy) { yield 3; c.m.wear(null); }
};

const knockClock: Help = function* (c) {
  c.who.play('reach');
  yield 0.6;
  c.hit();
  c.obj.act(cuckooPops(c.obj));
  yield 1.8;
};

/** Perfectly straight. For about a second. */
const straighten: Help = function* (c) {
  const frame = c.obj.part('frame'), from = c.obj.state || 11;
  c.who.play('reach');
  yield 0.5;
  c.hit();
  c.obj.sound('creak');
  c.obj.act(over(1, (k) => frame.set(0, 0, from * (1 - k)), ease.inOut));
  yield 1.6;
  c.who.play('idle');
  yield 0.7;
  c.obj.state = from > 0 ? -11 : 11;
  c.obj.sound('creak', { rate: 0.85 });
  c.obj.act(over(1.2, (k) => frame.set(0, 0, lerp(0, c.obj.state, Math.min(1, k * 2.5)) + wobble(k, 3) * 16)));
  yield 0.6;
  c.obj.sound('isaac_shrug');
  c.who.play('shrug');
  yield 1.6;
};

const pressSwitch = (thing: (c: HelpContext) => Script): Help => function* (c) {
  c.who.play('point');
  yield 0.6;
  c.hit();
  c.obj.act(thing(c));
  yield 1.2;
};

/** Small enough to reach right in. Whoever lives there comes out to see. */
const reachIn: Help = function* (c) {
  c.who.play('crouch');
  yield 0.7;
  c.obj.act(neighbourVisits(c.obj));
  yield 0.9;
  c.hit();
  yield 0.9;
  c.who.play('giggle');
  c.obj.sound('annabelle_giggle');
  yield 1.3;
};

/** Dinner time. */
const feedFish: Help = function* (c) {
  c.who.play('offer');
  yield 0.7;
  c.hit();
  c.obj.act(goldfishJumps(c.obj));
  yield 0.6;
  c.obj.sound('heart');
  c.fx.burst('heart', c.obj.x, c.obj.y - 190, 5, 220);
  yield 1.2;
};

const rollYarn: Help = function* (c) {
  c.who.play('offer');
  yield 0.5;
  c.hit();
  c.obj.act(yarnRolls(c.obj, 420));
  yield 1;
  c.who.play('giggle');
  c.obj.sound('annabelle_giggle');
  yield 1.2;
};

export const helps = {
  openDoors, fetchDown, knockClock, straighten, reachIn, feedFish, rollYarn,
  lampSwitch: pressSwitch((c) => lampClicks(c.obj)), tvSwitch: pressSwitch((c) => tvPlays(c.obj)),
} satisfies Record<string, Help>;
export type HelpName = keyof typeof helps;

// ---- games with Annabelle ---------------------------------------------------------

export interface PlayContext extends ReactionContext { annabelle: Annabelle }
/** A game: how far away Matilda stands, what Annabelle does, and Matilda's half of the fun. */
export interface Play { away: number; pose: 'feather' | 'bubbles' | 'offer'; matilda: (c: PlayContext) => Script }

export const plays: Play[] = [
  {
    away: 555, pose: 'feather',
    *matilda(c) {
      const { m, mover, annabelle: a, fx } = c;
      const stare = (s: number) => over(s, () => { m.watch = a.lureAt; });
      m.play('idle');
      mover.say('chatter');
      yield* stare(0.9);
      for (const h of [70, 120, 170]) {
        yield* mover.leap(h, () => { mover.say('swat'); fx.burst('plume', a.lureAt.x, a.lureAt.y, 2, 170); });
        m.play('stare');
        yield* stare(0.55);
      }
      m.play('cheer');
      yield 1.3;
    },
  },
  {
    away: 520, pose: 'bubbles',
    *matilda(c) {
      const { m, mover, fx } = c;
      m.play('sit');
      yield* over(1.6, () => { m.watch = fx.nearestBubble(m.headTop.x, m.headTop.y); });
      for (let i = 0; i < 4; i++) {
        const b = fx.nearestBubble(m.headTop.x, m.headTop.y);
        if (b) mover.face(b.x);
        yield* mover.leap(130 + i * 30, () => { fx.popBubble(m.headTop.x, m.headTop.y, 330); });
        m.play('chatter');
        yield* over(0.7, () => { m.watch = fx.nearestBubble(m.headTop.x, m.headTop.y); });
      }
      m.play('stare');
      yield 0.8;
    },
  },
  {
    away: 270, pose: 'offer',
    *matilda(c) {
      const { m, mover, fx } = c;
      m.play('sit');
      mover.say('meow_ask');
      for (let i = 0; i < 3; i++) { yield 0.7; if (i % 2 === 0) mover.say('trill'); mover.say('heart', { volume: 0.6, rate: 1 + i * 0.12 }); fx.burst('heart', m.headTop.x, m.headTop.y, 3, 200); }
      m.play('cheer');
      yield 1.4;
    },
  },
];
