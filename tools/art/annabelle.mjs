// Annabelle: 6, blonde bob just above her shoulders with a fringe, blue eyes, a periwinkle dress with daisies.
// Drawn in the same slight three-quarter view as Isaac, facing right.
import { save } from './lib.mjs';

const C = {
  skin: '#fbdac0', skinD: '#efb697', skinL: '#5b3a34',
  hair: '#f7d67c', hairD: '#dba94b', hairL: '#fff0b8', hairLine: '#ab7a2e',
  dress: '#8c9ae8', dressD: '#6a78cc', dressL: '#aeb9f5', line: '#3f4a92', cream: '#fff8ea', sash: '#f6c659', shoe: '#e8705f', shoeL: '#8a3a3a',
};
const out = (w = 4, c = C.line) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const line = (d, w, c, o = 1) => `<path d="${d}" fill="none" ${out(w, c)} opacity="${o}"/>`;
const shape = (d, fill, c = C.line, w = 4) => `<path d="${d}" fill="${fill}" ${out(w, c)}/>`;
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const daisy = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos((a * Math.PI) / 180) * 6).toFixed(1)}" cy="${(Math.sin((a * Math.PI) / 180) * 6).toFixed(1)}" r="4.8" fill="#fff"/>`).join('')}<circle r="3.8" fill="${C.sash}"/></g>`;

export function annabelle() {
  // ---- head layers, 220 x 250 each so they line up ---------------------------
  save('annabelle/hair_back', 220, 250,
    shape('M112 20C58 20 26 58 28 112C29 152 24 186 18 206C34 222 62 226 84 220H146C168 226 192 220 204 204C196 184 194 152 194 112C196 56 164 20 112 20Z', C.hairD, C.hairLine) +
    line('M40 130C42 164 38 190 34 206M184 130C182 164 186 186 190 200', 4, '#c08d38', 0.7));
  save('annabelle/neck', 80, 70, shape('M26 6V40Q40 58 56 40V6Z', C.skinD, C.skinL));
  save('annabelle/head', 220, 250,
    shape('M48 112Q48 48 114 46Q180 48 182 112Q184 158 158 184Q138 204 116 204Q92 204 70 184Q46 158 48 112Z', 'url(#f)', C.skinL) +
    `<ellipse cx="74" cy="164" rx="17" ry="11" fill="#f59a86" opacity=".55"/><ellipse cx="164" cy="164" rx="13" ry="11" fill="#f59a86" opacity=".55"/>` +
    line('M127 146Q134 152 126 155', 3.6, '#cf8b6c'), grad('f', '#fee6d2', C.skin));
  save('annabelle/hair_front', 220, 250,
    // fringe, then a lock in front of each cheek
    shape('M112 18C56 18 28 58 30 112C31 146 26 172 22 190C36 202 54 200 62 188C54 160 54 134 62 108C76 112 84 112 92 106C100 113 112 114 120 106C130 113 142 113 150 106C158 111 166 111 172 106C180 132 180 160 172 186C180 198 192 198 200 188C194 168 192 142 192 112C194 56 168 18 112 18Z', 'url(#h)', C.hairLine) +
    line('M92 106C88 88 92 66 100 46M120 106C118 88 120 66 122 46M150 106C152 88 150 68 146 50M62 108C60 84 70 62 84 46M172 106C174 86 170 70 164 58', 4, C.hairD, 0.8) +
    line('M46 96C48 70 62 48 86 38M106 92C104 76 106 62 110 52M136 92C137 76 136 64 134 54', 5, C.hairL, 0.95),
    grad('h', '#fde597', C.hair));
  save('annabelle/eye', 50, 56, `<ellipse cx="25" cy="29" rx="15" ry="19" fill="#fffdf7"/>` + line('M7 24Q22 2 43 22M7 24L2 19M11 17L6 11', 4.4, C.skinL));
  save('annabelle/pupil', 36, 42, `<ellipse cx="18" cy="21" rx="11.5" ry="13.5" fill="#4f9be0"/><ellipse cx="18" cy="26" rx="8" ry="7" fill="#86c4f5"/><circle cx="18" cy="21" r="6.4" fill="#20303f"/><circle cx="22.5" cy="15" r="4.4" fill="#fff"/><circle cx="14" cy="27" r="2.2" fill="#fff"/>`);
  save('annabelle/eye_closed', 50, 56, line('M9 28Q25 41 41 28M9 28L4 32M13 33L9 38', 4.4, C.skinL));
  save('annabelle/eye_happy', 50, 56, line('M8 34Q25 14 42 34', 5, C.skinL));
  save('annabelle/brow', 44, 20, line('M8 13Q22 5 36 11', 5, C.hairLine));
  save('annabelle/mouth_smile', 70, 44, line('M16 15Q35 33 54 14', 4.5, C.skinL));
  save('annabelle/mouth_grin', 70, 44, shape('M14 11Q35 17 56 10Q54 38 35 38Q17 37 14 11Z', '#8a3346', C.skinL) + `<path d="M18 14Q35 19 52 13L50 20Q35 25 20 20Z" fill="#fff"/><path d="M24 33Q35 24 46 32Q42 37 35 37Q28 37 24 33Z" fill="#f08c96"/>`);
  save('annabelle/mouth_hmm', 70, 44, `<ellipse cx="36" cy="20" rx="7.5" ry="8.5" fill="#8a3346" ${out(4, C.skinL)}/>`);

  // ---- dress -----------------------------------------------------------------
  save('annabelle/torso', 170, 220,
    shape('M48 32Q34 36 34 60Q36 100 42 142L40 196H130L128 142Q134 100 136 60Q136 36 122 32Q104 50 85 50Q66 50 48 32Z', 'url(#d)') +
    daisy(56, 96, 0.9) + daisy(112, 92, 0.9) + daisy(84, 112, 0.9) + daisy(60, 132, 0.8) + daisy(110, 130, 0.8) +
    // round collar
    shape('M50 26Q36 48 50 64Q72 72 85 54Q98 72 120 64Q134 48 120 26Q106 46 85 46Q64 46 50 26Z', C.cream, C.line, 3.6),
    grad('d', C.dressL, C.dress));
  save('annabelle/skirt', 270, 190,
    // the bow at the back, then petticoat, skirt and sash
    shape('M94 32Q56 6 42 22Q36 40 88 42ZM88 40Q50 60 58 84Q76 80 98 46Z', C.sash, '#a8781f') +
    shape('M92 34Q58 100 30 154Q136 184 240 154Q212 100 178 34Z', C.cream, C.line, 3.6) +
    shape('M92 30Q60 90 32 140Q48 154 66 144Q84 160 104 149Q122 163 140 150Q158 162 176 148Q194 158 210 144Q226 150 238 138Q210 90 178 30Z', 'url(#d)') +
    line('M110 48Q98 100 84 144M136 50V146M160 48Q172 100 188 142', 4, C.dressD, 0.75) +
    daisy(76, 104) + daisy(120, 88) + daisy(152, 118) + daisy(192, 104) + daisy(110, 128) + daisy(60, 130, 0.9) + daisy(212, 128, 0.9) + daisy(168, 72, 0.9) +
    shape('M90 20Q135 32 180 20L182 42Q135 54 88 42Z', C.sash, '#a8781f'),
    grad('d', C.dressL, C.dress));

  // ---- arms: joint at top centre, next joint near the bottom --------------------
  save('annabelle/arm_upper', 80, 110,
    shape('M27 40L30 86Q32 96 40 96Q48 96 50 86L53 40Z', C.skin, C.skinL) + shape('M12 40Q8 10 40 8Q72 10 68 40Q66 56 40 57Q14 56 12 40Z', 'url(#d)') + line('M16 48Q40 60 64 48', 6, C.cream) + line('M30 18Q26 30 28 42M50 18Q54 30 52 42', 3.4, C.dressD, 0.7),
    grad('d', C.dressL, C.dress));
  save('annabelle/arm_lower', 70, 100, shape('M24 20Q25 8 35 8Q46 8 46 20L45 76H26Z', C.skin, C.skinL));
  const hand = (d, extra = '') => `${shape(d, C.skin, C.skinL, 5)}${extra}`;
  const small = (body) => `<g transform="scale(.78)">${body}</g>`;
  save('annabelle/hand_relaxed', 72, 72, small(hand('M31 10H59Q66 28 64 44Q61 62 46 63Q31 62 28 44Q26 26 31 10Z', line('M43 58Q42 50 43 44M53 56Q53 50 53 44', 3.4, C.skinD)) + hand('M58 20Q72 30 70 42Q66 48 60 40')));
  save('annabelle/hand_open', 78, 78, small(hand('M35 10H63Q70 24 68 40L72 62Q71 70 64 66L58 50L58 74Q54 81 50 74L48 52L41 72Q35 76 34 69L36 48L28 58Q21 60 22 52L30 32Z') + hand('M62 18Q80 22 85 37Q85 45 77 42L66 39')));
  save('annabelle/hand_point', 72, 86, small(hand('M31 10H59Q66 26 63 42L56 46L55 80Q50 88 44 80L43 56Q31 58 28 43Q27 26 31 10Z') + hand('M57 18Q71 28 66 39Q60 43 54 35')));

  // ---- legs -------------------------------------------------------------------
  save('annabelle/leg_upper', 80, 120, shape('M22 26Q24 10 40 10Q57 10 58 26L54 96Q52 106 40 106Q28 106 26 96Z', C.skin, C.skinL));
  save('annabelle/leg_lower', 80, 120, shape('M25 24Q26 10 40 10Q55 10 55 24L52 96H28Z', C.skin, C.skinL) + shape('M27 66H53L52 100H28Z', C.cream, C.line, 3.6) + shape('M22 58Q28 52 34 58Q40 52 46 58Q52 52 58 58L56 72Q40 78 24 72Z', C.cream, C.line, 3.6));
  save('annabelle/shoe', 120, 64, shape('M24 14Q34 6 46 12Q52 26 74 26Q100 28 102 46V50H20Q16 30 24 14Z', C.shoe, C.shoeL) + line('M30 20Q44 30 60 18', 7, C.shoe) + line('M30 24Q46 34 62 24', 3.6, C.shoeL) + shape('M18 46H104Q106 56 98 56H26Q18 56 18 46Z', C.cream, C.shoeL) + `<circle cx="60" cy="24" r="4.5" fill="${C.sash}" ${out(2.6, C.shoeL)}/>`);

  // ---- things she plays with ----------------------------------------------------
  save('annabelle/feather_wand', 70, 210, line('M35 200V26', 9, '#8a5a44') + line('M35 200V26', 4, '#ecb880') + `<circle cx="35" cy="22" r="7" fill="${C.sash}" ${out(3.6, '#a8781f')}/>`);
  save('annabelle/feather_lure', 100, 110, shape('M50 14Q20 40 26 92Q48 84 50 14Z', '#f2715f', '#8a3a3a') + shape('M50 14Q82 38 78 90Q54 84 50 14Z', '#f3c25a', '#a06f1e') + shape('M50 14Q40 60 52 102Q64 60 50 14Z', '#83d0de', '#2f6f82') + `<circle cx="50" cy="14" r="7" fill="${C.cream}" ${out(3.4, '#8a5a44')}/>`);
  save('annabelle/bubble_wand', 60, 130, line('M30 122V52', 8, '#a84a40') + line('M30 122V52', 4, '#f7ab99') + `<circle cx="30" cy="30" r="19" fill="#d8f4fa" fill-opacity=".6" ${out(8, '#a84a40')}/><circle cx="30" cy="30" r="19" fill="none" ${out(4, '#f7ab99')}/>`);
  save('fx/bubble', 100, 100, `<circle cx="50" cy="50" r="42" fill="#d8f4fa" fill-opacity=".45" ${out(4, '#5fa9c4')}/><path d="M22 46Q26 26 44 20" fill="none" ${out(7, '#fff')}/><circle cx="68" cy="68" r="5" fill="#fff"/><path d="M80 52Q78 72 60 80" fill="none" ${out(4, '#f3b0d6')} opacity=".8"/>`);
}
