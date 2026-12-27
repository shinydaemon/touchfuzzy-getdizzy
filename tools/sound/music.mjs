// Three original tunes. Each is written out as notes, so they are easy to change.
import { SR, filter, gain, make, mix, noise, pluck, reseed, room, string, struck, tone, write } from './synth.mjs';

const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (n) => { const [, l, s, o] = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * 2 ** ((STEP[l] + (s === '#' ? 1 : s === 'b' ? -1 : 0) + (Number(o) + 1) * 12 - 69) / 12); };
/** "A4 1 C5 .5 - 1": note, then length in beats. - is a rest. */
const line = (text, at = 0) => { const w = text.trim().split(/[\s|]+/), out = []; for (let i = 0; i < w.length; i += 2) { const b = Number(w[i + 1]); if (w[i] !== '-') out.push([w[i], at, b]); at += b; } return out; };

const celesta = (f, s) => struck(Math.min(2.2, s + 1.2), f, [[1, 1, 0.75], [2, 0.18, 0.4], [4.01, 0.16, 0.16], [6.2, 0.05, 0.06]], 0.003);
const musicBox = (f) => struck(2.6, f, [[1, 1, 0.95], [2.76, 0.12, 0.25], [5.4, 0.07, 0.1]], 0.002);
const pizz = (f) => filter(string(1.1, f, 0.34, 0.985), 'low', Math.min(3200, f * 7));
const bass = (f) => mix([filter(string(1.3, f, 0.22, 0.993), 'low', 700)], [tone(0.8, f, pluck(0.008, 0.28), [1, 0.25]), 0, 0.5]);
const clarinet = (f, s) => tone(s + 0.12, (t) => f * (1 + Math.sin(t * 32) * 0.004 * Math.min(1, t * 3)), (t) => Math.min(1, t / 0.05, Math.max(0, s + 0.1 - t) / 0.1) * 0.8, [1, 0.04, 0.42, 0.05, 0.2, 0.03, 0.08]);
const pad = (f, s) => filter(tone(s + 0.5, (t) => f * (1 + Math.sin(t * 27) * 0.002), (t) => Math.min(1, t / 0.4, Math.max(0, s + 0.5 - t) / 0.5), [1, 0.35, 0.18, 0.08]), 'low', 1300);

/** Puts notes on a stereo stage, wraps the last echoes round to the start, and writes the file. */
function perform(name, beat, beats, tracks, wet) {
  const len = Math.round(beats * beat * SR), left = new Float32Array(len + 4 * SR), right = new Float32Array(len + 4 * SR);
  for (const { play, notes, vol, pan = 0, loose = 0.008 } of tracks) for (const [n, at, b] of notes) {
    const s = play(hz(n), b * beat), o = Math.max(0, Math.round((at * beat + (Math.sin(at * 91.7) * 0.5 + 0.5) * loose) * SR)), v = vol * (0.9 + 0.1 * Math.cos(at * 57.1)) * (at % 1 ? 0.86 : 1);
    for (let i = 0; i < s.length; i++) { left[o + i] += s[i] * v * Math.sqrt(0.5 - pan / 2); right[o + i] += s[i] * v * Math.sqrt(0.5 + pan / 2); }
  }
  const sides = [left, right].map((b, k) => { const w = room(b, wet, k ? 1.07 : 1, 0.6), out = w.slice(0, len); for (let i = len; i < w.length; i++) out[(i - len) % len] += w[i]; return out; });
  // A little extra at the end, a copy of the beginning, lets the game overlap the join.
  const joined = sides.map((s) => { const x = new Float32Array(len + Math.round(0.5 * SR)); x.set(s); x.set(s.subarray(0, x.length - len), len); return x; });
  write(name, joined, { db: -20, rate: '96k' });
  return len / SR;
}

const CH = { F: 'F2 A3 C4 F4', Dm: 'D2 A3 D4 F4', Gm: 'G2 Bb3 D4 G4', C7: 'C2 Bb3 C4 E4', Bb: 'Bb2 Bb3 D4 F4', Am: 'A2 A3 C4 E4', G: 'G2 B3 D4 G4', Em: 'E2 B3 E4 G4', AmH: 'A2 C4 E4 A4', D7: 'D2 C4 D4 F#4', C: 'C3 C4 E4 G4', Cl: 'C3 G3 C4 E4', Fl: 'F2 A3 C4 F4', Gl: 'G2 B3 D4 G4', Aml: 'A2 A3 C4 E4' };
const FIFTH = { F2: 'C3', D2: 'A2', G2: 'D3', C2: 'G2', Bb2: 'F2', A2: 'E2', E2: 'B2', C3: 'G2' };

export function music() {
  reseed(5);
  // ---- living room: unhurried, padding about ----------------------------------------------
  {
    const A = line('A4 1 C5 1 F5 1.5 E5 .5 | D5 1 A4 1 D5 2 | Bb4 1 D5 1 G5 1.5 F5 .5 | E5 1 C5 1 E5 2 | F5 1 E5 .5 D5 .5 C5 1 A4 1 | Bb4 1 D5 1 F5 2 | E5 1 G5 .5 F5 .5 E5 1 C5 1 | F5 3 - 1');
    const B = line('D5 1.5 F5 .5 Bb5 1 A5 1 | A5 1 G5 .5 F5 .5 C5 2 | Bb4 1.5 D5 .5 G5 1 F5 1 | E5 1 D5 .5 E5 .5 G5 2 | F5 1 D5 1 Bb4 1 D5 1 | C5 1 E5 1 D5 1 A4 1 | Bb4 1 D5 1 E5 1 G5 1 | F5 3 - 1');
    const answers = line('- 6 A5 .5 F5 .5 D5 1 | - 6 G5 .5 E5 .5 C5 1 | - 6 F5 .5 D5 .5 Bb4 1 | - 4 C5 .5 F5 .5 A5 1 - 2');
    const cA = ['F', 'Dm', 'Gm', 'C7', 'F', 'Bb', 'C7', 'F'], cB = ['Bb', 'F', 'Gm', 'C7', 'Bb', 'Am/Dm', 'Gm/C7', 'F'];
    const bars = [...cA, ...cA, ...cB, ...cA], shift = (n, bar) => n.map(([a, t, b]) => [a, t + bar * 4, b]);
    const low = [], mid = [], soft = [];
    bars.forEach((c, i) => {
      const [one, two = one] = c.split('/').map((x) => CH[x].split(' '));
      low.push([one[0], i * 4, 1], [two === one ? FIFTH[one[0]] : two[0], i * 4 + 2, 1]);
      for (const [ch, b] of [[one, 1], [two, 3]]) ch.slice(1).forEach((n, k) => mid.push([n, i * 4 + b + k * 0.02, 0.5]));
      if (i >= 16) one.slice(1, 3).forEach((n) => soft.push([n, i * 4, 4]));
    });
    perform('music/living_room', 60 / 92, bars.length * 4, [
      { play: celesta, notes: [...A, ...shift(answers, 8), ...shift(B, 16)], vol: 0.5, pan: 0.15 },
      { play: clarinet, notes: shift(A, 24).map(([n, t, b]) => [n.replace(/\d/, (d) => d - 1), t, b * 0.92]), vol: 0.3, pan: -0.15 },
      { play: celesta, notes: shift(answers, 24), vol: 0.26, pan: 0.35 },
      { play: pizz, notes: mid, vol: 0.34, pan: -0.3 }, { play: bass, notes: low, vol: 0.8 }, { play: pad, notes: soft, vol: 0.1, pan: 0.2 },
    ], 0.3);
  }
  // ---- home: a little waltz ------------------------------------------------------------------
  {
    const A = line('B4 1 D5 1 G5 1 | F#5 .5 G5 .5 E5 2 | C5 1 E5 1 A5 1 | G5 .5 A5 .5 F#5 2 | B5 1 A5 1 G5 1 | E5 1 G5 1 C6 1 | B5 .5 A5 .5 F#5 1 A5 1 | G5 2 - 1');
    const B = line('E5 2 G5 1 | D5 2 B4 1 | C5 1 D5 1 E5 1 | F#5 2 A5 1 | G5 2 E5 1 | G5 1 F#5 1 E5 1 | D5 1 F#5 1 A5 1 | G5 2 - 1');
    const cA = ['G', 'Em', 'AmH', 'D7', 'G', 'C', 'D7', 'G'], cB = ['C', 'G', 'AmH', 'D7', 'C', 'Em', 'D7', 'G'], bars = [...cA, ...cB, ...cA, ...cB];
    const shift = (n, bar) => n.map(([a, t, b]) => [a, t + bar * 3, b]), low = [], mid = [];
    bars.forEach((c, i) => { const ch = CH[c].split(' '); low.push([ch[0], i * 3, 1]); for (const b of [1, 2]) ch.slice(1).forEach((n, k) => mid.push([n, i * 3 + b + k * 0.015, 0.4])); });
    perform('music/home', 60 / 126, bars.length * 3, [
      { play: celesta, notes: [...A, ...shift(B, 8), ...shift(A, 16)], vol: 0.5, pan: 0.1 },
      { play: clarinet, notes: [...shift(B, 24), ...shift(A, 16)].map(([n, t, b]) => [n.replace(/\d/, (d) => d - 1), t, b * 0.9]), vol: 0.26, pan: -0.2 },
      { play: pizz, notes: mid, vol: 0.34, pan: -0.25 }, { play: bass, notes: low, vol: 0.85 },
    ], 0.28);
  }
  // ---- bedtime ---------------------------------------------------------------------------------
  {
    const A = line('G5 2 E5 1 | C5 2 E5 1 | F5 1 E5 1 D5 1 | D5 2 G4 1 | G5 2 E5 1 | A5 2 F5 1 | G5 1 F5 1 D5 1 | C5 3');
    const bars = ['Cl', 'Aml', 'Fl', 'Gl', 'Cl', 'Fl', 'Gl', 'Cl'], both = [...bars, ...bars], arp = [], hum = [];
    both.forEach((c, i) => { const ch = CH[c].split(' '); [ch[1], ch[2], ch[3]].forEach((n, k) => arp.push([n, i * 3 + k, 1])); hum.push([ch[0].replace('2', '3'), i * 3, 3], [ch[2], i * 3, 3]); });
    perform('music/bedtime', 60 / 72, both.length * 3, [
      { play: musicBox, notes: [...A, ...A.map(([n, t, b]) => [n, t + 24, b])], vol: 0.5, pan: 0.1, loose: 0.02 },
      { play: musicBox, notes: arp, vol: 0.2, pan: -0.2, loose: 0.03 }, { play: pad, notes: hum, vol: 0.13 },
    ], 0.45);
  }
}
