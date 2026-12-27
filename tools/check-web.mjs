// Opens the built game from disk with the network off, at several screen sizes, and plays with real touches.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2];
const sizes = { tablet: [1280, 800, 1.5], phone: [844, 390, 2], square: [1024, 768, 1], pane: [720, 900, 1] };
const b = await chromium.launch();
await Promise.all(Object.entries(sizes).map(async ([name, [width, height, deviceScaleFactor]]) => {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor, hasTouch: true, offline: true });
  const p = await c.newPage(), errors = [], asked = [];
  p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  p.on('request', (r) => /^https?:/.test(r.url()) && asked.push(r.url()));
  await p.goto('file://' + resolve('dist-web/index.html') + '?seed=3');
  await p.waitForSelector('#stage.ready', { timeout: 50000 });
  await p.waitForSelector('#stage[data-place=home]', { timeout: 50000 });
  await p.screenshot({ path: `${out}/web-${name}-1.png`, scale: 'css' });
  // into the living room, the way a finger would
  const zoom = Math.min(height / 1200, width / 1920);
  await p.touchscreen.tap(width / 2 + 100 * zoom, height / 2 + 20 * zoom);
  await p.waitForSelector('#stage[data-place=living_room]', { timeout: 50000 });
  await p.touchscreen.tap(width * 0.62, height * 0.6);
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${out}/web-${name}-2.png`, scale: 'css' });
  console.log(name, { errors, networkRequests: asked.length });
}));
await b.close();
