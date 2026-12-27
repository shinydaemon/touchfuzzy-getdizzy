// Opens the built test page from disk with the network off, presses every button at several sizes, reports errors and frame rate.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2];
const sizes = { tablet: [1280, 800, true], phone: [400, 800, true], pane: [720, 900, false] };
const b = await chromium.launch();
await Promise.all(Object.entries(sizes).map(async ([name, [width, height, hasTouch]]) => {
  const c = await b.newContext({ viewport: { width, height }, hasTouch, offline: true });
  const p = await c.newPage(); const errors = [];
  p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto('file://' + resolve('dist-characters/characters.html'));
  await p.waitForSelector('#stage.ready', { timeout: 40000 });
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/page-${name}.png` });
  let pressed = 0;
  for (const btn of await p.locator('button').all()) {
    await btn.click(); await p.waitForTimeout(150);
    if (await btn.getAttribute('aria-pressed') === 'true') pressed++;
  }
  const s = await p.locator('#stage').boundingBox();
  hasTouch ? await p.touchscreen.tap(s.x + 60, s.y + 60) : await p.mouse.click(s.x + 60, s.y + 60);
  const fps = await p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); const f = () => (performance.now() - t > 1500 ? r(Math.round(n / 1.5)) : (n++, requestAnimationFrame(f))); f(); }));
  const wide = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(name, 'buttons ok', pressed, 'errors', errors, 'software-rendered fps', fps, 'sideways scroll', wide);
}));
await b.close();
