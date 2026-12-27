// Every sound effect. The name is the file name.
import { SR, clamp, curve, filter, gain, loop, make, mix, noise, pluck, reseed, rnd, room, soft, string, struck, tone, voice, write } from './synth.mjs';

const WOOD = [[1, 1, 0.05], [2.7, 0.5, 0.025], [5.2, 0.25, 0.012]];
const GLASS = [[1, 1, 0.5], [2.32, 0.5, 0.3], [4.25, 0.3, 0.14], [6.63, 0.15, 0.07]];
const BELL = [[1, 1, 0.9], [2, 0.35, 0.5], [3.01, 0.2, 0.3], [4.2, 0.18, 0.18], [5.43, 0.1, 0.1]];
const hump = (len, a = 0.2, b = 0.3) => (t) => clamp(t / a, 0, 1) * clamp((len - t) / b, 0, 1);
const whoosh = (len, f0, f1, q = 1.6) => filter(noise(len, (t) => Math.sin((Math.PI * t) / len) ** 2), 'band', curve([0, f0], [len, f1]), q);
/** Lots of tiny sounds, scattered. */
const scatter = (n, len, f) => mix(...Array.from({ length: n }, (_, i) => [f(i), (i / n) * len + rnd() * (len / n), 0.4 + rnd() * 0.6]));
const thud = (f = 90, d = 0.09) => mix([tone(0.4, (t) => f * (1 + 1.2 * Math.exp(-t * 45)), pluck(0.002, d))], [filter(noise(0.08, pluck(0.001, 0.015)), 'low', 900), 0, 0.5]);
const chime = (...notes) => mix(...notes.map(([f, at, g = 1]) => [struck(1.6, f, BELL), at, g]));

export const effects = {
  // ---- the screen -----------------------------------------------------------------------
  tap: () => struck(0.12, 640, [[1, 1, 0.022], [2.4, 0.3, 0.01]]),
  button: () => mix([struck(0.3, 523, BELL)], [struck(0.4, 784, BELL), 0.07]),
  knock: () => mix([struck(0.2, 210, WOOD)], [struck(0.2, 200, WOOD), 0.17], [struck(0.25, 215, WOOD), 0.34]),

  // ---- toys -------------------------------------------------------------------------------
  toy_found: () => room(chime([523, 0], [659, 0.09], [784, 0.18], [1047, 0.27], [1319, 0.4, 0.7]), 0.3),
  toy_counted: () => room(chime([1047, 0], [1568, 0.08]), 0.25),
  all_found: () => room(chime([523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.54], [1047, 0.66], [1319, 0.78], [1568, 0.94], [2093, 1.1, 0.5]), 0.35),
  toy_mouse: () => mix(...[0, 0.17, 0.34].map((at, i) => [tone(0.13, curve([0, 1500 + i * 150], [0.05, 2500 + i * 100], [0.13, 1700]), hump(0.13, 0.02, 0.05), [1, 0.4, 0.2]), at])),
  toy_fish: () => mix([scatter(26, 0.5, () => filter(noise(0.03, pluck(0.001, 0.006)), 'high', 3200 + rnd() * 3000))], [tone(0.2, curve([0, 380], [0.18, 900]), hump(0.2, 0.02, 0.1)), 0.42, 0.7]),
  toy_bell_ball: () => mix(...Array.from({ length: 9 }, (_, i) => [struck(0.5, 2300 + (i % 3) * 370 + rnd() * 90, [[1, 1, 0.16], [1.51, 0.6, 0.1], [2.76, 0.3, 0.05]]), i * 0.085 + rnd() * 0.02, 1 - i * 0.07])),
  toy_feather: () => mix([whoosh(0.7, 900, 2600, 1.2)], [chime([1568, 0], [1760, 0.1], [2093, 0.2]), 0.2, 0.18]),
  toy_spring: () => mix(...[0, 0.24, 0.44].map((at, i) => [boing(260 + i * 60, 0.4 - i * 0.06), at, 1 - i * 0.2])),

  // ---- Matilda ------------------------------------------------------------------------------
  meow: () => voice(0.78, { pitch: curve([0, 480], [0.16, 690], [0.36, 720], [0.78, 430]), shape: [[0, 'm'], [0.09, 'i'], [0.3, 'a'], [0.52, 'o'], [0.78, 'u']], size: 1.45, env: hump(0.78, 0.05, 0.25), breath: 0.1 }),
  meow_ask: () => voice(0.6, { pitch: curve([0, 520], [0.2, 600], [0.6, 860]), shape: [[0, 'm'], [0.08, 'i'], [0.3, 'e'], [0.6, 'a']], size: 1.45, env: hump(0.6, 0.05, 0.16), breath: 0.1 }),
  meow_sad: () => voice(1.0, { pitch: curve([0, 560], [0.3, 640], [1, 360]), shape: [[0, 'm'], [0.12, 'i'], [0.45, 'a'], [1, 'u']], size: 1.45, env: hump(1, 0.08, 0.4), breath: 0.12 }),
  trill: () => gain(voice(0.42, { pitch: curve([0, 420], [0.42, 760]), shape: [[0, 'm'], [0.2, 'y'], [0.42, 'i']], size: 1.45, env: hump(0.42, 0.03, 0.1), breath: 0.06 }), (t) => 0.55 + 0.45 * Math.sin(t * Math.PI * 2 * 27)),
  puff: () => mix([filter(noise(0.6, (t) => Math.min(1, t / 0.02) * Math.exp(-t / 0.2)), 'band', curve([0, 5200], [0.6, 2600]), 0.8)], [voice(0.34, { pitch: curve([0, 700], [0.08, 1000], [0.34, 620]), shape: [[0, 'e'], [0.34, 'a']], size: 1.45, env: hump(0.34, 0.02, 0.2), breath: 0.35 }), 0, 0.8]),
  chatter: () => mix(...Array.from({ length: 9 }, (_, i) => [voice(0.06, { pitch: 640 + rnd() * 120, shape: [[0, 'e'], [0.06, 'a']], size: 1.45, env: hump(0.06, 0.008, 0.03), breath: 0.3 }), i * 0.095 + rnd() * 0.015, 0.7 + rnd() * 0.3])),
  sneeze: () => mix([voice(0.3, { pitch: curve([0, 480], [0.3, 640]), shape: [[0, 'y'], [0.3, 'a']], size: 1.45, env: (t) => (t / 0.3) ** 2 * clamp((0.3 - t) / 0.03, 0, 1), breath: 0.5 }), 0, 0.5], [filter(noise(0.28, pluck(0.004, 0.07)), 'band', curve([0, 3800], [0.28, 1800]), 0.9), 0.33], [voice(0.16, { pitch: curve([0, 900], [0.16, 560]), shape: [[0, 'i'], [0.16, 'u']], size: 1.45, env: hump(0.16, 0.01, 0.1), breath: 0.4 }), 0.34, 0.6]),
  purr: () => loop(purr(3.3), 0.3),
  hop: () => mix([whoosh(0.22, 500, 1500, 1.1)], [tone(0.16, curve([0, 300], [0.16, 620]), hump(0.16, 0.02, 0.1), [1, 0.2]), 0, 0.35]),
  land: () => thud(120, 0.05),
  swat: () => whoosh(0.2, 1800, 700, 1.3),

  // ---- people: friendly noises, no words --------------------------------------------------------
  isaac_hello: () => voice(0.46, { pitch: curve([0, 128], [0.14, 165], [0.46, 118]), shape: [[0, 'h'], [0.05, 'e'], [0.26, 'e'], [0.46, 'i']], env: hump(0.46, 0.04, 0.16), breath: 0.05 }),
  isaac_hint: () => mix([voice(0.24, { pitch: curve([0, 126], [0.24, 118]), shape: [[0, 'm'], [0.24, 'm']], env: hump(0.24, 0.03, 0.1), breath: 0.03 }), 0, 2.4], [voice(0.42, { pitch: curve([0, 118], [0.42, 176]), shape: [[0, 'h'], [0.06, 'a'], [0.42, 'a']], env: hump(0.42, 0.04, 0.14), breath: 0.05 }), 0.32]),
  isaac_yes: () => voice(0.5, { pitch: curve([0, 150], [0.12, 186], [0.5, 120]), shape: [[0, 'i'], [0.1, 'e'], [0.3, 'a'], [0.5, 'a']], env: hump(0.5, 0.03, 0.2), breath: 0.05 }),
  isaac_shrug: () => voice(0.72, { pitch: curve([0, 120], [0.2, 104], [0.42, 150], [0.72, 122]), shape: [[0, 'm'], [0.72, 'm']], env: hump(0.72, 0.04, 0.2), breath: 0.03 }),
  annabelle_hello: () => voice(0.46, { pitch: curve([0, 300], [0.16, 400], [0.46, 330]), shape: [[0, 'h'], [0.05, 'a'], [0.22, 'e'], [0.46, 'i']], size: 1.3, env: hump(0.46, 0.04, 0.16), breath: 0.08 }),
  annabelle_giggle: () => mix(...[0, 0.13, 0.26, 0.38, 0.5, 0.63].map((at, i) => [voice(0.11, { pitch: curve([0, 470 - i * 14 + (i % 2) * 30], [0.11, 380 - i * 14]), shape: [[0, 'h'], [0.015, 'e'], [0.11, 'i']], size: 1.3, env: hump(0.11, 0.012, 0.05), breath: 0.3 }), at, 1 - i * 0.09])),
  annabelle_yay: () => voice(0.85, { pitch: curve([0, 340], [0.2, 520], [0.55, 500], [0.85, 380]), shape: [[0, 'i'], [0.12, 'e'], [0.4, 'e'], [0.85, 'i']], size: 1.3, env: hump(0.85, 0.04, 0.3), breath: 0.1 }),
  annabelle_ok: () => mix([voice(0.2, { pitch: 330, shape: [[0, 'm'], [0.2, 'm']], size: 1.3, env: hump(0.2, 0.02, 0.06), breath: 0.05 }), 0, 2], [voice(0.24, { pitch: curve([0, 380], [0.24, 440]), shape: [[0, 'h'], [0.04, 'm'], [0.24, 'm']], size: 1.3, env: hump(0.24, 0.02, 0.1), breath: 0.05 }), 0.22, 2]),

  // ---- things in the room -------------------------------------------------------------------------
  leaves: () => scatter(60, 0.8, () => filter(noise(0.06, pluck(0.003, 0.014)), 'band', 2200 + rnd() * 3800, 1.4)),
  cloth: () => mix(...Array.from({ length: 6 }, (_, i) => [filter(noise(0.12, hump(0.12, 0.02, 0.07)), 'band', 900 + rnd() * 900, 1), i * 0.23])),
  chirp: () => mix(...[0, 0.14, 0.42, 0.52, 0.62].map((at, i) => [tone(0.1, curve([0, 3000 + (i % 3) * 350], [0.04, 4100], [0.1, 3200]), hump(0.1, 0.015, 0.04), [1, 0.1]), at])),
  yarn: () => mix([thud(170, 0.04)], [filter(noise(1, (t) => hump(1, 0.05, 0.6)(t) * (0.6 + 0.4 * Math.sin(t * 40))), 'low', curve([0, 700], [1, 260])), 0.05, 0.9]),
  creak: () => gain(filter(tone(0.55, (t) => 210 + 130 * Math.sin(t * 9) + rnd() * 26, hump(0.55, 0.06, 0.2), [1, 0.8, 0.7, 0.6, 0.5, 0.4]), 'band', 1100, 1.4), (t) => 0.6 + 0.4 * Math.sin(t * 190)),
  boing: () => boing(210, 0.75),
  poof: () => mix([filter(noise(0.5, pluck(0.012, 0.11)), 'low', curve([0, 2600], [0.5, 500]))], [thud(110, 0.07), 0, 0.7]),
  click: () => mix([struck(0.08, 1900, [[1, 1, 0.006], [2.3, 0.6, 0.004]])], [struck(0.1, 1300, [[1, 1, 0.01], [2.1, 0.5, 0.005]]), 0.055]),
  wobble: () => mix(...Array.from({ length: 7 }, (_, i) => [struck(0.2, 760 + (i % 2) * 90, [[1, 1, 0.045], [2.32, 0.5, 0.03], [4.2, 0.25, 0.014]]), 0.1 * i * (1 - i * 0.03), 1 - i * 0.11])),
  splash: () => mix([struck(0.5, 620, GLASS), 0, 0.7], [filter(noise(0.6, pluck(0.01, 0.15)), 'band', curve([0, 2600], [0.6, 900]), 0.8), 0.02], ...[0.14, 0.24, 0.31, 0.42].map((at) => [drip(500 + rnd() * 500), at, 0.6])),
  pop_back: () => mix([tone(0.18, curve([0, 260], [0.18, 780]), hump(0.18, 0.01, 0.08), [1, 0.2])], [struck(0.5, 880, GLASS), 0.16, 0.4]),
  cuckoo: () => mix(...[0, 0.75].flatMap((at) => [[pipe(784, 0.24), at], [pipe(622, 0.36), at + 0.27]])),
  bounce: () => boing(150, 0.35),
  scrape: () => gain(filter(noise(1, hump(1, 0.12, 0.25)), 'band', (t) => 420 + 90 * Math.sin(t * 21), 2.2), (t) => 0.6 + 0.4 * Math.sin(t * 74)),
  tv: () => room(mix([struck(0.1, 900, WOOD)], ...[0, 0.3, 0.6, 0.9, 1.35, 1.65, 1.95, 2.4].map((at, i) => [tone(0.34, [392, 494, 587, 494, 440, 523, 659, 587][i], pluck(0.02, 0.13), [1, 0.3, 0.1]), 0.2 + at, 0.7]), ...Array.from({ length: 10 }, (_, i) => [drip(400 + rnd() * 700), 0.3 + i * 0.27, 0.35])), 0.3),
  box: () => mix([thud(100, 0.07)], [filter(noise(0.35, pluck(0.005, 0.07)), 'band', 850, 1), 0.02, 0.8], [thud(130, 0.05), 0.19, 0.6]),
  books: () => mix(...[0, 0.2, 0.38, 0.54, 0.95].map((at, i) => [mix([thud(150 - i * 12, 0.05)], [struck(0.1, 420 - i * 25, WOOD), 0, 0.5]), at])),
  rattle: () => mix(...Array.from({ length: 10 }, (_, i) => [struck(0.1, 340 + (i % 2) * 70, WOOD), i * 0.075, 0.6 + rnd() * 0.4])),
  door_open: () => mix([struck(0.15, 300, WOOD)], [gain(filter(tone(0.5, (t) => 160 + 170 * t + rnd() * 20, hump(0.5, 0.1, 0.2), [1, 0.8, 0.7, 0.6, 0.5]), 'band', 950, 1.4), (t) => 0.6 + 0.4 * Math.sin(t * 150)), 0.05, 0.7]),
  door_shut: () => mix([thud(120, 0.06)], [struck(0.15, 260, WOOD), 0, 0.7]),
  plop: () => mix([drip(320)], [drip(520), 0.09, 0.5], [filter(noise(0.25, pluck(0.006, 0.06)), 'band', 1500, 0.9), 0.03, 0.4]),
  neighbour: () => mix(...[0, 0.12, 0.3, 0.42, 0.54].map((at, i) => [tone(0.09, curve([0, 1250 + (i % 2) * 380], [0.09, 1850 + (i % 3) * 160]), hump(0.09, 0.012, 0.04), [1, 0.3, 0.12]), at])),
  hat: () => room(chime([784, 0], [784, 0.11], [1047, 0.22]), 0.25),
  heart: () => mix([struck(0.7, 880, BELL)], [struck(0.8, 1109, BELL), 0.1]),
  basket: () => scatter(16, 0.4, () => struck(0.06, 500 + rnd() * 700, [[1, 1, 0.012], [2.2, 0.5, 0.007]])),

  // ---- bubbles and the hoover -----------------------------------------------------------------------
  bubble_blow: () => mix([filter(noise(0.8, hump(0.8, 0.2, 0.3)), 'band', 1500, 1.2), 0, 0.5], ...[0.1, 0.24, 0.36, 0.5, 0.62].map((at, i) => [drip(620 + i * 90), at, 0.5])),
  bubble_pop: () => mix([tone(0.07, curve([0, 700], [0.07, 1900]), hump(0.07, 0.004, 0.04))], [filter(noise(0.03, pluck(0.001, 0.007)), 'high', 3000), 0.04, 0.5]),
  hoover_hum: () => loop(hum(2.4, 1), 0.3),
  hoover_oh: () => mix([tone(0.12, 620, hump(0.12, 0.01, 0.03), [1, 0, 0.3, 0, 0.15])], [tone(0.2, curve([0, 830], [0.2, 900]), hump(0.2, 0.01, 0.06), [1, 0, 0.3, 0, 0.15]), 0.15]),
  hoover_off: () => mix([hum(1.1, curve([0, 1], [1.1, 0.22])), 0, 1], [tone(0.6, curve([0, 700], [0.6, 260]), hump(0.6, 0.02, 0.2), [1, 0, 0.25]), 0.1, 0.3]),
  hoover_on: () => mix([tone(0.4, curve([0, 300], [0.4, 760]), hump(0.4, 0.02, 0.1), [1, 0, 0.25]), 0, 0.5], [gain(hum(0.9, curve([0, 0.3], [0.8, 1])), hump(0.9, 0.2, 0.3)), 0.1]),
};

function boing(f, len) { return tone(len, (t) => f * (1 + 0.7 * t + 0.32 * Math.sin(t * Math.PI * 2 * 11) * Math.exp(-t * 3)), (t) => Math.min(1, t / 0.006) * Math.exp(-t / (len * 0.33)) * clamp((len - t) / 0.05, 0, 1), [1, 0.5, 0.32, 0.2, 0.1]); }
function drip(f) { return tone(0.14, (t) => f * (1 + 7 * t), pluck(0.004, 0.035)); }
function pipe(f, len) { return mix([tone(len, f, hump(len, 0.025, 0.09), [1, 0.18, 0.08])], [filter(noise(len, hump(len, 0.01, 0.1)), 'band', f * 2, 3), 0, 0.08]); }
function purr(len) { return filter(make(len, (t) => { const breath = 0.65 + 0.35 * Math.sin((t / 1.5) * Math.PI * 2), r = (t * (25 + (Math.sin((t / 1.5) * Math.PI * 2) > 0 ? 1.5 : 0))) % 1; return (Math.exp(-r * 9) * Math.sin(r * 34) + (rnd() - 0.5) * 0.35 * Math.exp(-r * 6)) * breath; }), 'low', 900, 0.7); }
function hum(len, speed) {
  const s = typeof speed === 'function' ? speed : () => speed;
  const motor = filter(tone(len, (t) => 128 * s(t) * (1 + Math.sin(t * 15) * 0.012), (t) => Math.min(1, s(t) * 1.2), [1, 0.7, 0.55, 0.35, 0.3, 0.2, 0.12]), 'low', 900);
  return mix([motor], [filter(noise(len, (t) => s(t) ** 2), 'band', (t) => 1300 * s(t) + 100, 0.7), 0, 0.5]);
}

/** Louder or quieter than the rest. */
const DB = { tap: -30, purr: -26, hoover_hum: -30, land: -28, hop: -27, swat: -26, leaves: -22, cloth: -26, bubble_blow: -26, bubble_pop: -24, scrape: -24, basket: -24, chirp: -24, toy_mouse: -24, neighbour: -24, toy_found: -17, all_found: -16, puff: -20 };

export function makeEffects(only) {
  for (const [name, f] of Object.entries(effects)) {
    if (only && !only.includes(name)) continue;
    reseed(name.length * 7919 + name.charCodeAt(0) * 31);
    write('fx/' + name, f(), { db: DB[name] ?? -20 });
  }
}
