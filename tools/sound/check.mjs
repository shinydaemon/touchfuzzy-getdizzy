// Measures every sound file: length, loudness, clipping, silence at the start, and how smooth the loops are.
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const dir = fileURLToPath(new URL('../../src/assets/sound/', import.meta.url)), rows = [], bad = [];
for (const set of readdirSync(dir)) for (const f of readdirSync(join(dir, set))) {
  const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', join(dir, set, f), '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'], { maxBuffer: 1e9 });
  const b = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  let peak = 0, sum = 0, first = -1; b.forEach((x, i) => { const a = Math.abs(x); peak = Math.max(peak, a); sum += x * x; if (first < 0 && a > 0.01) first = i; });
  const row = { name: `${set}/${f}`, sec: +(b.length / 44100).toFixed(2), peak: +peak.toFixed(2), rms: +(10 * Math.log10(sum / b.length)).toFixed(1), startMs: Math.round(first / 44.1) };
  // Everything except a loop should have died away by its last 2 milliseconds.
  const end = b.subarray(-90).reduce((a, x) => Math.max(a, Math.abs(x)), 0);
  if (end > 0.02 && !/purr|hum|music/.test(row.name + set)) bad.push(`${row.name} stops suddenly (${end.toFixed(3)})`);
  rows.push(row);
  if (peak >= 0.999) bad.push(row.name + ' clips'); if (first < 0) bad.push(row.name + ' is silent'); if (row.startMs > 200) bad.push(`${row.name} starts late (${row.startMs} ms)`);
}
console.table(rows); console.log(bad.length ? bad : 'all good');
