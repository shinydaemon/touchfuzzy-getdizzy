// Photographs a room. Needs the dev server.
// Also: "isaac>cupboard@0.5" (ask a helper, times after they start), "hint@1", "hoover@1" (it arrives), "wait@3" (nothing is tapped)
// node tools/room-shots.mjs out.png seed "camX" | "object@0.5,1.2" ...   (tap an object, then photograph at those times after she arrives)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, seed, ...jobs] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 960, height: 600 } });
p.on('console', (m) => m.type() === 'error' && console.log('page:', m.text()));
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto('http://localhost:5173/?room=living_room&seed=' + seed);
await p.waitForSelector('#stage.ready', { timeout: 40000 });
await p.waitForFunction(() => !hud.moving);
await p.evaluate(() => { room.manual = true; for (let i = 0; i < 60; i++) room.step(1 / 60); });
const shots = [];
const snap = async (label) => {
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  shots.push([label, (await p.screenshot({ type: 'jpeg', quality: 85 })).toString('base64')]);
};
for (const job of jobs) {
  if (/^\d+$/.test(job)) {
    await p.evaluate((x) => { room.camX = x; room.cameras.main.centerOn(x, 600); }, Number(job));
    await snap('x ' + job);
    continue;
  }
  const [id, times] = job.split('@');
  const ok = await p.evaluate((id) => {
    const until = (f) => { let n = 0; while (!f() && n++ < 1500) room.step(1 / 60); return n < 1500; };
    const tap = (o) => room.request({ kind: 'use', object: o }, 0, 0);
    if (id === 'wait') return true;
    if (id.includes('>')) {
      const [who, what] = id.split('>'), h = room.friends[who + 'H'];
      tap(who); for (let i = 0; i < 40; i++) room.step(1 / 60);
      tap(what); return until(() => h.committed);
    }
    if (id === 'bedtime') {
      room.puzzles.hidden.forEach((h) => { if (!h.found) room.helped(h); });
      return until(() => room.phase === 'asleep');
    }
    if (id === 'hint') { room.friends.stuck = 45; return until(() => room.isaac.playing === 'point'); }
    if (id === 'hoover') { room.hoover.enter(room.view(), () => 0); return until(() => room.matilda.playing === 'puff'); }
    room.request({ kind: 'use', object: id }, 0, 0);
    const m = room.mover, o = room[id] ?? room.objects.get(id);
    room.step(1 / 60);
    // run on until the reaction itself starts
    let n = 0;
    const started = () => !['walk', 'run', 'hop', 'idle'].includes(room.matilda.playing) || m.inside;
    while (!started() && n++ < 1500) room.step(1 / 60);
    return n < 1500 && !!o;
  }, id);
  if (!ok) console.log(id, 'never started');
  let t = 0;
  for (const at of times.split(',').map(Number)) {
    await p.evaluate((n) => { for (let i = 0; i < n; i++) room.step(1 / 60); }, Math.round((at - t) * 60));
    t = at;
    await snap(`${id} +${at}s`);
  }
  if (id !== 'bedtime') await p.evaluate(() => { for (let i = 0; i < 400; i++) room.step(1 / 60); });
}
await p.setViewportSize({ width: 1800, height: 900 });
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;font:14px sans-serif">${shots.map(([n, d]) => `<figure style="margin:0"><img width="100%" src="data:image/jpeg;base64,${d}"><figcaption>${n}</figcaption></figure>`).join('')}`);
await p.screenshot({ path: out, fullPage: true });
await b.close();
