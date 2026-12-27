// Matilda: a nearly grown, fully black, very fluffy cat with a big mane and yellow eyes.
// All parts face right. Colours are warm plum-blacks so the form still reads.
import { blob, clump, fur, save } from './lib.mjs';

const C = { base: '#2b2732', top: '#403a4b', deep: '#1f1c25', rim: '#5f566d', soft: '#4b4458', nose: '#a87c88', ear: '#7a5f6e', eye: '#ffe03a', eyeDeep: '#f6bf1f' };
const grad = (id, a = C.top, b = C.base, c = C.deep) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const lines = (d, w = 3.5, col = C.rim, o = 0.75) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const shape = (d, fill = 'url(#g)') => `<path d="${d}" fill="${fill}"/>`;

export function matilda() {
  // ---- bodies -------------------------------------------------------------
  save('matilda/body_stand', 340, 220,
    shape(fur([[40, 84], [90, 50], [165, 44], [235, 48], [292, 66], [308, 112], [282, 156], [215, 170], [150, 172], [82, 166], [38, 132]],
      { step: 21, len: (x, y) => (y > 140 ? 24 : 12), flow: [-0.9, 0.5], seed: 4 })) +
    lines(clump(120, 78, 160, 26) + clump(178, 66, 165, 24) + clump(96, 122, 130, 26) + clump(160, 128, 125, 28) + clump(214, 100, 140, 26)),
    grad('g'));

  save('matilda/body_sit', 270, 280,
    shape(fur([[150, 40], [200, 60], [222, 120], [218, 190], [200, 244], [130, 252], [60, 250], [32, 214], [40, 164], [72, 112], [106, 62]],
      { step: 21, len: 14, flow: [-0.6, 0.7], seed: 9 })) +
    // haunch and hind paw
    shape(fur([[74, 160], [120, 152], [156, 180], [160, 222], [138, 250], [80, 252], [46, 236], [46, 192]], { step: 22, len: 9, flow: [-0.4, 0.8], seed: 12 }), 'url(#h)') +
    lines('M88 158Q148 150 160 206', 3.5) +
    `<path d="${blob([[104, 240], [150, 234], [184, 242], [192, 256], [176, 266], [120, 266], [98, 258]])}" fill="${C.base}"/>` +
    lines('M104 244Q148 230 182 242M166 250v9M179 251v8', 3.2) +
    lines(clump(96, 192, 120, 26) + clump(92, 126, 125, 24) + clump(132, 88, 118, 24)),
    grad('g') + grad('h', '#443d50', C.base, C.deep));

  // Puffed up: a spiky arch, every hair on end.
  save('matilda/body_puff', 380, 290,
    shape(fur([[66, 176], [84, 110], [134, 70], [196, 58], [258, 74], [304, 116], [318, 176], [288, 216], [246, 206], [194, 184], [140, 206], [92, 218]],
      { step: 19, len: (x, y) => (y < 180 ? 40 : 20), flow: [0, 0], jitter: 0.7, seed: 21 })) +
    lines(clump(116, 130, 235, 30) + clump(162, 100, 255, 32) + clump(214, 94, 275, 32) + clump(264, 122, 300, 30) + clump(150, 160, 245, 26) + clump(230, 150, 285, 28)),
    grad('g'));

  // Curled up asleep: back of the body. The head and the wrapped tail are laid over it.
  save('matilda/body_curl', 380, 220,
    shape(fur([[46, 150], [62, 92], [118, 50], [190, 36], [262, 50], [318, 92], [334, 150], [306, 188], [190, 196], [76, 188]],
      { step: 21, len: 14, flow: [-0.8, 0.4], seed: 31 })) +
    lines('M84 172Q74 104 150 92', 3.5) +
    lines(clump(150, 70, 160, 26) + clump(214, 62, 165, 24) + clump(112, 128, 120, 26) + clump(120, 86, 150, 22)),
    grad('g'));
  save('matilda/tail_curl', 330, 110,
    shape(fur([[22, 44], [70, 60], [140, 66], [210, 62], [262, 50], [292, 54], [276, 74], [222, 90], [140, 97], [60, 88], [20, 66]],
      { step: 17, len: 14, flow: [0.9, 0.1], seed: 35 }), 'url(#g)') +
    lines(clump(90, 74, 5, 26) + clump(160, 80, 0, 28) + clump(222, 74, -10, 24)),
    grad('g', '#4b4459', '#332e3b', C.deep));

  // ---- mane ---------------------------------------------------------------
  const maneLen = (x, y) => 13 + Math.max(0, y - 60) * 0.13;
  save('matilda/mane', 240, 250,
    shape(fur([[120, 30], [172, 42], [202, 86], [200, 128], [174, 162], [128, 180], [82, 164], [48, 132], [40, 88], [70, 44]],
      { step: 22, len: maneLen, flow: (x) => [(x - 125) * -0.002, 1.0], seed: 41 }), C.deep) +
    shape(fur([[122, 34], [166, 48], [188, 88], [184, 120], [160, 146], [126, 158], [92, 144], [64, 118], [58, 86], [80, 48]],
      { step: 23, len: maneLen, flow: [0, 1.0], seed: 44 })) +
    lines(clump(96, 122, 100, 30) + clump(132, 134, 92, 34, 4) + clump(160, 116, 80, 28) + clump(76, 96, 110, 26) + clump(116, 150, 92, 22)),
    grad('g', '#4a4357', '#352f3e', C.base));

  // ---- head ---------------------------------------------------------------
  save('matilda/head', 240, 200,
    shape(fur([[120, 34], [160, 40], [190, 70], [200, 108], [186, 142], [152, 164], [120, 168], [88, 164], [54, 142], [40, 108], [50, 70], [80, 40]],
      { step: 19, len: (x, y) => (y > 84 && (x < 70 || x > 170) ? 24 : y > 140 ? 10 : 7), flow: (x) => [(x - 120) * 0.006, 0.8], seed: 52 })) +
    // brow tuft, cheeks, muzzle
    lines(clump(120, 46, 90, 18, 3, 30) + clump(62, 128, 125, 20) + clump(178, 128, 55, 20), 3.2) +
    `<ellipse cx="124" cy="139" rx="33" ry="21" fill="${C.soft}" opacity=".8"/>`,
    grad('g', '#474053', '#322d3a', C.base));
  const ear = (flip) => {
    const o = fur([[20, 98], [22, 60], [38, 20], [60, 42], [82, 76], [90, 100], [56, 112]], { step: 15, len: 3.5, flow: [0, -0.3], seed: 61 });
    const inner = blob([[36, 92], [36, 62], [42, 40], [58, 60], [70, 90], [54, 98]]);
    const tuft = 'M38 104Q34 76 48 54Q48 74 54 82Q58 72 66 70Q62 88 72 104Z';
    return `<g${flip ? ' transform="translate(110 0) scale(-1 1)"' : ''}>${shape(o)}<path d="${inner}" fill="${C.ear}"/><path d="${tuft}" fill="${C.soft}"/><path d="M38 24Q36 10 30 2Q44 8 46 28Z" fill="${C.top}"/></g>`;
  };
  save('matilda/ear_back', 110, 120, ear(false), grad('g'));
  save('matilda/ear_front', 110, 120, ear(true), grad('g'));

  // ---- face ---------------------------------------------------------------
  save('matilda/eye', 60, 64,
    `<ellipse cx="30" cy="32" rx="27" ry="29" fill="${C.deep}"/><ellipse cx="30" cy="32" rx="23.5" ry="25.5" fill="url(#e)"/><path d="M7 27Q30 3 53 27Q30 14 7 27Z" fill="${C.eyeDeep}" opacity=".55"/>`,
    `<radialGradient id="e" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#fff59a"/><stop offset=".6" stop-color="${C.eye}"/><stop offset="1" stop-color="${C.eyeDeep}"/></radialGradient>`);
  save('matilda/pupil', 40, 50, `<ellipse cx="20" cy="25" rx="11" ry="18" fill="#17131c"/>`);
  save('matilda/eye_shine', 40, 40, `<circle cx="14" cy="13" r="6.5" fill="#fff"/><circle cx="26" cy="28" r="3.2" fill="#fff" opacity=".85"/>`);
  save('matilda/eye_closed', 60, 40, `<path d="M9 14Q30 34 51 14" fill="none" stroke="#ffe03a" stroke-width="5.5" stroke-linecap="round"/><path d="M13 21l-5 6M47 21l5 6" stroke="#ffe03a" stroke-width="3.6" stroke-linecap="round"/>`);
  save('matilda/eye_happy', 60, 40, `<path d="M8 28Q30 2 52 28" fill="none" stroke="#ffe03a" stroke-width="5.5" stroke-linecap="round"/>`);
  save('matilda/nose', 30, 22, `<path d="M5 5Q15 0 25 5Q25 13 15 19Q5 13 5 5Z" fill="${C.nose}"/><path d="M9 6Q14 3.5 19 5" stroke="#d3aab4" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  const mouthLine = `fill="none" stroke="#c9a9b4" stroke-width="3.4" stroke-linecap="round"`;
  save('matilda/mouth_smile', 70, 40, `<path d="M35 4v7M35 11Q29 24 15 17M35 11Q41 24 55 17" ${mouthLine}/>`);
  save('matilda/mouth_open', 70, 50, `<path d="M35 3v7" ${mouthLine}/><path d="M20 12Q35 18 50 12Q50 41 35 42Q20 41 20 12Z" fill="#6e2f42"/><path d="M26 33Q35 24 44 33Q41 41 35 41Q29 41 26 33Z" fill="#f08c96"/><path d="M25 14l3 7 4-6M45 14l-3 7-4-6" fill="#fff8ea"/><path d="M14 13Q24 16 35 10Q46 16 56 13" ${mouthLine}/>`);
  save('matilda/mouth_worried', 70, 40, `<path d="M35 4v6" ${mouthLine}/><path d="M18 24Q22 12 28 17T38 17T46 16T53 24" ${mouthLine}/>`);
  save('matilda/whiskers', 240, 90,
    `<g fill="none" stroke="#fff3dc" stroke-width="2.6" stroke-linecap="round" opacity=".9"><path d="M76 40Q40 26 8 30M74 50Q38 48 6 58M78 60Q46 66 18 84"/><path d="M170 40Q204 26 234 30M172 50Q206 48 236 58M168 60Q198 66 224 84"/></g>`);

  // ---- legs: joint at the top centre, next joint near the bottom ------------
  save('matilda/leg_front_upper', 90, 110,
    shape(fur([[45, 12], [68, 24], [68, 56], [60, 86], [45, 94], [30, 86], [22, 56], [22, 24]], { step: 18, len: 9, flow: [-0.5, 0.9], seed: 71 })) + lines('M64 34Q68 58 60 80', 3), grad('g', C.base, C.base, C.base));
  const paw = (seed, back) =>
    shape(fur([[45, 8], [61, 18], [61, 44], [60, 62], [45, 66], [30, 62], [29, 44], [29, 18]], { step: 18, len: back ? 10 : 7, flow: [-0.6, 0.7], seed })) +
    `<path d="${blob([[32, 58], [52, 52], [74, 58], [80, 71], [70, 79], [40, 79], [28, 71]])}" fill="${C.base}"/>` + lines('M62 65v10M71 67v7M54 53Q74 54 79 68', 3);
  save('matilda/leg_front_lower', 90, 90, paw(74, false), grad('g', C.base, C.base, C.base));
  save('matilda/leg_back_upper', 130, 130,
    shape(fur([[62, 14], [96, 30], [104, 66], [86, 98], [62, 106], [38, 94], [22, 62], [32, 28]], { step: 20, len: 15, flow: [-0.7, 0.8], seed: 77 })) + lines('M84 26Q104 56 88 88', 3.2) + lines(clump(58, 54, 115, 24)), grad('g', C.base, C.base, C.base));
  save('matilda/leg_back_lower', 90, 90, paw(79, true), grad('g', C.base, C.base, C.base));

  // ---- tail: drawn flat, base on the left. The game bends it along a curve. --
  save('matilda/tail', 340, 130,
    shape(fur([[14, 52], [70, 40], [140, 26], [210, 22], [270, 36], [318, 64], [272, 94], [210, 108], [140, 104], [70, 90], [14, 78]],
      { step: 19, len: (x) => 9 + x * 0.045, flow: [1.5, 0], seed: 83 })) +
    lines(clump(70, 62, 4, 28) + clump(130, 52, -4, 32) + clump(140, 82, 8, 30) + clump(200, 64, 0, 34, 4) + clump(262, 58, 8, 26)),
    grad('g'));
  save('matilda/tail_puff', 340, 190,
    shape(fur([[14, 78], [60, 56], [130, 42], [210, 40], [280, 58], [312, 95], [280, 132], [210, 150], [130, 148], [60, 134], [14, 112]],
      { step: 17, len: 34, flow: [0.35, 0], jitter: 0.7, seed: 87 })) +
    lines(clump(80, 90, 0, 30) + clump(140, 74, -40, 32) + clump(150, 114, 40, 32) + clump(214, 74, -35, 32) + clump(222, 118, 35, 32) + clump(268, 95, 0, 28)),
    grad('g'));

  save('matilda/sleep_z', 60, 60, `<path d="M16 16H42L18 44H44" fill="none" stroke="#fff8ea" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 16H42L18 44H44" fill="none" stroke="#7d8fc4" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`);
}
