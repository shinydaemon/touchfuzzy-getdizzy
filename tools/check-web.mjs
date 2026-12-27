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
  await p.waitForTimeout(1500);
  await p.touchscreen.tap(width * 0.62, height * 0.6);
  await p.waitForTimeout(250);
  await p.screenshot({ path: `${out}/web-${name}-1.png`, scale: 'css' });
  await p.waitForTimeout(5000);
  await p.screenshot({ path: `${out}/web-${name}-2.png`, scale: 'css' });
  console.log(name, { errors, networkRequests: asked.length });
}));
await b.close();
