// Checks the home screen, the two buttons, saving, pausing and real sound output. Needs the dev server.
// node tools/home-test.mjs [play|save|sound]...   (parts can run side by side)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const parts = process.argv.slice(2).length ? process.argv.slice(2) : ['play', 'save', 'sound'];
const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
let bad = 0;
const open = async (setup, query = '?seed=5') => {
  const c = await b.newContext({ viewport: { width: 640, height: 400 } }), p = await c.newPage(), errors = [];
  p.on('pageerror', (e) => errors.push(e.stack.slice(0, 300)));
  if (setup) await p.addInitScript(setup);
  const load = async () => { await p.goto('http://localhost:5173/' + query); await settled(p); };
  await load();
  return { p, errors, load };
};
const settled = async (p) => { await p.waitForSelector('#stage.ready', { timeout: 60000 }); await p.waitForFunction(() => !hud.moving, null, { timeout: 60000 }); };
const check = (name, ok, extra = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', name, extra); };
/** Click a place on the home screen, in its own units. */
const tapHome = async (p, x, y) => p.mouse.click(320 + (x - 960) / 3, 200 + (y - 600) / 3);
const at = (p) => p.evaluate(() => hud.at);

const jobs = {
  async play() {
    const { p, errors } = await open(() => localStorage.setItem('matilda', JSON.stringify({ version: 1, basket: ['mouse', 'fish', 'bell_ball', 'feather', 'spring'] })));
    const report = await p.evaluate(() => {
      home.manual = true; home.visit = () => {};
      let s = 77; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), problems = [], heard = {}; let log = [];
      sound.onPlay = (n) => log.push(n);
      const run = (sec) => { for (let i = 0; i < sec * 60; i++) home.step(1 / 60); };
      const use = (id) => home.request({ kind: 'use', object: id }, 500, 500);
      const calm = (when) => {
        let t = 0; while ((home.order || home.pending || home.toys.some((q) => q.out || q.busy)) && t++ < 60 * 40) home.step(1 / 60);
        if (t >= 2400) problems.push(when + ': never settled');
        const m = home.matilda;
        if (Math.abs(m.y - 1112) > 1 || m.x < 140 || m.x > 1120) problems.push(`${when}: Matilda at ${m.x},${m.y}`);
        if (m.timeScale !== 1 || Math.abs(m.root.rotation) > 0.001 || home.mover.airborne) problems.push(when + ': odd pose');
        for (const q of home.toys) if (Math.hypot(q.x - q.slot.x, q.y - q.slot.y) > 1) problems.push(`${when}: ${q.name} not back in the basket`);
      };
      const ids = home.targets().map((t) => t.id), times = {};
      for (const id of ids) { log = []; use(id); let t = 0; while ((home.order || home.pending) && t < 40) { home.step(1 / 60); t += 1 / 60; } times[id] = +t.toFixed(1); heard[id] = [...new Set(log.filter((n) => n !== 'tap'))].join(' '); if (!heard[id]) problems.push(id + ' is silent'); calm(id); }
      for (let i = 0; i < 900; i++) {
        rnd() < 0.75 ? use(ids[Math.floor(rnd() * ids.length)]) : home.request({ kind: 'goTo', x: rnd() * 1920, y: rnd() * 1200 }, 9, 9);
        run(rnd() < 0.5 ? rnd() * 0.4 : rnd() * 3);
        for (const q of home.toys) if (!(q.x > -100 && q.x < 2000)) problems.push(q.name + ' lost');
        if (i % 30 === 29) calm('monkey ' + i);
      }
      const boxes = home.targets(), small = boxes.filter((t) => Math.min(t.width, t.height) < 118).map((t) => t.id);
      return { problems: [...new Set(problems)], heard, times, small };
    });
    check('home: every tap, 900 random taps', !report.problems.length, JSON.stringify(report.problems.slice(0, 6)));
    check('home: tap areas big enough', !report.small.length, report.small.join());
    console.log(report.heard, report.times);
    check('no errors', !errors.length, errors.join());
  },
  async save() {
    const { p, errors, load } = await open();
    check('starts at home, empty basket', await p.evaluate(() => hud.at === 'home' && home.toys.length === 0));
    await tapHome(p, 1060, 600); await settled(p);
    check('tapping the living room goes there', (await at(p)) === 'living_room');
    const x0 = await p.evaluate(() => { room.manual = true; for (let i = 0; i < 60; i++) room.step(1 / 60); return room.mover.x; });
    // buttons: real clicks, which must not reach the room underneath
    await p.evaluate(() => { window.asked = 0; const r = room.request.bind(room); room.request = (...a) => { asked++; r(...a); }; });
    await p.mouse.click(640 - 31, 31);
    check('sound button turns sound off', await p.evaluate(() => !save.sound && !sound.on));
    check('and does not reach the room', (await p.evaluate(() => asked)) === 0);
    await p.mouse.click(400, 300); check('a tap in the room does', (await p.evaluate(() => asked)) === 1);
    // find two toys, leave the page, come back
    const before = await p.evaluate(() => { const h = room.puzzles.hidden; room.helped(h[1]); room.helped(h[3]); return { ...save.progress('living_room'), basket: [...save.basket] }; });
    check('two toys saved at once', before.basket.length === 2);
    await load();
    check('after a restart: toys in the basket, sound still off', await p.evaluate(() => home.toys.length === 2 && !save.sound));
    await tapHome(p, 1060, 600); await settled(p);
    const after = await p.evaluate(() => { room.manual = true; return { now: room.puzzles.progress, landed: room.landed.size }; });
    check('and the room is as it was', JSON.stringify(after.now) === JSON.stringify({ places: before.places, toys: before.toys, found: before.found }) && after.landed === 2);
    // home and back keeps her place
    const x1 = await p.evaluate(() => { room.request({ kind: 'goTo', x: 3000, y: 1100 }, 0, 0); for (let i = 0; i < 400; i++) room.step(1 / 60); return room.mover.x; });
    await p.mouse.click(31, 31); await settled(p);
    check('home button goes home', (await at(p)) === 'home');
    await tapHome(p, 1060, 600); await settled(p);
    check('back in the room, just where she was', Math.abs((await p.evaluate(() => room.mover.x)) - x1) < 1);
    // finish
    const last = await p.evaluate(() => { room.puzzles.hidden.forEach((h) => h.found || room.helped(h)); let n = 0; while (room.phase !== 'asleep' && n++ < 4000) room.step(1 / 60); return { phase: room.phase, saved: save.progress('living_room'), done: save.finished('living_room'), basket: save.basket.length }; });
    check('finished', last.phase === 'asleep' && last.saved === null && last.done === 1 && last.basket === 5, JSON.stringify(last));
    await p.mouse.click(400, 300); await settled(p);
    check('a tap while she sleeps goes home', (await at(p)) === 'home');
    await p.evaluate(() => { home.manual = true; for (let i = 0; i < 400; i++) home.step(1 / 60); });
    check('five toys in the basket', await p.evaluate(() => home.toys.length === 5 && home.toys.every((t) => !t.busy && Math.abs(t.y - t.slot.y) < 1)));
    await p.evaluate(() => { home.manual = false; });
    await tapHome(p, 1060, 600); await settled(p);
    const again = await p.evaluate(() => ({ phase: room.phase, found: room.puzzles.foundCount, basket: save.basket.length }));
    check('the room starts afresh, basket kept', again.phase === 'play' && again.found === 0 && again.basket === 5, JSON.stringify(again));
    // leaving in the middle of the ending
    await p.evaluate(() => { room.puzzles.hidden.forEach((h) => room.helped(h)); for (let i = 0; i < 300; i++) room.step(1 / 60); });
    const mid = await p.evaluate(() => room.phase);
    await p.mouse.click(31, 31); await settled(p); await tapHome(p, 1060, 600); await settled(p);
    check('leaving mid-ending is safe', mid === 'ending' && (await p.evaluate(() => room.phase === 'play' && room.puzzles.foundCount === 0)));
    // put down and picked up
    await p.evaluate(() => { room.manual = false; });
    const away = (h) => p.evaluate((h) => { Object.defineProperty(document, 'hidden', { value: h, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, h);
    await away(true); const c0 = await p.evaluate(() => room.clock); await p.waitForTimeout(700); const c1 = await p.evaluate(() => room.clock);
    await away(false); await p.waitForTimeout(700); const c2 = await p.evaluate(() => room.clock);
    check('stops in the background, carries on after', c1 === c0 && c2 > c1, [c0, c1, c2].map((n) => n.toFixed(2)).join(' '));
    check('no errors', !errors.length, errors.join());
    for (const [name, setup] of [['nonsense saved', () => localStorage.setItem('matilda', '{"version":1,"basket":7,"rooms":{"living_room":{"places":1}}}')], ['no storage at all', () => Object.defineProperty(window, 'localStorage', { get() { throw new Error('no'); } })]]) {
      const q = await open(setup); await tapHome(q.p, 1060, 600); await settled(q.p);
      check(name + ': still plays', (await at(q.p)) === 'living_room' && !q.errors.length, q.errors.join());
    }
  },
  async sound() {
    const { p, errors } = await open();
    await p.mouse.click(100, 380); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const ctx = sound.ctx, tap = ctx.createAnalyser(); tap.fftSize = 32768; sound.master.connect(tap);
      const level = async (ms) => { await new Promise((r) => setTimeout(r, ms)); const d = new Float32Array(tap.fftSize); tap.getFloatTimeDomainData(d); return +Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length).toFixed(4); };
      const out = { state: ctx.state, effects: [...sound.buffers.keys()].filter((k) => k.startsWith('fx')).length, wanted: sound.names.filter((k) => k.startsWith('fx')).length, music: await level(900) };
      sound.setOn(false); out.muted = await level(1100); sound.setOn(true); out.back = await level(1100);
      // does the end of each tune run straight into its beginning?
      const lengths = { home: 96 * 60 / 126, living_room: 128 * 60 / 92, bedtime: 40 };
      out.joins = {};
      for (const [name, len] of Object.entries(lengths)) {
        sound.setTune(name === 'bedtime' ? 'bedtime' : name); let buf; for (let i = 0; i < 80 && !(buf = sound.buffers.get('music/' + name)); i++) await new Promise((r) => setTimeout(r, 100));
        const d = buf.getChannelData(0), n = Math.round(len * buf.sampleRate), w = Math.round(0.4 * buf.sampleRate); let ab = 0, aa = 0, bb = 0;
        for (let i = 2000; i < w; i++) { ab += d[i] * d[n + i]; aa += d[i] ** 2; bb += d[n + i] ** 2; }
        out.joins[name] = { seconds: +buf.duration.toFixed(3), wanted: +(len + 0.5).toFixed(3), match: +(ab / Math.sqrt(aa * bb)).toFixed(3) };
      }
      out.loops = {};
      for (const k of ['purr', 'hoover_hum']) { const b = sound.buffers.get('fx/' + k), d = b.getChannelData(0); let first = 0; while (Math.abs(d[first]) < 0.002) first++; let last = d.length - 1; while (Math.abs(d[last]) < 0.002) last--; out.loops[k] = { sec: +b.duration.toFixed(3), quietStart: +(first / b.sampleRate).toFixed(4), quietEnd: +((d.length - last) / b.sampleRate).toFixed(4) }; }
      return out;
    });
    console.log(JSON.stringify(r));
    check('sound is running after the first tap', r.state === 'running'); check('every effect decoded', r.effects === r.wanted, `${r.effects}/${r.wanted}`);
    check('music can be heard, muted, and heard again', r.music > 0.003 && r.muted < 0.0005 && r.back > 0.003);
    check('tunes join up', Object.values(r.joins).every((j) => j.match > 0.95));
    check('no errors', !errors.length, errors.join());
  },
};
await Promise.all(parts.map((k) => jobs[k]()));
await b.close();
console.log(bad ? `${bad} problems` : 'all good');
