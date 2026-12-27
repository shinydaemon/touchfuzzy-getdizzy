// Plays the real game at high speed and checks nothing can go wrong. Needs the dev server.
// node tools/play-test.mjs seed [seed...] [--part=puzzles|taps]   (parts can run side by side)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const part = process.argv.find((a) => a.startsWith('--part='))?.slice(7);
const seeds = process.argv.slice(2).filter((a) => !a.startsWith('--')).map(Number);
const b = await chromium.launch();
let bad = 0;
await Promise.all(seeds.map(async (seed) => {
  const p = await b.newPage({ viewport: { width: 320, height: 200 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.stack.slice(0, 300)));
  await p.goto('http://localhost:5173/?room=living_room&seed=' + seed);
  await p.waitForSelector('#stage.ready', { timeout: 50000 });
  const report = await p.evaluate(([seed, part]) => {
    room.manual = true;
    // In these tests, finishing a room starts it again, and every start is a fresh one.
    room.leave = () => room.begin();
    const set = room.begin.bind(room); room.begin = () => { save.finish('living_room'); set(); };
    let heard = []; sound.onPlay = (n) => heard.push(n);
    let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const run = (sec) => { for (let i = 0; i < sec * 60; i++) room.step(1 / 60); };
    const problems = [], times = {};
    const sane = (when) => {
      const { mover: m, matilda: c } = room;
      const say = (t) => problems.push(`${when}: ${t}`);
      if (![c.x, c.y].every(Number.isFinite)) say('lost position');
      if (c.x < 100 || c.x > 5600) say('outside room x=' + c.x);
      if (!m.inside) {
        if (!m.surface) say('not standing on anything');
        else {
          if (Math.abs(c.y - m.surface.y) > 1) say(`floating y=${c.y} on ${m.surface.id}`);
          if (c.x < m.surface.x1 - 60 || c.x > m.surface.x2 + 60) say(`off the edge of ${m.surface.id} x=${c.x}`);
        }
        if (Math.abs(c.root.rotation) > 0.001) say('tilted');
        if (!c.root.visible) say('invisible');
      }
      if (c.timeScale !== 1 || c.liftScale !== 1) say('wrong speed');
    };
    const team = () => {
      for (const h of [room.friends.isaacH, room.friends.annabelleH]) {
        if (!(h.x > 100 && h.x < 5600)) problems.push(h.id + ' wandered off');
        if (h.committed && !h.busy) problems.push(h.id + ' stuck committed');
      }
    };
    const use = (id) => room.request({ kind: 'use', object: id }, 0, 0);
    const layouts = [], taps = []; let rooms = 0, child;
    const ids = [...room.objects.keys(), 'isaac', 'annabelle'];
    const finishRoom = () => { let g = 0; while (room.phase !== 'asleep' && g++ < 200) run(0.5); if (room.phase !== 'asleep') problems.push('never fell asleep'); };
    if (part !== 'taps') {
    // 1. every object, twice
    for (const id of [...ids, ...ids]) {
      if (room.phase !== 'play') { finishRoom(); room.request({ kind: 'goTo', x: 0, y: 0 }, 0, 0); run(2); }
      heard = [];
      use(id); let t = 0;
      room.step(1 / 60);
      while ((room.order || room.pending) && t < 40) { room.step(1 / 60); t += 1 / 60; }
      if (t >= 40) problems.push(id + ' never finished');
      times[id] = Math.round(t * 10) / 10;
      if (heard.filter((n) => !['tap', 'hop', 'land', 'swat'].includes(n)).length < 1) problems.push(id + ' made no sound of its own');
      sane('after ' + id);
    }
    // 2. three rooms from start to finish, following the puzzles
    for (let round = 0; round < 3; round++) {
      if (room.phase !== 'play') { finishRoom(); room.request({ kind: 'goTo', x: 0, y: 0 }, 0, 0); }
      room.begin(); run(1);
      layouts.push(room.puzzles.hidden.map((h) => h.place.object + ':' + h.toy).join(' '));
      let n = 0;
      while (!room.puzzles.complete && n++ < 40) {
        const h = room.puzzles.hidden.find((q) => !q.found);
        const step = h.place.steps[h.done];
        if (step.helper) {
          use(step.helper); run(0.4 + rnd() * 3); use(step.object);
          let g = 0; while (!h.found && g++ < 1800) room.step(1 / 60);
          if (!h.found) problems.push(step.helper + ' never got the toy from ' + step.object);
          continue;
        }
        use(step.object);
        room.step(1 / 60); let g = 0; while ((room.order || room.pending) && g++ < 2400) room.step(1 / 60);
      }
      taps.push(n);
      if (!room.puzzles.complete) problems.push('round not completable');
      finishRoom();
    }
    }
    if (part !== 'puzzles') {
    // 3. an impatient child: hundreds of taps anywhere, at any moment
    if (room.phase === 'asleep') room.request({ kind: 'goTo', x: 0, y: 0 }, 0, 0); run(2);
    const begin = room.begin.bind(room); room.begin = () => { rooms++; begin(); };
    for (let i = 0; i < 700; i++) {
      const pick = rnd();
      if (pick < 0.05 && room.phase === 'play' && !room.hoover.here) room.hoover.enter(room.view(), rnd);
      if (pick < 0.12) use('hoover');
      else if (pick < 0.65) use(ids[Math.floor(rnd() * ids.length)]);
      else room.request({ kind: 'goTo', x: rnd() * 5680, y: rnd() * 1200 }, 0, 0);
      run(rnd() < 0.5 ? rnd() * 0.5 : rnd() * 3);
      if (i % 25 === 24) { let g = 0; while ((room.order || room.pending || room.phase === 'ending') && g++ < 3000) room.step(1 / 60); sane('monkey ' + i); team(); }
    }
    // 4. a child: a tap every couple of seconds, often the same thing several times over.
    // The first taps purely at random. The second, two times in five, does what a picture bubble suggests.
    child = {};
    for (const [name, notices] of [['random', 0], ['notices pictures', 0.4]]) {
      let found = 0; const cheer = room.friends.toyFound.bind(room.friends); room.friends.toyFound = () => { found++; cheer(); };
      room.begin(); const before = rooms; let clock = 0, hints = 0, plan = [], last = null;
      const hint = room.friends.hint.bind(room.friends); room.friends.hint = () => { hints++; return hint(); };
      while (clock < 600) {
        const b = room.friends.bubbles, face = b.matilda.picture;
        if (!plan.length && face && rnd() < notices) plan = [face.slice(3), last];
        else if (!plan.length && room.isaac.playing === 'point' && rnd() < notices) {
          const c = room.puzzles.clue((o) => Math.abs(room.objects.get(o).x - room.mover.x));
          if (c) plan = c.step.helper ? [c.step.helper, c.step.object] : [c.step.object];
        }
        const planned = plan.shift(), id = planned ?? ids[Math.floor(rnd() * ids.length)];
        last = id;
        for (let n = 1 + Math.floor(rnd() * 4); n--;) { use(id); run(0.3); clock += 0.3; }
        const w = planned ? 2 + rnd() * 2 : 1 + rnd() * 4; run(w); clock += w;
      }
      delete room.friends.toyFound; delete room.friends.hint;
      child[name] = { minutes: Math.round(clock / 60), toysFound: found, roomsFinished: rooms - before, hints };
    }
    // 5. hammering on one thing must still make it happen
    if (room.phase !== 'play') { finishRoom(); } room.begin(); run(1);
    for (const id of ids.filter((q) => q !== 'isaac' && q !== 'annabelle')) {
      let hits = 0; const c0 = room.context.bind(room); room.context = (o, a, h) => c0(o, a, () => { if (o.id === id) hits++; h(); });
      for (let i = 0; i < 60; i++) { use(id); run(0.25); }
      room.context = c0;
      if (!hits && room.phase === 'play') problems.push('hammering ' + id + ' never works');
    }
    }
    if (part !== 'taps') {
    // 6. everything a helper can do, tapped impatiently, puts itself back afterwards
    room.begin(); run(1);
    for (const o of room.objects.values()) for (const who of Object.keys(o.data.help ?? {})) {
      if (room.phase !== 'play') { finishRoom(); room.begin(); run(1); }
      const h = room.friends[who + 'H']; let done = false;
      use(who); run(0.5);
      for (let i = 0; i < 80 && !done; i++) { use(o.id); run(0.25); if (h.committed && h.worksOn(o.id)) done = true; }
      if (!done) problems.push(`${who} never helped with ${o.id}`);
      run(14); team();
      if (o.data.id !== 'pouffe' && (Math.abs(o.x - o.data.at[0]) > 1 || Math.abs(o.y - o.data.at[1]) > 1)) problems.push(o.id + ' not put back');
    }
    // 7. a hint after 45 seconds with nothing found, where it can be seen
    room.begin(); run(44); if (room.isaac.playing === 'point') problems.push('hint too early');
    let pointed = false; for (let i = 0; i < 60 * 14 && !pointed; i++) { room.step(1 / 60); pointed = room.isaac.playing === 'point'; }
    if (!pointed) problems.push('no hint'); else { const v = room.view(); if (room.isaac.x < v.left || room.isaac.x > v.right) problems.push('hint out of sight'); }
    // 8. the hoover: never in the first minute, startles her, is switched off, wakes, and leaves
    room.begin(); for (let i = 0; i < 3600; i++) { room.step(1 / 60); if (room.hoover.here) { problems.push('hoover too early'); break; } }
    let came = false; for (let i = 0; i < 60 * 80 && !came; i++) { room.step(1 / 60); came = room.hoover.here; } if (!came) problems.push('hoover never came');
    room.begin(); run(1); room.request({ kind: 'goTo', x: 2700, y: 1100 }, 0, 0); run(5);
    room.hoover.enter(room.view(), rnd);
    let puffed = false; for (let i = 0; i < 60 * 12 && !puffed; i++) { room.step(1 / 60); puffed = room.matilda.playing === 'puff'; }
    if (!puffed) problems.push('hoover did not startle her');
    run(3.5); if (room.mover.surface?.id === 'floor') problems.push('she did not get to safety'); sane('after hoover');
    if (room.hoover.here) { use('hoover'); run(9); if (room.hoover.state !== 'off') problems.push('Isaac did not switch it off: ' + room.hoover.state); }
    run(75); if (room.hoover.here) problems.push('hoover never left');
    }
    return { child, problems, times, layouts, taps, rooms, children: room.children.length };
  }, [seed, part]);
  bad += report.problems.length + errors.length;
  console.log('seed', seed, JSON.stringify({ problems: [...new Set(report.problems)].slice(0, 12), errors: errors.slice(0, 3), taps: report.taps, child: report.child }));
  if (seed === seeds[0]) console.log(report.times, report.layouts);
}));
await b.close();
console.log(bad ? `${bad} problems` : 'all good');
