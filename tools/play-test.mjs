// Plays the real game at high speed and checks nothing can go wrong. Needs the dev server.
// node tools/play-test.mjs seed [seed...]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const seeds = process.argv.slice(2).map(Number);
const b = await chromium.launch();
let bad = 0;
await Promise.all(seeds.map(async (seed) => {
  const p = await b.newPage({ viewport: { width: 320, height: 200 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.stack.slice(0, 300)));
  await p.goto('http://localhost:5173/?seed=' + seed);
  await p.waitForSelector('#stage.ready', { timeout: 50000 });
  const report = await p.evaluate((seed) => {
    room.manual = true;
    let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const run = (sec) => { for (let i = 0; i < sec * 60; i++) room.step(1 / 60); };
    const problems = [], times = {};
    const sane = (when) => {
      const { mover: m, matilda: c } = room;
      const say = (t) => problems.push(`${when}: ${t}`);
      if (![c.x, c.y].every(Number.isFinite)) say('lost position');
      if (c.x < 100 || c.x > 5120) say('outside room x=' + c.x);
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
    const use = (id) => room.request({ kind: 'use', object: id }, 0, 0);
    // 1. every object, twice
    const ids = [...room.objects.keys(), 'isaac'];
    const finishRoom = () => { let g = 0; while (room.phase !== 'asleep' && g++ < 200) run(0.5); if (room.phase !== 'asleep') problems.push('never fell asleep'); };
    for (const id of [...ids, ...ids]) {
      if (room.phase !== 'play') { finishRoom(); room.request({ kind: 'goTo', x: 0, y: 0 }, 0, 0); run(2); }
      use(id); let t = 0;
      room.step(1 / 60);
      while ((room.order || room.pending) && t < 40) { room.step(1 / 60); t += 1 / 60; }
      if (t >= 40) problems.push(id + ' never finished');
      times[id] = Math.round(t * 10) / 10;
      sane('after ' + id);
    }
    // 2. three rooms from start to finish, following the puzzles
    const layouts = [], taps = [];
    for (let round = 0; round < 3; round++) {
      if (room.phase !== 'play') { finishRoom(); room.request({ kind: 'goTo', x: 0, y: 0 }, 0, 0); }
      room.begin(); run(1);
      layouts.push(room.puzzles.hidden.map((h) => h.place.object + ':' + h.toy).join(' '));
      let n = 0;
      while (!room.puzzles.complete && n++ < 40) {
        const h = room.puzzles.hidden.find((q) => !q.found);
        use(h.place.steps[h.done].object);
        room.step(1 / 60); let g = 0; while ((room.order || room.pending) && g++ < 2400) room.step(1 / 60);
      }
      taps.push(n);
      if (!room.puzzles.complete) problems.push('round not completable');
      finishRoom();
    }
    // 3. an impatient child: hundreds of taps anywhere, at any moment
    room.request({ kind: 'goTo', x: 0, y: 0 }, 0, 0); run(2);
    let rooms = 0; const begin = room.begin.bind(room); room.begin = () => { rooms++; begin(); };
    for (let i = 0; i < 700; i++) {
      const pick = rnd();
      if (pick < 0.6) use(ids[Math.floor(rnd() * ids.length)]);
      else room.request({ kind: 'goTo', x: rnd() * 5200, y: rnd() * 1200 }, 0, 0);
      run(rnd() < 0.5 ? rnd() * 0.5 : rnd() * 3);
      if (i % 25 === 24) { let g = 0; while ((room.order || room.pending || room.phase === 'ending') && g++ < 3000) room.step(1 / 60); sane('monkey ' + i); }
    }
    // 4. a real child: a tap every couple of seconds, often the same thing several times over
    let found = 0; const adv = room.advance.bind(room); room.advance = (h) => { const r = adv(h); if (r) found++; return r; };
    room.begin(); const before = rooms; let clock = 0;
    for (let i = 0; i < 260; i++) {
      const id = ids[Math.floor(rnd() * ids.length)];
      for (let n = 1 + Math.floor(rnd() * 4); n--;) { use(id); run(0.3); clock += 0.3; }
      const w = 1 + rnd() * 4; run(w); clock += w;
    }
    const child = { minutes: Math.round(clock / 60), toysFound: found, roomsFinished: rooms - before };
    // 5. hammering on one thing must still make it happen
    if (room.phase !== 'play') { finishRoom(); } room.begin(); run(1);
    for (const id of ids.filter((q) => q !== 'isaac')) {
      let hits = 0; const c0 = room.context.bind(room); room.context = (o, a, h) => c0(o, a, () => { if (o.id === id) hits++; h(); });
      for (let i = 0; i < 60; i++) { use(id); run(0.25); }
      room.context = c0;
      if (!hits && room.phase === 'play') problems.push('hammering ' + id + ' never works');
    }
    return { child, problems, times, layouts, taps, rooms, children: room.children.length };
  }, seed);
  bad += report.problems.length + errors.length;
  console.log('seed', seed, JSON.stringify({ problems: [...new Set(report.problems)].slice(0, 12), errors: errors.slice(0, 3), taps: report.taps, child: report.child }));
  if (seed === seeds[0]) console.log(report.times, report.layouts);
}));
await b.close();
console.log(bad ? `${bad} problems` : 'all good');
