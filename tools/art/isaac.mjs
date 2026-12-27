// Isaac: 14, blond short-to-medium hair, plain black sporty hoodie, joggers and trainers. No logos.
// Drawn in a slight three-quarter view, facing right.
import { save } from './lib.mjs';

const C = {
  skin: '#f8d2b2', skinD: '#e9ae8c', skinL: '#5b3a34',
  hair: '#f1cb6c', hairD: '#cf9a3f', hairL: '#fde6a4', hairLine: '#a8752c',
  cloth: '#2d3036', clothD: '#1f2126', clothL: '#4d525c', line: '#141519', pipe: '#d5dae2',
};
const out = (w = 4, c = C.line) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const stroke = (d, w, c, o = 1) => `<path d="${d}" fill="none" ${out(w, c)} opacity="${o}"/>`;
const v = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

export function isaac() {
  // ---- head, 220 x 250 for every layer so they line up exactly --------------
  save('isaac/neck', 100, 90, `<path d="M28 6V58Q50 84 74 58V6Z" fill="${C.skinD}" ${out(4, C.skinL)}/>`);
  save('isaac/hair_back', 220, 250,
    `<path d="M112 22C64 22 36 56 38 104C39 132 42 152 52 172L62 164L68 182L82 168H150C170 150 182 120 178 88C174 48 150 22 112 22Z" fill="${C.hairD}" ${out(4, C.hairLine)}/>`);
  save('isaac/head', 220, 250,
    `<path d="M58 128Q38 112 36 134Q36 160 60 162Z" fill="${C.skin}" ${out(4, C.skinL)}/>` + stroke('M46 132Q52 138 48 150', 3, C.skinD) +
    `<path d="M52 104Q52 48 114 46Q174 48 176 108Q178 150 160 178Q142 206 120 207Q92 206 70 182Q52 158 52 104Z" fill="url(#f)" ${out(4, C.skinL)}/>` +
    `<ellipse cx="80" cy="162" rx="15" ry="9" fill="#f3a187" opacity=".5"/><ellipse cx="160" cy="162" rx="11" ry="9" fill="#f3a187" opacity=".5"/>` +
    stroke('M130 142Q140 152 128 156', 3.6, '#c98667'),
    v('f', '#fcdcc0', C.skin));
  // Short to medium, straight and a bit tousled: a side-swept fringe with a few loose flicks.
  save('isaac/hair_front', 220, 250,
    `<path d="M54 148C40 128 34 100 40 74C44 52 58 36 74 28L66 16C82 14 96 14 106 18C112 10 124 6 138 8L134 16C162 18 184 40 188 70L198 76C196 92 192 108 184 124C182 110 178 98 170 88C168 98 164 106 156 112C156 100 152 90 146 82C138 94 126 102 110 106C114 98 116 90 114 84C102 96 86 104 70 106C68 122 64 136 54 148Z" fill="url(#h)" ${out(4, C.hairLine)}/>` +
    stroke('M114 84C122 70 124 54 118 38M146 82C150 66 148 50 140 38M170 88C172 74 170 62 164 52M70 106C68 86 74 64 90 48', 4, C.hairD, 0.85) +
    stroke('M56 88C58 68 66 52 80 42M98 78C106 64 108 52 106 40M132 66C134 54 132 46 128 38', 5, C.hairL, 0.9),
    v('h', '#fbdf90', C.hair));
  save('isaac/eye', 40, 44, `<ellipse cx="20" cy="22" rx="13" ry="16" fill="#fffdf7"/><path d="M5 18Q18 0 35 17" fill="none" ${out(4.5, C.skinL)}/>`);
  save('isaac/pupil', 30, 34, `<circle cx="15" cy="17" r="9.5" fill="#5b93b8"/><circle cx="15" cy="17" r="5.4" fill="#26303c"/><circle cx="18.5" cy="12.5" r="3.4" fill="#fff"/>`);
  save('isaac/eye_closed', 40, 44, stroke('M6 23Q20 34 34 23', 4.5, C.skinL));
  save('isaac/eye_happy', 40, 44, stroke('M6 28Q20 12 34 28', 4.5, C.skinL));
  save('isaac/brow', 50, 22, stroke('M8 14Q24 4 42 10', 6.5, C.hairLine));
  save('isaac/mouth_smile', 70, 44, stroke('M14 14Q34 32 56 11', 4.5, C.skinL));
  save('isaac/mouth_grin', 70, 44, `<path d="M11 10Q34 17 59 8Q55 37 34 37Q15 36 11 10Z" fill="#7c3040" ${out(4, C.skinL)}/><path d="M15 13Q34 19 55 11L53 18Q34 25 17 20Z" fill="#fff"/>`);
  save('isaac/mouth_hmm', 70, 44, stroke('M18 21Q30 14 38 20T54 17', 4.5, C.skinL));

  // ---- torso, 240 x 300: shoulders at y 40, hem at y 280 --------------------
  save('isaac/torso', 240, 300,
    `<path d="M78 34Q120 4 164 34Q172 66 122 74Q70 66 78 34Z" fill="${C.clothD}" ${out()}/>` +
    `<path d="M84 34Q46 38 40 78Q42 170 46 262Q120 284 192 262Q200 170 200 78Q196 40 158 34Q146 64 122 66Q96 64 84 34Z" fill="url(#c)" ${out()}/>` +
    `<path d="M45 252Q120 274 193 252L191 276Q120 296 47 276Z" fill="${C.clothD}" ${out()}/>` +
    stroke('M70 266v14M96 271v14M122 272v15M148 271v14M172 266v14', 3, C.clothL, 0.7) +
    // zip, pouch pockets, cords, shoulder piping
    stroke('M124 68Q128 160 126 266', 4, C.pipe, 0.9) +
    stroke('M112 196Q92 198 72 244M140 196Q160 198 178 244', 4, C.line) +
    stroke('M104 66Q100 86 104 112M146 64Q152 84 148 106', 4.5, C.pipe) + stroke('M104 112v7M148 106v7', 6.5, C.pipe) +
    stroke('M74 40Q86 54 88 84Q88 100 48 116M168 40Q160 54 160 84Q164 100 198 114', 3.2, C.clothL),
    v('c', '#3b3f47', C.cloth));

  // ---- limbs: joint at top centre, next joint near the bottom ----------------
  save('isaac/arm_upper', 90, 160, `<path d="M18 34Q20 10 46 10Q72 12 71 40L67 126Q64 148 45 148Q26 148 24 126Z" fill="url(#c)" ${out()}/>`, v('c', '#3b3f47', C.cloth));
  save('isaac/arm_lower', 90, 150, `<path d="M24 26Q26 6 45 6Q65 6 67 26L63 116H28Z" fill="url(#c)" ${out()}/>` + `<path d="M26 112H65L63 134H29Z" fill="${C.clothD}" ${out()}/>` + stroke('M39 117v13M51 117v13', 3, C.clothL, 0.7), v('c', '#3b3f47', C.cloth));
  const hand = (d, extra = '') => `<path d="${d}" fill="${C.skin}" ${out(4, C.skinL)}/>` + extra;
  // Hands hang down from the wrist at (45, 12).
  save('isaac/hand_relaxed', 90, 90, hand('M31 10H59Q66 28 64 46Q61 66 46 67Q31 66 28 46Q26 26 31 10Z', stroke('M43 62Q42 52 43 46M53 60Q53 52 53 46', 3, C.skinD)) + hand('M58 20Q72 30 70 44Q66 50 60 42'));
  save('isaac/hand_open', 100, 100, hand('M35 10H63Q70 24 68 40L73 66Q72 74 65 70L58 52L59 80Q55 87 50 80L48 54L41 78Q35 82 33 75L36 50L27 62Q20 64 21 56L30 34Z') + hand('M62 18Q80 22 86 38Q86 46 78 43L66 40'));
  save('isaac/hand_point', 90, 110, hand('M31 10H59Q66 26 63 42L56 46L55 88Q50 97 44 88L43 58Q31 60 28 44Q27 26 31 10Z', stroke('M34 50Q44 44 44 36M54 46Q50 42 50 38', 3, C.skinD)) + hand('M57 18Q71 28 66 40Q60 44 54 36'));

  save('isaac/leg_upper', 120, 210, `<path d="M20 24Q24 8 60 8Q98 10 99 34L90 176Q84 198 62 198Q38 198 34 176Z" fill="url(#c)" ${out()}/>`, v('c', C.cloth, '#26282e'));
  save('isaac/leg_lower', 110, 190, `<path d="M28 28Q30 8 55 8Q82 8 83 30L75 150H36Z" fill="url(#c)" ${out()}/><path d="M34 146H77L75 170H37Z" fill="${C.clothD}" ${out()}/>` + stroke('M48 151v14M62 151v14', 3, C.clothL, 0.7) + stroke('M40 30L45 140', 3.4, C.pipe, 0.75), v('c', C.cloth, '#26282e'));
  save('isaac/trainer', 150, 80, `<path d="M30 14Q44 4 70 10L74 22Q90 36 118 38Q138 42 136 60H26Q20 34 30 14Z" fill="#464b56" ${out()}/><path d="M22 56H138Q142 72 130 72H30Q20 72 22 56Z" fill="#fbf7ee" ${out()}/>` + stroke('M76 26L88 18M88 33L98 26M100 37L108 31', 4.5, '#fbf7ee') + stroke('M110 40Q112 50 124 56', 3, C.clothL));
}
