// Photographs the home screen. Needs the dev server.
// node tools/home-shots.mjs out.png WIDTHxHEIGHT job...   jobs: look, wait@s, toy:mouse@0.5,1.5, basket@1, room:kitchen@0.2, matilda@0.8; put "empty" first for an empty basket
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, shape, ...jobs] = process.argv.slice(2), [width, height] = shape.split('x').map(Number);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width, height } }), shots = [];
p.on('console', (m) => m.type() === 'error' && console.log('page:', m.text())); p.on('pageerror', (e) => console.log('pageerror:', e.stack.slice(0, 400)));
if (jobs[0] === 'empty') jobs.shift();
else await p.addInitScript(() => localStorage.setItem('matilda', JSON.stringify({ version: 1, basket: ['mouse', 'fish', 'bell_ball', 'feather', 'spring'] })));
await p.goto('http://localhost:5173/');
await p.waitForSelector('#stage.ready', { timeout: 40000 });
await p.waitForFunction(() => !hud.moving);
await p.evaluate(() => { home.manual = true; });
for (const job of jobs) {
  const [id, times = '0'] = job.split('@');
  await p.evaluate((id) => { if (id !== 'look' && id !== 'wait') { const t = home.targets().find((q) => q.id === id); home.request({ kind: 'use', object: id }, t.left + t.width / 2, t.top + t.height / 2); } }, id);
  let t = 0;
  for (const at of times.split(',').map(Number)) {
    await p.evaluate((n) => { for (let i = 0; i < n; i++) home.step(1 / 60); }, Math.round((at - t) * 60)); t = at;
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    shots.push([`${id} +${at}s`, (await p.screenshot({ type: 'jpeg', quality: 88 })).toString('base64')]);
  }
  await p.evaluate(() => { for (let i = 0; i < 1200; i++) home.step(1 / 60); });
}
const cols = Math.min(3, shots.length);
await p.setViewportSize({ width: 1800, height: 900 });
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;font:14px sans-serif">${shots.map(([n, d]) => `<figure style="margin:0"><img width="100%" src="data:image/jpeg;base64,${d}"><figcaption>${n}</figcaption></figure>`).join('')}`);
await p.screenshot({ path: out, fullPage: true });
await b.close();
