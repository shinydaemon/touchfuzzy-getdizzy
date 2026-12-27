// Contact sheet of every part, for a quick visual check: node tools/art/sheet.mjs out.png matilda
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, set] = process.argv.slice(2);
const dir = new URL(`../../src/assets/art/${set}/`, import.meta.url);
const html = `<body style="margin:0;background:#fdeacb;font:14px sans-serif;display:flex;flex-wrap:wrap;gap:8px">` + readdirSync(dir).map((f) => `<figure style="margin:4px;zoom:.6;outline:1px dashed #c96">${`<img src="data:image/svg+xml;base64,${readFileSync(new URL(f, dir)).toString('base64')}">`}<figcaption>${f}</figcaption></figure>`).join('');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2000, height: 1000 } });
await p.setContent(html); await p.screenshot({ path: out, fullPage: true }); await b.close();
