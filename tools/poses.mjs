// Pose sheet: steps the real game code to exact moments and photographs them.
// Needs the dev server. node tools/poses.mjs out.png matilda idle:0 walk:0.1,0.2 ...
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, who, ...jobs] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 640, height: who === 'matilda' ? 840 : 1100 } });
p.on('console', (m) => m.type() === 'error' && console.log('page:', m.text()));
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto('http://localhost:5173/characters.html');
await p.waitForSelector('#stage.ready', { timeout: 30000 });
await p.evaluate((w) => { scene.manual = true; scene.show(w); }, process.env.VIEW || who);
const shots = [];
for (const job of jobs) {
  const [name, times] = job.split(':');
  await p.evaluate(([w, n]) => { scene[{ matilda: 'playMatilda', isaac: 'playIsaac', annabelle: 'playAnnabelle' }[w]](n); for (let i = 0; i < 40; i++) scene.frame(1); }, [who, name]);
  let t = 0;
  for (const at of times.split(',').map(Number)) {
    await p.evaluate(async (d) => { const n = Math.max(1, Math.round(d * 60)); for (let i = 0; i < n; i++) scene.step(d / n); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, at - t || 0.0001);
    t = at;
    shots.push([`${name} ${at}s`, (await p.locator('#stage').screenshot()).toString('base64')]);
  }
}
await p.setViewportSize({ width: 1640, height: 900 });
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;font:14px sans-serif">${shots.map(([n, d]) => `<figure style="margin:0"><img width="100%" src="data:image/png;base64,${d}"><figcaption>${n}</figcaption></figure>`).join('')}`);
await p.screenshot({ path: out, fullPage: true });
await b.close();
