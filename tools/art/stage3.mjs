// The hoover, and the picture bubbles people think and speak in.
import { readFileSync } from 'node:fs';
import { embed, save } from './paint.mjs';

const O = '#8a5a44', V = '#5d4a86';
const st = (w = 5, c = O) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const line = (d, w = 4, c = O) => `<path d="${d}" fill="none" ${st(w, c)}/>`;
const p = (d, fill, w = 5, c = O) => `<path d="${d}" fill="${fill}" ${st(w, c)}/>`;
const e = (x, y, rx, ry, fill, sw = 0, c = O) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${sw ? st(sw, c) : ''}/>`;

export function hoover() {
  // Faces right. A round, slightly dim, very keen little machine.
  save('hoover/body', 320, 250,
    line('M84 92Q60 50 74 30', 7, V) + e(76, 24, 13, 13, '#f3c25a', 4, V) +
    p('M30 196Q22 84 128 78Q232 74 272 142Q286 168 288 196Q160 212 30 196Z', '#b9a5e6', 6, V) +
    p('M30 196Q29 172 34 156Q160 172 279 158Q287 178 288 196Q160 212 30 196Z', '#8f78c8', 5, V) +
    // see-through dust pot
    p('M70 146Q72 100 128 96Q156 96 158 150Q112 156 70 146Z', '#d9f0f4', 5, V) + p('M80 144Q88 126 104 134Q116 118 130 132Q146 128 150 146Q112 152 80 144Z', '#c5b9c9', 0, V) + line('M88 118Q94 108 108 106', 6, '#fff'));
  save('hoover/wheel', 70, 70, e(35, 35, 28, 28, '#5a4f66', 5, '#2f2838') + e(35, 35, 12, 12, '#f3c25a', 4, '#2f2838') + line('M35 12V20M35 50V58M12 35H20M50 35H58', 5, '#8d809b'));
  save('hoover/brush', 80, 60, p('M10 12Q40 2 70 12L74 34H6Z', '#ef8f7c', 5, '#a84a40') + line('M14 36L10 52M28 36L26 54M42 36V54M56 36L58 54M68 36L72 52', 6, '#a84a40'));
  const eye = (x, y, s, px = 4) => e(x, y, 19 * s, 22 * s, '#fff', 4.5, V) + e(x + px, y + 1, 9, 11, '#2b2732') + e(x + px + 3, y - 4, 3.4, 4, '#fff');
  save('hoover/eyes_open', 110, 70, eye(32, 35, 1) + eye(76, 35, 1));
  save('hoover/eyes_wide', 110, 70, eye(30, 35, 1.28, 0) + eye(78, 35, 1.28, 0));
  save('hoover/eyes_shut', 110, 70, line('M14 34Q32 50 50 34M58 34Q76 50 94 34', 6, V));
  save('hoover/light', 60, 60, e(30, 30, 26, 26, '#a9ef8e55') + e(30, 30, 12, 12, '#8ce26c', 4, '#3f7257'));
  save('fx/zed', 60, 60, p('M12 10H48L26 42H48V52H10L32 20H12Z', '#fff4dd', 5, V));
}

/** A face built from a character's own parts, so it always matches. */
function face(who, H, eyes, brow, mouth, mouthArt) {
  let n = 0;
  const part = (name, x, y, px, py) => {
    const src = readFileSync(new URL(`../../src/assets/art/${who}/${name}.svg`, import.meta.url), 'utf8');
    const [, w, h] = src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), id = `${who[0]}${n++}`;
    const body = src.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/id="([^"]+)"/g, `id="${id}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${id}$1)`);
    return `<svg x="${x - px}" y="${y - py}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
  };
  const at = (x, y) => [114 + x / H, 200 + y / H];
  const ec = who === 'isaac' ? [20, 22] : [25, 29], pc = who === 'isaac' ? [15, 17] : [18, 21], bc = who === 'isaac' ? [25, 11] : [22, 10];
  const eyePair = eyes.slice(0, 2).map((x) => part('eye', ...at(x, eyes[2]), ...ec) + part('pupil', ...at(x + 1, eyes[2] + 2), ...pc)).join('');
  const brows = eyes.slice(0, 2).map((x) => part('brow', ...at(x, brow), ...bc)).join('');
  return part('hair_back', 0, 0, 0, 0) + part('head', 0, 0, 0, 0) + eyePair + part(mouthArt, ...at(...mouth), 35, 20) + (who === 'isaac' ? part('hair_front', 0, 0, 0, 0) + brows : brows + part('hair_front', 0, 0, 0, 0));
}

/** Matilda's face, from her own parts. */
function catFace() {
  const m = (n, x, y, ax, ay, turn = 0) => { const [w, h] = SIZES[n]; return embed(`matilda/${n}`, x, y, 1, turn).replace('<svg ', `<svg x="${-ax * w}" y="${-ay * h}" `); };
  const cx = 130, cy = 140;
  return m('ear_back', cx - 50, cy - 34, 0.5, 0.86, -14) + m('ear_front', cx + 52, cy - 34, 0.5, 0.86, 14) + m('head', cx, cy, 0.5, 0.5) + m('whiskers', cx + 8, cy + 28, 0.5, 0.5) +
    [-27, 41].map((x) => m('eye', cx + x, cy - 8, 0.5, 0.5) + m('pupil', cx + x, cy - 8, 0.5, 0.5) + m('eye_shine', cx + x, cy - 10, 0.5, 0.5)).join('') + m('nose', cx + 9, cy + 21, 0.5, 0.5) + m('mouth_smile', cx + 9, cy + 36, 0.5, 0.5);
}
const SIZES = { ear_back: [110, 120], ear_front: [110, 120], head: [240, 200], whiskers: [240, 90], eye: [60, 64], pupil: [40, 50], eye_shine: [40, 40], nose: [30, 22], mouth_smile: [70, 40] };

export function ui() {
  save('ui/matilda', 260, 260, catFace());
  save('ui/speech', 240, 230, p('M120 12C46 12 14 46 14 96C14 142 44 172 84 180Q88 204 62 222Q108 214 126 184C196 184 226 146 226 98C226 46 194 12 120 12Z', '#fffaf0', 6, '#b98a66'));
  save('ui/thought', 240, 250, p('M70 170Q22 172 18 128Q2 92 38 70Q44 24 94 30Q124 2 160 28Q206 26 208 72Q238 96 216 132Q210 176 162 168Q118 194 70 170Z', '#fffaf0', 6, '#b98a66') + e(84, 206, 17, 14, '#fffaf0', 5, '#b98a66') + e(60, 236, 9, 8, '#fffaf0', 5, '#b98a66'));
  // "tap something"
  save('ui/tap', 130, 140, line('M58 14V28M22 26L32 38M94 26L84 38M10 60H24M92 60H106', 8, '#ef8f7c') + p('M46 60Q46 46 58 46Q70 46 70 60V88L100 94Q114 98 111 112L105 132H56L34 104Q28 94 38 90L46 96Z', '#fbdac0', 6, '#5b3a34'));
  save('ui/isaac', 230, 250, face('isaac', 1.12, [-22, 32, -74], -102, [8, -26], 'mouth_smile'));
  save('ui/annabelle', 230, 250, face('annabelle', 1.04, [-26, 38, -68], -100, [8, -28], 'mouth_grin'));
  // head and shoulders, for windows and picture frames
  const bust = (who, H, neck, arm, shoulders, collar, torso, neckAt) => {
    const X = 130, Y = 230 + neck, tx = X - collar[0], ty = Y - collar[1];
    const limb = ([sx, sy], turn) => { const a = (turn * Math.PI) / 180, [px, py] = arm; return embed(`${who}/arm_upper`, tx + sx - (px * Math.cos(a) - py * Math.sin(a)), ty + sy - (px * Math.sin(a) + py * Math.cos(a)), 1, turn); };
    save('ui/bust_' + who, 260, 360, `<clipPath id="q"><rect width="260" height="360"/></clipPath><g clip-path="url(#q)">` + limb(shoulders[1], -10) + embed(`${who}/torso`, tx - torso[0], ty - torso[1]) + embed(`${who}/neck`, X - neckAt[0], Y - neckAt[1]) + limb(shoulders[0], 10) + embed(`ui/${who}`, X - 114 * H, 230 - 200 * H, H) + '</g>');
  };
  bust('isaac', 1.12, 34, [45, 38], [[-60, -190], [62, -190]], [2, -204], [120, 262], [51, 70]);
  bust('annabelle', 1.04, 31, [40, 32], [[-44, -150], [46, -150]], [0, -150], [85, 192], [41, 46]);
  // the only two buttons
  const button = (body) => e(80, 86, 70, 70, '#b98a66') + e(80, 80, 70, 70, '#fff4dd', 6, O) + e(80, 80, 57, 57, '#fffaf0') + body;
  save('ui/paw', 160, 160, button(`<g fill="#ef8f7c" ${st(4, '#a84a40')}><ellipse cx="80" cy="98" rx="25" ry="20"/><ellipse cx="49" cy="74" rx="10" ry="14"/><ellipse cx="68" cy="56" rx="10" ry="15"/><ellipse cx="92" cy="56" rx="10" ry="15"/><ellipse cx="111" cy="74" rx="10" ry="14"/></g>`));
  save('ui/home', 160, 160, button(p('M80 34L126 76H114V120H46V76H34Z', '#ef8f7c', 6) + p('M68 120V94Q68 82 80 82Q92 82 92 94V120Z', '#f3c25a', 5)));
  const speaker = p('M38 66H54L78 44V116L54 94H38Z', '#7fbdb5', 6);
  save('ui/sound_on', 160, 160, button(speaker + line('M92 64Q102 80 92 96M106 52Q124 80 106 108', 8, '#ef8f7c')));
  save('ui/sound_off', 160, 160, button(speaker + line('M94 66L122 94M122 66L94 94', 9, '#b5605a')));
}
