import { clamp, ease, lerp, over, wobble, type Script } from '../core/script';
import type { RoomObject } from '../rooms/RoomObject';
import { num, type Reaction, type ReactionContext } from './context';

// ---- things objects do by themselves, whoever sets them off ----------------------------

export function* yarnRolls(obj: RoomObject, reach: number): Script {
  const ball = obj.part('ball');
  obj.sound('yarn');
  yield* over(0.45, (k) => ball.set(lerp(0, 190, k), lerp(0, 116, k * k) - Math.sin(k * Math.PI) * 90, k * 260));
  yield* over(1.1, (k) => { const dx = lerp(190, reach, k); ball.set(dx, 116, 260 + dx); }, ease.out);
  yield 1.1;
  obj.sound('yarn', { volume: 0.7, rate: 1.1 });
  yield* over(1, (k) => ball.set(lerp(reach, 190, k), 116, lerp(260 + reach, 260, k)), ease.inOut);
  yield* over(0.45, (k) => ball.set(lerp(190, 0, k), lerp(116, 0, k) - Math.sin(k * Math.PI) * 130, lerp(260, 0, k)));
  ball.set();
}

export function* lampClicks(obj: RoomObject): Script {
  obj.state = obj.state ? 0 : 1;
  obj.sound('click', { rate: obj.state ? 1.08 : 0.92 });
  obj.part('glow').show(obj.state === 1);
  yield* over(1, (k) => {
    obj.part('cord').set(0, Math.max(0, wobble(k, 4)) * 24, wobble(k, 4) * 22);
    obj.part('shade').set(0, 0, wobble(k, 3) * 5);
    obj.part('glow').set(0, 0, 0, 1 + wobble(k, 2) * 0.12);
  });
}

export function* cuckooPops(obj: RoomObject): Script {
  const door = obj.part('door'), bird = obj.part('cuckoo').show(true);
  const swing = (k: number) => obj.part('pendulum').set(0, 0, Math.sin(k * 20) * 24);
  yield* over(0.18, (k) => door.set(0, 0, 0, lerp(1, -0.7, k), 1));
  obj.sound('cuckoo');
  yield* over(1.8, (k) => {
    const out = Math.min(1, k * 7) * Math.min(1, (1 - k) * 7);
    const peep = 1 + Math.sin(k * Math.PI * 8) * 0.24;
    bird.set(0, 0, Math.sin(k * Math.PI * 8) * 5, Math.max(0.05, out * peep), 1);
    swing(k);
  });
  bird.show(false);
  yield* over(0.18, (k) => door.set(0, 0, 0, lerp(-0.7, 1, k), 1));
  yield* over(0.5, (k) => obj.part('pendulum').set(0, 0, Math.sin(20) * 24 * (1 - k)));
}

export function* tvPlays(obj: RoomObject): Script {
  const sea = obj.part('sea').show(true), fish = obj.part('fish').show(true), turn = ++obj.state;
  obj.sound('tv');
  let last = 0;
  yield* over(4.2, (k) => {
    const x = Math.sin(k * Math.PI * 4) * 112;
    const dir = x >= last ? 1 : -1;
    last = x;
    fish.set(x, Math.sin(k * 24) * 26, 0, dir, 1);
    sea.set(0, 0, 0, 1, Math.min(1, 0.04 + k * 14));
  });
  if (turn !== obj.state) return;
  fish.show(false);
  yield* over(0.2, (k) => sea.set(0, 0, 0, 1, 1 - k * 0.97));
  sea.show(false);
}

export function* goldfishJumps(obj: RoomObject): Script {
  const fish = obj.part('fish');
  yield* over(0.8, (k) => fish.set(Math.sin(k * Math.PI * 4) * 40, 0, 0, Math.cos(k * Math.PI * 4) >= 0 ? 1 : -1, 1));
  obj.sound('plop');
  yield* over(0.8, (k) => fish.set(Math.sin(k * Math.PI * 2) * -26, -4 * 190 * k * (1 - k), lerp(-80, 280, k)));
  obj.sound('plop', { rate: 0.85 });
  yield* over(0.6, (k) => { fish.set(wobble(k, 2) * 30, 0); obj.part('back').set(0, 0, 0, 1 + wobble(k, 3) * 0.04, 1 - wobble(k, 3) * 0.04); });
  fish.set();
  obj.part('back').set();
}

export function* doorsOpen(obj: RoomObject): Script {
  const doors = (k: number) => { for (const n of ['left', 'right']) obj.part(n).set(0, 0, 0, lerp(1, 0.18, k), 1 + k * 0.04); };
  obj.sound('door_open');
  yield* over(0.4, doors, ease.back);
  yield 3;
  yield* over(0.35, (k) => doors(1 - k), ease.in);
  obj.sound('door_shut');
}

/** Whoever lives in the hole hops out, looks about, and hops home. */
export function* neighbourVisits(obj: RoomObject): Script {
  const eyes = obj.part('eyes').show(false), who = obj.part('neighbour').show(true);
  obj.sound('neighbour');
  yield* over(0.5, (k) => who.set(-30 * k, 74 * k - Math.sin(k * Math.PI) * 90, k * -360, 0.5 + k * 0.5));
  for (const dir of [1, -1, 1]) yield* over(0.42, (k) => who.set(-30, 74 - Math.sin(k * Math.PI) * 34, Math.sin(k * Math.PI) * 9 * dir, 1 + wobble(k, 1) * 0.08, 1 - wobble(k, 1) * 0.08));
  yield* over(0.5, (k) => who.set(-30 * (1 - k), 74 * (1 - k) - Math.sin(k * Math.PI) * 90, k * 360, 1 - k * 0.5));
  who.show(false);
  yield 0.5;
  eyes.show(true);
}

// ---- reactions ---------------------------------------------------------------------------

function* swat(c: ReactionContext) {
  c.m.play('swat');
  c.mover.say('swat');
  yield 0.26;
}

/** Leaves shiver, a few fall, and she sneezes. */
const rustle: Reaction = function* (c) {
  yield* swat(c);
  c.hit();
  c.obj.sound('leaves');
  c.fx.burst('leaf', c.obj.x, c.obj.y - 330, 8, 300);
  c.obj.act(over(1.6, (k) => {
    c.obj.part('leaves').set(0, 0, wobble(k, 5) * 13, 1 + wobble(k, 7) * 0.05, 1);
    c.obj.part('pot').set(0, 0, wobble(k, 3) * 3);
  }));
  yield 0.6;
  c.mover.say('sneeze');
  c.m.play('shake');
  yield 0.9;
};

/** Up the curtain she goes, and then, slowly, down again. args.swing: swings on it first. */
const climb: Reaction = function* (c) {
  const { obj, m, mover } = c, cloth = obj.part('cloth');
  const x = obj.x + 72, up = -80;
  // She lands on the cloth, so hop first and tidy afterwards.
  yield* mover.hop(x, 830, null, 40, (up * Math.PI) / 180);
  m.setFacing(1);
  mover.occupy(obj.id, () => { obj.act(over(0.7, (k) => cloth.set(0, 0, wobble(k, 2) * 5, 1, lerp(1.04, 1, k)))); });
  m.shadowOn = false;
  c.hit();
  m.play('climb');
  obj.sound('cloth');
  yield* over(1.5, (k) => {
    m.setPosition(x, lerp(830, 470, k));
    cloth.set(0, 0, Math.sin(k * 30) * 1.2, 1 + Math.abs(Math.sin(k * 15)) * 0.03, 1 + k * 0.02);
  });
  m.timeScale = 0;
  mover.say('meow_ask');
  if (c.args.swing) {
    yield* over(1.8, (k) => {
      const a = Math.sin(k * Math.PI * 4) * 9 * Math.sin(k * Math.PI);
      cloth.set(0, 0, a, 1, 1.02);
      m.setPosition(x - Math.sin((a * Math.PI) / 180) * 420, 470);
      m.root.setAngle(up + a);
    });
  } else yield 0.55;
  obj.sound('cloth', { rate: 0.8 });
  yield* over(1.5, (k) => {
    m.setPosition(x, lerp(470, 850, k));
    cloth.set(0, 0, 0, 1 - k * 0.04, 1.02 + k * 0.05);
  }, ease.in);
  m.timeScale = 1;
  yield* mover.settle();
  m.play('stare');
  yield 1.4;
};

/** The bird loops the loop right past her nose and lands exactly where it was. */
const birdTease: Reaction = function* (c) {
  const { obj, m, mover } = c, bird = obj.part('bird'), wing = obj.part('wing');
  c.hit();
  m.play('chatter');
  mover.say('chatter');
  obj.sound('chirp');
  const pose = (x: number, y: number, flap: number, turn = 0) => { bird.set(x, y, turn); wing.set(x, y, flap + turn); };
  obj.act((function* () {
    yield* over(0.5, (k) => pose(0, -Math.abs(Math.sin(k * Math.PI * 2)) * 22, Math.sin(k * 25) * 20));
    obj.sound('chirp', { rate: 1.15 });
    yield* over(1.3, (k) => { const a = k * Math.PI * 2; pose(-Math.sin(a) * 90, -130 * (1 - Math.cos(a)), Math.sin(k * 80) * 55, Math.sin(a) * -18); });
    yield* over(0.9, (k) => pose(0, -Math.abs(Math.sin(k * Math.PI * 3)) * 16, 0));
    pose(0, 0, 0);
  })());
  yield 2;
  yield* mover.leap(40, () => obj.nudge(0.5));
  m.play('stare');
  yield 0.9;
};

/** The ball rolls away, she gives chase, it rolls home. args.reach: how far it goes. */
const yarnRoll: Reaction = function* (c) {
  const { obj, m, mover } = c, reach = num(c, 'reach', 400);
  yield* swat(c);
  c.hit();
  obj.act(yarnRolls(obj, reach));
  yield 0.35;
  yield* mover.walkTo(obj.x + reach - 215);
  yield* swat(c);
  m.play('bat');
  mover.say('trill');
  yield 1;
  m.play('stare');
  yield 0.6;
};

/** The picture hangs crooked. Next time, crooked the other way. */
const pictureTilt: Reaction = function* (c) {
  const { obj } = c, frame = obj.part('frame');
  yield* swat(c);
  c.hit();
  const from = obj.state, to = obj.state > 0 ? -11 : 11;
  obj.state = to;
  obj.sound('creak');
  obj.act(over(1.5, (k) => frame.set(0, 0, lerp(from, to, Math.min(1, k * 2)) + wobble(k, 3) * 20)));
  yield 1.1;
  c.m.play('stare');
  yield 1.5;
};

/** Boing. The cushion flies up and comes down on her head. */
const boing: Reaction = function* (c) {
  const { obj, m } = c, cushion = obj.part('cushion');
  yield* swat(c);
  c.hit();
  const hx = m.headTop.x - obj.x, hy = m.headTop.y - obj.y + 26;
  obj.act((function* () {
    obj.overlap(true);
    obj.sound('boing');
    yield* over(0.16, (k) => cushion.set(0, 0, 0, 1 + k * 0.25, 1 - k * 0.45));
    yield* over(0.75, (k) => cushion.set(lerp(0, hx, k), lerp(0, hy, k) - 4 * 150 * k * (1 - k), k * 360, 1));
    obj.sound('poof', { volume: 0.7 });
    yield* over(0.8, (k) => cushion.set(hx, hy, wobble(k, 3) * 9, 1 + wobble(k, 2) * 0.08, 1 - wobble(k, 2) * 0.14));
    yield* over(0.4, (k) => cushion.set(lerp(hx, 0, k), lerp(hy, 0, k) - 4 * 50 * k * (1 - k), k * -360 + 360));
    cushion.set();
    obj.overlap(false);
  })());
  yield 0.4;
  m.play('idle');
  yield 0.45;
  m.play('stare');
  yield 1.4;
};

/** She lands on it and it goes off like a snow globe. */
const feathers: Reaction = function* (c) {
  const { obj, m, mover } = c, cushion = obj.part('cushion');
  yield* mover.leap(110, () => {});
  c.hit();
  obj.sound('poof');
  c.fx.burst('plume', obj.x, obj.y - 90, 16, 460);
  obj.act((function* () {
    yield* over(0.7, (k) => { const w = Math.cos(k * Math.PI * 5) * (1 - k); cushion.set(0, 0, 0, 1 + w * 0.28, 1 - w * 0.55); });
    cushion.set();
  })());
  m.play('idle');
  yield 0.35;
  m.wear('fx/plume');
  yield 0.7;
  mover.say('sneeze');
  m.play('shake');
  yield 0.45;
  m.wear(null);
  c.fx.burst('plume', m.headTop.x, m.headTop.y, 3, 160);
  yield 0.45;
};

/** A lump goes under the blanket and comes out of the other side with its hair on end. */
const tunnel: Reaction = function* (c) {
  const { obj, m, mover } = c, flat = obj.part('flat'), lump = obj.part('lump');
  const y = mover.y;
  mover.occupy(obj.id, () => {
    lump.show(false);
    obj.act(over(0.5, (k) => flat.set(0, 0, wobble(k, 2) * 4, 1, 1 + wobble(k, 2) * 0.1)));
  });
  m.root.setVisible(false);
  obj.sound('cloth');
  lump.show(true);
  let hit = false;
  yield* over(2.1, (k) => {
    const x = lerp(-90, 90, k + Math.sin(k * Math.PI * 4) * 0.05);
    lump.set(x, -6, Math.sin(k * 26) * 3, 1 + Math.sin(k * 40) * 0.05, 0.96 + Math.sin(k * 33) * 0.1);
    m.setPosition(obj.x + x, y);
    if (k > 0.6 && !hit) { hit = true; c.hit(); }
  }, ease.inOut);
  yield* mover.settle();
  mover.say('puff', { volume: 0.6 });
  m.play('puff');
  yield 0.9;
  m.play('shake');
  yield 0.9;
};

/** Click. Light on. Click. Light off. Cats love this one. */
const lampToggle: Reaction = function* (c) {
  yield* swat(c);
  c.hit();
  c.obj.act(lampClicks(c.obj));
  yield 0.4;
  c.mover.say('trill');
  c.m.play('stare');
  yield 1.2;
};

/** One gentle push. Another. Gone. She has no idea how that happened. args.floor: where it lands. */
const vaseFall: Reaction = function* (c) {
  const { obj, m } = c, vase = obj.part('vase'), flowers = obj.part('flowers');
  const drop = num(c, 'floor', 1010) - obj.y;
  yield* swat(c);
  obj.sound('wobble');
  yield* over(0.75, (k) => { const a = wobble(k, 2.5) * 11; vase.set(0, 0, a); flowers.set(-a * 2, 0, a * 1.3); });
  m.play('stare');
  yield 0.5;
  yield* swat(c);
  c.hit();
  obj.act((function* () {
    yield* over(0.62, (k) => {
      vase.set(lerp(0, 90, k), drop * k * k - Math.sin(k * Math.PI) * 40, k * 200);
      flowers.set(0, -Math.sin(k * Math.PI) * 170, k * -40);
    });
    flowers.show(false);
    obj.sound('splash');
    c.fx.burst('drop', obj.x + 90, obj.y + drop - 20, 9, 380);
    yield* over(0.8, (k) => vase.set(90 + k * 60, drop - Math.abs(Math.sin(k * Math.PI * 2)) * 60 * (1 - k), 200 + k * 160));
    yield 1.9;
    // and it pops back up by itself, good as new
    obj.sound('pop_back');
    yield* over(0.7, (k) => vase.set(lerp(150, 0, k), lerp(drop, 0, k) - 4 * 120 * k * (1 - k), 360 - k * 360));
    vase.set();
    m.wear(null);
    flowers.show(true);
    yield* over(0.4, (k) => flowers.set(0, 0, wobble(k, 2) * 9, Math.max(0.2, ease.back(k))));
    flowers.set();
  })());
  yield 0.62;
  m.wear('living_room/flowers');
  c.mover.say('meow_ask');
  m.play('stare');
  yield 2.2;
};

/** Out pops the bird, on goes the puff. args.leap: how high she has to jump. */
const cuckoo: Reaction = function* (c) {
  const { obj, m, mover } = c;
  yield* mover.leap(num(c, 'leap', 260), () => {
    c.hit();
    obj.act(cuckooPops(obj));
  });
  mover.say('puff', { volume: 0.7 });
  m.play('puff');
  yield 1.3;
  m.play('stare');
  yield 0.8;
};

/** Say cheese. Everyone in the picture takes a turn, and one of them looks very familiar. */
const portraitPose: Reaction = function* (c) {
  const { obj, m, mover } = c;
  m.watch = { x: obj.x, y: obj.y + 180 };
  m.play('stare');
  c.hit();
  obj.act((function* () {
    for (const [who, noise] of [['isaac', 'isaac_hello'], ['annabelle', 'annabelle_giggle'], ['matilda', 'meow']] as const) {
      obj.sound(noise, { volume: 0.8 });
      const head = obj.part(who);
      yield* over(0.75, (k) => head.set(0, -Math.abs(Math.sin(k * Math.PI * 2)) * 24 * (1 - k * 0.5), wobble(k, 3) * 14, 1 + wobble(k, 2) * 0.1, 1 - wobble(k, 2) * 0.1));
      head.set();
    }
    c.fx.burst('heart', obj.x, obj.y + 170, 6, 260);
  })());
  yield 2.3;
  m.watch = null;
  mover.say('trill');
  m.play('cheer');
  yield 1.2;
};

/** Too high. Too high. args.look: something that might help, which she gives a meaningful look. */
const jumpMiss: Reaction = function* (c) {
  const { obj, m, mover } = c, clue = typeof c.args.look === 'string' ? c.object(c.args.look) : null;
  for (let i = 0; i < 2; i++) {
    yield* mover.leap(110 + i * 40, () => { mover.say('swat'); obj.nudge(0.4); });
    if (!i) c.hit();
    yield 0.12;
  }
  m.play('sit');
  mover.say('meow_sad');
  mover.face((clue ?? obj).x);
  yield 0.35;
  m.watch = { x: (clue ?? obj).x, y: (clue ?? obj).y - 60 };
  clue?.act(over(1.1, (k) => clue.part(clue.data.parts[0].name).set(0, -Math.abs(Math.sin(k * Math.PI * 3)) * 26 * (1 - k), wobble(k, 4) * 6)));
  yield 1.4;
};

/** Better than a trampoline. */
const pouffeBounce: Reaction = function* (c) {
  const { obj, mover } = c, top = obj.part('pouffe');
  const squish = () => obj.act((function* () {
    yield* over(0.5, (k) => { const w = Math.cos(k * Math.PI * 4) * (1 - k); top.set(0, 0, 0, 1 + w * 0.12, 1 - w * 0.24); });
    top.set();
  })());
  for (const h of [90, 190, 280]) {
    squish();
    obj.sound('bounce', { rate: 0.8 + h / 500 });
    yield* mover.leap(h, () => {});
    if (h === 190) c.hit();
  }
  squish();
  mover.say('meow');
  c.m.play('cheer');
  yield 1;
};

/** She shoves it along the floor. args.x: where it ends up. */
const pushTo: Reaction = function* (c) {
  const { obj, m, mover } = c, from = obj.x, to = num(c, 'x', from), top = obj.part('pouffe');
  yield* swat(c);
  c.hit();
  obj.act((function* () {
    obj.sound('scrape');
    yield* over(1, (k) => { obj.moveTo(lerp(from, to, k)); top.set(0, 0, Math.sin(k * Math.PI) * -5, 1, 1 - Math.sin(k * Math.PI) * 0.06); }, ease.inOut);
    yield* over(0.4, (k) => top.set(0, 0, wobble(k, 2) * 5));
    top.set();
  })());
  yield* mover.walkTo(to + 180);
  yield () => !obj.busy;
  mover.say('trill');
  m.play('cheer');
  yield 1;
};

/** A fish, right there, behind the glass. */
const tvFish: Reaction = function* (c) {
  const { obj, m } = c;
  yield* swat(c);
  c.hit();
  obj.act(tvPlays(obj));
  yield 0.5;
  for (let i = 0; i < 3; i++) { yield* swat(c); obj.nudge(0.5); yield 0.45; }
  c.mover.say('chatter');
  m.play('chatter');
  yield 1;
};

/** If it fits, she sits. */
const boxSit: Reaction = function* (c) {
  const { obj, m, mover } = c;
  if (mover.inside !== obj.id) {
    yield* mover.hop(obj.x, obj.y - 8, null, 150);
    mover.occupy(obj.id, () => { obj.raise(false); obj.turn(0); obj.nudge(); });
    m.shadowOn = false;
    obj.raise(true);
    obj.sound('box');
    obj.nudge(1.6);
  }
  m.root.scaleY = 1;
  m.play('sit');
  yield 0.4;
  yield* over(0.25, (k) => m.root.setScale(m.root.scaleX, 1 - k * 0.6), ease.in); // ducks right down
  c.hit();
  obj.sound('box', { rate: 1.3, volume: 0.6 });
  yield* over(0.8, (k) => { const a = Math.sin(k * 40) * 2.4 * Math.sin(k * Math.PI); obj.turn(a); });
  obj.turn(0);
  yield 0.3;
  yield* over(0.22, (k) => m.root.setScale(m.root.scaleX, 0.4 + k * 0.6), ease.out);
  mover.say('meow');
  m.play('stare');
  yield 2;
  m.play('sit');
};

/** Down they go, one after another. args.floor: where the last one lands. */
const booksDomino: Reaction = function* (c) {
  const { obj, m, mover } = c, names = ['b1', 'b2', 'b3', 'b4', 'b5'], drop = num(c, 'floor', 1000) - obj.y;
  yield* mover.leap(90, () => {
    c.hit();
    obj.sound('books');
    obj.act((function* () {
      yield* over(1, (k) => names.slice(0, 4).forEach((n, i) => obj.part(n).set(0, 0, ease.in(clamp(k * 4 - i * 0.7, 0, 1)) * (24 + i * 5))));
      const last = obj.part('b5');
      yield* over(0.55, (k) => last.set(k * 90, drop * k * k - Math.sin(k * Math.PI) * 50, k * 270));
      yield* over(0.4, (k) => last.set(90 + k * 20, drop - Math.sin(k * Math.PI) * 36, 270));
      yield 1.5;
      yield* over(0.6, (k) => last.set(110 * (1 - k), drop * (1 - k) - 4 * 70 * k * (1 - k), 270 + 90 * k));
      yield* over(0.4, (k) => names.slice(0, 4).forEach((n, i) => obj.part(n).set(0, 0, (24 + i * 5) * (1 - k))), ease.inOut);
      names.forEach((n) => obj.part(n).set());
    })());
  });
  mover.say('meow_ask');
  m.play('stare');
  yield 2.2;
};

/** Rattle, rattle, whoops. */
const cupboardStuck: Reaction = function* (c) {
  const { obj, m, mover } = c;
  m.play('bat');
  obj.sound('swat');
  yield 0.9;
  obj.sound('rattle');
  obj.act(over(0.9, (k) => {
    const w = Math.sin(k * 50) * (1 - k) * 0.05;
    obj.part('left').set(0, 0, 0, 1 - Math.abs(w), 1);
    obj.part('right').set(0, 0, 0, 1 - Math.abs(w), 1);
  }));
  c.hit();
  yield 0.8;
  const y = mover.y, x = mover.x;
  mover.say('meow_sad');
  m.play('stare');
  yield* over(0.4, (k) => m.setPosition(x - 90 * k * m.facing, y), ease.out);
  yield 1.2;
};

/** Paws in, as far as they go. Not far enough. args.sneeze: dusty in there. */
const tooDeep: Reaction = function* (c) {
  const { obj, m } = c, eyes = obj.part('eyes');
  m.play('bat');
  yield 0.7;
  c.hit();
  obj.sound('neighbour', { volume: 0.7 });
  obj.act((function* () {
    yield* over(0.16, (k) => eyes.set(0, 0, 0, 1, 1 - k * 0.9));
    yield* over(0.7, (k) => eyes.set(wobble(k, 2) * 26, 0, 0, 1.25, 1.25));
    eyes.set();
  })());
  yield 0.7;
  if (c.args.sneeze) { c.mover.say('sneeze'); m.play('shake'); c.fx.burst('plume', m.x + m.facing * 110, m.y - 70, 4, 160); yield 0.9; } else c.mover.say('meow_ask');
  m.play('stare');
  yield 1;
};

/** The goldfish always wins. */
const fishSplash: Reaction = function* (c) {
  const { obj, m } = c;
  m.play('bat');
  obj.act(goldfishJumps(obj));
  yield 1.1;
  obj.sound('splash');
  c.fx.burst('drop', obj.x - 60, obj.y - 200, 12, 520);
  c.hit();
  yield 0.3;
  c.fx.burst('drop', m.headTop.x, m.headTop.y, 8, 260);
  c.mover.say('puff');
  m.play('puff');
  yield 0.6;
  m.play('shake');
  yield 0.5;
  c.fx.burst('drop', m.headTop.x, m.headTop.y + 60, 8, 420);
  yield 0.4;
  m.play('stare');
  yield 1;
};

/** Forty winks, but only until the next tap. */
const nap: Reaction = function* (c) {
  const { obj, m, mover } = c;
  if (mover.inside === obj.id) { c.hit(); mover.say('meow_ask'); m.play('sit'); yield 1; m.play('sleep'); return; }
  yield* mover.hop(obj.x, obj.y - 8, null, 90);
  mover.occupy(obj.id, () => obj.raise(false));
  m.shadowOn = false;
  obj.raise(true);
  obj.nudge(1.3);
  obj.sound('cloth', { rate: 0.9 });
  c.hit();
  m.play('bat');
  yield 0.75;
  mover.say('trill');
  m.play('sit');
  yield 0.5;
  m.play('sleep');
};

/** A wave from Isaac and a head-rub from Matilda. */
const helloIsaac: Reaction = function* (c) {
  c.hit();
  c.m.play('sit');
  yield 0.3;
  c.mover.say('trill');
  c.mover.say('heart', { volume: 0.6 });
  c.fx.burst('heart', c.mover.x + c.m.facing * 60, c.m.headTop.y, 5, 200);
  c.m.play('cheer');
  yield 1.3;
};

export const reactions = {
  rustle, climb, birdTease, yarnRoll, pictureTilt, boing, feathers, tunnel, lampToggle, vaseFall, cuckoo, jumpMiss, pouffeBounce, pushTo,
  portraitPose, tvFish, boxSit, booksDomino, cupboardStuck, tooDeep, fishSplash, nap, helloIsaac,
} satisfies Record<string, Reaction>;

export type ReactionName = keyof typeof reactions;
