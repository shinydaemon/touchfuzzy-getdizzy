// Living room objects. Each is its own file, so any one can be redrawn or replaced.
import { BLUE, CORAL, CREAM, INK, LILAC, MUSTARD, O, PINK, TEAL, TEALD, WOOD, WOODD, WOODL, at, e, embed, grain, line, many, p, r, save, st, tint, wash } from './paint.mjs';

const f = (n) => 'living_room/' + n;

export function living_room() {
  // ---- walls and floor: one tile, repeated across the room ------------------
  const W = 1040, F = 860;
  const sprig = (x, y) => at(x, y, line('M0 16Q2 0 0 -14', 3, '#eec48f') + `<g fill="#f3cfa0"><ellipse cx="-7" cy="2" rx="8" ry="4" transform="rotate(35 -7 2)"/><ellipse cx="8" cy="-3" rx="8" ry="4" transform="rotate(-35 8 -3)"/></g><circle cx="0" cy="-18" r="6" fill="#f6b9a2"/><circle cx="0" cy="-18" r="2.4" fill="#fff4dd"/>`);
  let s = '<rect width="1040" height="862" fill="url(#wall)"/>';
  for (let x = 0; x < W; x += 130) s += wash(`M${x} 0h65V${F}h-65Z`, '#f8d8a6', 0.5);
  for (let x = 0; x < W; x += 130) for (let y = 0; y < 5; y++) s += sprig(x + 97.5, 70 + y * 150) + sprig(x + 32.5, 145 + y * 150);
  s += '<rect y="670" width="1040" height="192" fill="url(#panel)"/>';
  for (let x = 14; x < W; x += 208) s += r(x, F - 156, 180, 104, 12, '#f9d9b5', 4, '#e0a878') + line(`M${x + 14} ${F - 66}V${F - 142}H${x + 164}`, 5, '#fff0d6', 0.9) + line(`M${x + 16} ${F - 60}H${x + 168}V${F - 138}`, 4, '#e3ab7c', 0.6);
  s += `<rect y="${F - 206}" width="${W}" height="20" fill="${CREAM}"/><rect y="${F - 190}" width="${W}" height="5" fill="#e9c79c"/>` + line(`M-9 ${F - 206}H${W + 9}M-9 ${F - 186}H${W + 9}`, 4, '#d99e70') + wash(`M0 ${F - 184}h${W}v12h-${W}Z`, '#c98a5c', 0.22) +
    `<rect y="${F - 26}" width="${W}" height="28" fill="${CREAM}"/><rect y="${F - 8}" width="${W}" height="8" fill="#ecd0a8"/>` + line(`M-9 ${F - 26}H${W + 9}`, 4, '#d99e70');
  // floorboards, each a slightly different brown
  s += `<rect y="${F}" width="${W}" height="340" fill="#e9b27b"/>`;
  [[0, 54, 120], [54, 74, 330], [128, 98, 60], [226, 114, 420]].forEach(([y, h, o], i) => {
    s += `<rect x="${o}" y="${F + y}" width="520" height="${h}" fill="${i % 2 ? '#e5ab72' : '#eebb87'}"/>`;
    s += line(`M-9 ${F + y}H${W + 9}M${o} ${F + y}v${h}M${o + 520} ${F + y}v${h}`, 4, '#cf9159');
    s += many(5, (k) => { const x = (o + 40 + k * 212) % (W - 170), gy = F + y + h * (0.3 + ((k * 29) % 45) / 100); return line(`M${x} ${gy.toFixed(1)}q60 ${k % 2 ? 7 : -6} 130 0`, 3, '#d59a63', 0.7); });
    s += e(o + 12, F + y + h / 2, 3, 2.4, '#b97a48', 0) + e(o + 508, F + y + h / 2, 3, 2.4, '#b97a48', 0);
  });
  s += `<rect y="${F}" width="${W}" height="34" fill="url(#under)"/>`;
  save(f('wall_tile'), W, 1200, s, `<linearGradient id="wall" x2="0" y2="1"><stop offset="0" stop-color="#fdeacb"/><stop offset="1" stop-color="#fce1b8"/></linearGradient><linearGradient id="panel" x2="0" y2="1"><stop offset="0" stop-color="#f8d5ae"/><stop offset="1" stop-color="#f2c598"/></linearGradient><linearGradient id="under" x2="0" y2="1"><stop offset="0" stop-color="#8a4a2c" stop-opacity=".3"/><stop offset="1" stop-color="#8a4a2c" stop-opacity="0"/></linearGradient>`);
  save(f('rug'), 1300, 220, `<ellipse cx="650" cy="118" rx="644" ry="98" fill="#7a4a2c" opacity=".25"/>` + many(64, (i) => { const a = (i / 64) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); return line(`M${(650 + c * 632).toFixed(1)} ${(106 + q * 94).toFixed(1)}l${(c * 14).toFixed(1)} ${(q * 9 + 5).toFixed(1)}`, 6, CREAM); }) + e(650, 106, 634, 94, TEAL, 5, TEALD) + `<ellipse cx="650" cy="106" rx="574" ry="78" fill="none" stroke="${CREAM}" stroke-width="9" stroke-dasharray="2 26" stroke-linecap="round"/>` + e(650, 106, 500, 60, '#a3d3c8', 4, TEALD) +
    `<ellipse cx="650" cy="106" rx="450" ry="49" fill="none" stroke="${CORAL}" stroke-width="7" stroke-dasharray="26 20" opacity=".8"/>` + many(7, (i) => at(290 + i * 120, 106, `<g transform="scale(1 .5)" fill="#fff4dd" opacity=".85"><ellipse cy="10" rx="17" ry="14"/><ellipse cx="-20" cy="-8" rx="7" ry="9"/><ellipse cx="-7" cy="-19" rx="7" ry="10"/><ellipse cx="8" cy="-19" rx="7" ry="10"/><ellipse cx="21" cy="-8" rx="7" ry="9"/></g>`)));
  save(f('shadow'), 400, 60, '<ellipse cx="200" cy="30" rx="196" ry="28" fill="url(#s)"/>', '<radialGradient id="s"><stop offset=".45" stop-color="#6b3a20" stop-opacity=".42"/><stop offset="1" stop-color="#6b3a20" stop-opacity="0"/></radialGradient>');
  save(f('sunbeam'), 1100, 1000, '<path d="M150 0H610L1090 1000H330Z" fill="url(#b)"/>', '<linearGradient id="b" x1=".2" y1="0" x2=".45" y2="1"><stop offset="0" stop-color="#fffbe2" stop-opacity=".62"/><stop offset="1" stop-color="#fff3c4" stop-opacity=".1"/></linearGradient>');

  // ---- window, bird, curtains ----------------------------------------------
  save(f('window'), 640, 580,
    r(40, 20, 560, 510, 18, CREAM) + r(72, 52, 496, 446, 8, '#bfe5ee') +
    `<clipPath id="w"><rect x="75" y="55" width="490" height="440" rx="6"/></clipPath><g clip-path="url(#w)">${e(480, 140, 44, 44, '#fff0b0', 0)}<path d="M60 390Q180 290 320 380T600 350V500H60Z" fill="#b7dba0"/><path d="M60 440Q220 370 360 430T600 420V500H60Z" fill="#94c784"/><g fill="#fff"><circle cx="150" cy="150" r="26"/><circle cx="184" cy="136" r="34"/><circle cx="222" cy="152" r="26"/><rect x="140" y="150" width="90" height="28" rx="14"/></g>${line('M60 420Q240 380 580 432', 16, '#a9764e')}${[[130, 398], [420, 388], [510, 402]].map(([x, y]) => `<path d="M${x} ${y}q14 -34 40 -30q-2 28 -40 30Z" fill="#7fb56d"/>`).join('')}</g>` +
    line('M320 52V498M72 220H568', 22) + line('M320 52V498M72 220H568', 13, CREAM) + r(8, 522, 624, 34, 10, CREAM));
  save(f('window_bars'), 640, 580, line('M320 52V498M72 220H568', 22) + line('M320 52V498M72 220H568', 13, CREAM) + `<rect x="56" y="36" width="528" height="478" rx="12" fill="none" stroke="${CREAM}" stroke-width="27"/><rect x="72" y="52" width="496" height="446" rx="8" fill="none" ${st(5)}/>` + r(8, 522, 624, 34, 10, CREAM));
  save(f('bird'), 110, 90, p('M18 40L2 30L6 52Z', '#d9735f', 4) + e(52, 48, 36, 28, '#f2826d', 4) + e(60, 56, 22, 17, '#fde0c4', 0) + p('M88 40L106 46L88 52Z', MUSTARD, 3.5) + `<circle cx="72" cy="38" r="5" fill="#2b2732"/>` + line('M46 75v10M60 75v10', 4));
  save(f('bird_wing'), 60, 50, p('M8 12Q34 2 52 18Q40 42 22 38Q10 30 8 12Z', '#d9735f', 4));
  save(f('curtain'), 180, 860, p('M12 8H168Q172 420 160 846Q134 856 118 844Q96 858 78 846Q56 858 38 846Q26 854 16 846Q8 420 12 8Z', CORAL) + wash('M46 34Q52 420 38 838L58 848Q74 420 66 34ZM84 34Q88 420 78 840L100 850Q112 420 104 34ZM124 34Q124 420 118 840L138 850Q150 420 146 34Z', '#c9594c', 0.28) + wash('M20 40Q18 420 24 834L32 838Q30 420 34 40ZM112 40Q116 400 106 836L112 838Q124 400 120 40Z', '#ffd9cc', 0.55) + line('M46 34Q52 420 38 836M84 34Q88 420 78 836M124 34Q124 420 118 836', 4, '#d26f60') + many(18, (i) => { const x = 32 + ((i * 53) % 116), y = 90 + i * 41; return e(x, y, 6, 6, '#ffe3c4', 0); }) + r(6, 6, 168, 26, 8, '#f7ab99', 4));
  save(f('curtain_rail'), 860, 44, line('M22 22H838', 20) + line('M22 22H838', 11, '#c98a5c') + e(18, 22, 13, 13, MUSTARD, 4) + e(842, 22, 13, 13, MUSTARD, 4));

  // ---- plant ----------------------------------------------------------------
  save(f('plant_pot'), 220, 190, p('M34 40H186L168 172Q110 188 52 172Z', '#e58a5f') + r(22, 16, 176, 36, 10, '#f2a077') + line('M50 84Q110 104 170 84', 6, '#fbd3b0') + line('M56 128Q110 146 164 128', 6, '#fbd3b0') + line('M58 116l14 -14l14 18l14 -14l14 16l14 -16l14 12l12 -16', 5, CREAM));
  const leaf = (a, l, w, c) => `<g transform="translate(200 470) rotate(${a})"><path d="M0 0Q${-w} ${-l * 0.55} 0 ${-l}Q${w} ${-l * 0.55} 0 0Z" fill="${c}" ${st(5, '#3f7257')}/><path d="M0 -10V${-l * 0.82}" ${st(4, '#3f7257')} opacity=".6"/>${line(`M0 ${-l*0.3}Q${-w*0.3} ${-l*0.42} ${-w*0.42} ${-l*0.5}M0 ${-l*0.3}Q${w*0.3} ${-l*0.42} ${w*0.42} ${-l*0.5}M0 ${-l*0.52}Q${-w*0.24} ${-l*0.62} ${-w*0.32} ${-l*0.68}M0 ${-l*0.52}Q${w*0.24} ${-l*0.62} ${w*0.32} ${-l*0.68}`, 3, '#3f7257', 0.45)}${wash(`M0 ${-l*0.1}Q${-w*0.9} ${-l*0.55} 0 ${-l*0.96}Q${-w*0.45} ${-l*0.55} 0 ${-l*0.1}Z`, '#e2f5cf', 0.35)}</g>`;
  save(f('plant_leaves'), 400, 490, [[-52, 236, 56, '#6fae83'], [50, 240, 56, '#6fae83'], [-30, 350, 62, '#7fbf90'], [30, 356, 62, '#7fbf90'], [-12, 440, 62, '#93cf9f'], [14, 420, 60, '#93cf9f'], [-76, 180, 46, '#7fbf90'], [76, 184, 46, '#7fbf90']].map((a) => leaf(...a)).join(''));

  // ---- yarn basket ----------------------------------------------------------
  const yarn = (x, y, q, c, d) => e(x, y, q, q, c, 4, d) + line(`M${x - q * 0.75} ${y - q * 0.3}Q${x} ${y - q} ${x + q * 0.75} ${y - q * 0.3}M${x - q * 0.9} ${y + q * 0.2}Q${x} ${y - q * 0.5} ${x + q * 0.9} ${y + q * 0.2}M${x - q * 0.2} ${y - q * 0.9}Q${x - q * 0.6} ${y} ${x} ${y + q * 0.9}`, 4, d, 0.6);
  save(f('yarn_basket'), 260, 210, yarn(84, 72, 46, BLUE, '#4f7ba0') + yarn(176, 76, 44, MUSTARD, '#b9842c') + p('M22 84H238L216 188Q130 202 44 188Z', WOODL) + line('M30 116H230M36 148H224M70 88L82 192M118 88L122 196M166 88L160 194M210 88L196 190', 4, WOODD) + r(14, 74, 232, 24, 12, WOOD));
  save(f('yarn_ball'), 110, 110, yarn(55, 55, 46, CORAL, '#a84a40'));

  // ---- sofa -----------------------------------------------------------------
  const seam = '#5d9d95';
  save(f('sofa'), 840, 400,
    r(70, 372, 44, 26, 6, WOODD) + r(726, 372, 44, 26, 6, WOODD) +
    p('M88 60Q92 22 140 20H700Q748 22 752 60V260H88Z', TEAL) + line('M420 26V230', 4, TEALD) + line('M130 40Q260 30 392 40M448 40Q580 30 712 40', 5, '#c3e6dc') +
    [[190, 96], [318, 96], [522, 96], [650, 96], [254, 154], [586, 154]].map(([x, y]) => line(`M${x - 34} ${y - 20}Q${x - 12} ${y - 4} ${x} ${y}Q${x + 12} ${y - 4} ${x + 34} ${y - 20}M${x} ${y}V${y + 30}`, 3.5, seam, 0.8) + e(x, y, 8, 8, '#a3d3c8', 3.5, TEALD)).join('') +
    wash('M88 186H752V212H88Z', '#2f5f5a', 0.25) +
    r(76, 206, 344, 90, 26, '#93cbc2') + r(420, 206, 344, 90, 26, '#93cbc2') + line('M100 222Q248 212 396 222M444 222Q592 212 740 222', 5, '#c8eae0') + line('M96 276Q248 288 400 276M440 276Q592 288 744 276', 3, seam) +
    r(70, 286, 700, 92, 14, TEAL) + wash('M74 292H766V306H74Z', '#2f5f5a', 0.22) + `<path d="M104 362H736" ${st(3, '#c3e6dc')} stroke-dasharray="10 12"/>` +
    p('M18 140Q22 104 62 104Q102 104 104 140V378H26Q18 376 18 366Z', '#93cbc2') + p('M822 140Q818 104 778 104Q738 104 736 140V378H814Q822 376 822 366Z', '#93cbc2') + line('M34 146Q40 122 62 120M34 170V350M806 146Q800 122 778 120M806 170V350', 5, '#c8eae0') + `<path d="M88 150V362M752 150V362" ${st(3, seam)} stroke-dasharray="9 11"/>`);
  save(f('cushion_mustard'), 190, 170, p('M20 24Q95 38 170 22Q158 86 172 148Q95 134 18 150Q32 88 20 24Z', MUSTARD) + line('M56 60L134 116M134 60L56 116', 5, '#d69a34') + e(95, 88, 9, 9, '#d69a34', 0));
  save(f('cushion_pink'), 190, 170, p('M20 24Q95 38 170 22Q158 86 172 148Q95 134 18 150Q32 88 20 24Z', PINK) + [[60, 64], [130, 62], [95, 92], [58, 116], [132, 116]].map(([x, y]) => e(x, y, 9, 9, CREAM, 0)).join(''));
  save(f('blanket'), 320, 210, p('M20 22Q160 8 300 22L306 170Q290 186 276 170Q258 188 240 172Q220 190 202 174Q180 192 160 176Q140 192 118 174Q98 190 80 172Q62 188 44 172Q28 186 14 170Z', '#c9b3dc', 5, '#7d6296') + line('M24 62H296M20 104H300M18 144H302', 9, '#e6d8f0') + line('M80 24V168M160 20V170M240 24V168', 9, '#e6d8f0', 0.7));
  save(f('blanket_lump'), 280, 170, p('M10 160Q20 60 90 34Q150 4 210 40Q262 70 270 160Z', '#c9b3dc', 5, '#7d6296') + line('M34 104Q140 40 252 104M18 142Q140 90 264 142', 9, '#e6d8f0'));
  // ---- picture --------------------------------------------------------------
  save(f('picture'), 300, 240, line('M150 6L70 40M150 6L230 40', 4) + r(20, 36, 260, 190, 12, WOOD) + r(42, 58, 216, 146, 4, '#d7ecd9') + `<path d="M42 160Q150 134 258 160V204H42Z" fill="${BLUE}"/>` + p('M104 150Q96 184 150 184Q206 184 208 146Q186 158 164 150Q170 118 146 108Q118 104 114 128Q108 140 104 150Z', '#fff8d8', 4) + p('M116 122L92 128L116 136Z', MUSTARD, 3.5) + p('M116 100Q112 74 146 78Q160 82 156 104Z', '#4b4458', 4) + r(104, 98, 62, 9, 4, '#4b4458', 0) + `<circle cx="130" cy="122" r="4.5" fill="#2b2732"/>`);

  // ---- lamp -----------------------------------------------------------------
  save(f('lamp_stand'), 180, 560, e(90, 534, 74, 18, WOODD) + line('M90 20V528', 18) + line('M90 20V528', 9, WOODL) + e(90, 300, 14, 14, WOODL));
  save(f('lamp_shade'), 260, 190, p('M78 14H182L244 164Q130 190 16 164Z', '#f8d98c') + line('M20 156Q130 182 240 156', 8, CORAL) + line('M104 22L78 164M156 22L182 164', 4, '#dcb35c') + [[60, 116], [100, 70], [130, 128], [160, 74], [198, 118], [130, 40]].map(([x, y]) => p(`M${x} ${y - 11}l3.4 7.4l8 1l-6 5.4l1.6 8l-7 -4l-7 4l1.6 -8l-6 -5.4l8 -1Z`, '#fff6d0', 0)).join('') + wash('M84 20L34 156Q44 160 56 161L98 20Z', '#fffbe0', 0.5));
  save(f('lamp_cord'), 40, 140, line('M20 4V104', 4) + e(20, 118, 12, 14, CORAL, 4));
  save(f('lamp_glow'), 800, 800, `<circle cx="400" cy="400" r="390" fill="url(#g)"/>`, `<radialGradient id="g"><stop offset="0" stop-color="#fff8d0" stop-opacity="1"/><stop offset=".5" stop-color="#ffe68a" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>`);

  // ---- side table, vase -----------------------------------------------------
  save(f('side_table'), 420, 270, p('M56 40L44 258M364 40L376 258', 'none', 22) + p('M56 40L44 258M364 40L376 258', 'none', 12, WOODL) + r(40, 40, 340, 44, 8, WOOD) + r(140, 50, 140, 28, 6, WOODL, 3.5) + e(210, 64, 8, 8, MUSTARD, 4) + wash('M44 44H376V52H44Z', '#7a4a2c', 0.3) + r(12, 12, 396, 34, 14, WOODL) + grain(20, 14, 380, 30) + line('M30 20H380', 4, '#fbdcae'));
  save(f('vase'), 120, 170, p('M40 12H80Q76 40 92 62Q116 98 92 140Q80 160 60 160Q40 160 28 140Q4 98 28 62Q44 40 40 12Z', BLUE, 5, '#4f7ba0') + line('M20 98Q40 84 60 98T100 98', 8, CREAM) + line('M24 122Q42 110 60 122T96 122', 5, '#cfe4f3') + line('M36 52Q26 70 26 86', 6, '#dcedf8') + r(34, 6, 52, 16, 8, '#a9cbe5', 4, '#4f7ba0'));
  const flower = (x, y, c) => line(`M100 178Q${(x + 100) / 2} ${(y + 200) / 2} ${x} ${y}`, 6, '#5f9a6e') + [0, 72, 144, 216, 288].map((a) => e(x + Math.cos((a * Math.PI) / 180) * 17, y + Math.sin((a * Math.PI) / 180) * 17, 14, 14, c, 3)).join('') + e(x, y, 11, 11, '#fff0a8', 3);
  save(f('flowers'), 200, 190, flower(46, 66, PINK) + flower(152, 62, '#c9b3dc') + flower(100, 36, CORAL));

  // ---- cuckoo clock ---------------------------------------------------------
  save(f('clock'), 240, 300, r(46, 88, 148, 190, 10, WOOD) + grain(52, 150, 136, 120) + p('M120 10L226 104L206 118L120 46L34 118L14 104Z', '#b5605a') + [[56, 76, -40], [88, 48, -40], [152, 48, 40], [184, 76, 40]].map(([x, y, a]) => at(x, y, p('M0 0Q-12 -14 0 -26Q12 -14 0 0Z', '#7fbf90', 3, '#3f7257'), a)).join('') + e(120, 26, 9, 9, MUSTARD, 3.5) + [[62, 262], [178, 262], [62, 150], [178, 150]].map(([x, y]) => e(x, y, 6, 6, CORAL, 3)).join('') + r(92, 78, 56, 60, 8, '#5b3a34', 4) + e(120, 206, 54, 54, CREAM) + line('M120 162v9M120 241v9M76 206h9M155 206h9', 5) + line('M120 206V176M120 206L142 216', 6) + e(120, 206, 6, 6, O, 0));
  save(f('clock_door'), 68, 74, r(5, 5, 58, 64, 7, WOODL, 4) + e(50, 38, 4, 4, O, 0));
  save(f('clock_pendulum'), 60, 170, line('M30 4V130', 6) + e(30, 138, 22, 22, MUSTARD));
  save(f('cuckoo'), 130, 80, line('M4 46l10 -14l10 26l10 -26l10 26l10 -22', 5, '#8b93a5') + e(84, 42, 28, 25, BLUE, 4) + p('M108 36L128 42L108 50Z', MUSTARD, 3.5) + `<circle cx="94" cy="33" r="5" fill="#2b2732"/>` + p('M72 18Q76 4 88 14Z', '#5e8fb8', 3.5));

  save(f('pouffe'), 260, 160, r(40, 128, 26, 24, 5, WOODD, 4) + r(194, 128, 26, 24, 5, WOODD, 4) + p('M18 60Q14 22 60 18H200Q246 22 242 60L238 112Q232 134 200 134H60Q28 134 22 112Z', CORAL) + line('M20 66Q130 86 240 66', 5, '#d26f60') + line('M74 80Q70 106 78 132M130 84V134M186 80Q190 106 182 132', 4, '#d26f60') + line('M40 38Q130 14 220 38', 5, '#ffc2b2') + line('M130 34L70 66M130 34L190 66M130 34V74', 3, '#d26f60', 0.8) + e(130, 33, 13, 8, '#ffc2b2', 3.5, '#d26f60') + `<path d="M34 116Q130 140 226 116" fill="none" ${st(3, '#ffd9cc')} stroke-dasharray="9 10"/>`);

  // ---- television -----------------------------------------------------------
  save(f('tv_cabinet'), 540, 220, r(50, 186, 34, 28, 5, WOODD, 4) + r(456, 186, 34, 28, 5, WOODD, 4) + r(18, 30, 504, 160, 14, WOOD) + wash('M22 44H518V56H22Z', '#7a4a2c', 0.3) + r(8, 12, 524, 32, 12, WOODL) + line('M24 20H510', 4, '#fbdcae') + r(44, 64, 214, 104, 8, WOODL, 4) + r(282, 64, 214, 104, 8, WOODL, 4) + grain(52, 70, 170, 92) + grain(320, 70, 170, 92) + e(236, 116, 8, 8, MUSTARD, 4) + e(304, 116, 8, 8, MUSTARD, 4));
  save(f('tv'), 420, 330, r(120, 296, 180, 24, 8, '#4b4458', 4, '#2b2732') + line('M210 20L150 0M210 20L270 0', 6, '#4b4458') + r(14, 18, 392, 284, 28, '#5b5468', 5, '#2b2732') + r(38, 42, 344, 222, 18, '#39505c', 4, '#2b2732') + line('M66 92L112 64M66 128L150 72', 8, '#5f7c88') + e(346, 283, 7, 7, CORAL, 0) + e(320, 283, 6, 6, MUSTARD, 0) + e(296, 283, 6, 6, TEAL, 0) + line('M40 283H110', 6, '#7a7090') + line('M34 30H360', 4, '#867c98'));
  save(f('tv_sea'), 360, 240, `<clipPath id="t"><rect x="10" y="10" width="340" height="218" rx="16"/></clipPath><g clip-path="url(#t)"><rect width="360" height="240" fill="#79cbe0"/><path d="M0 190Q90 166 180 190T360 184V240H0Z" fill="#f4d79c"/>${line('M50 206Q36 170 54 146T46 100', 11, '#5aa57f')}${line('M308 204Q324 172 304 150T314 112', 11, '#5aa57f')}<g fill="#d8f4fa"><circle cx="110" cy="70" r="9"/><circle cx="126" cy="44" r="6"/><circle cx="256" cy="60" r="8"/></g></g>`);
  save(f('tv_fish'), 120, 80, p('M30 40L6 16Q14 40 6 64Z', '#f08a4b', 4) + e(66, 40, 40, 27, '#ffab5e', 4) + line('M64 16Q52 40 64 64M84 20Q74 40 84 60', 5, CREAM) + e(90, 33, 8, 8, '#fff', 0) + `<circle cx="92" cy="33" r="4" fill="#2b2732"/>`);

  // ---- cardboard box --------------------------------------------------------
  save(f('box_back'), 340, 130, p('M40 46H300V120H40Z', '#a97544') + p('M40 46L10 14L62 8L88 46Z', '#e0ae76') + p('M300 46L330 14L278 8L252 46Z', '#e0ae76'));
  save(f('box_front'), 300, 180, r(20, 14, 260, 154, 4, '#d9a066') + r(20, 74, 260, 26, 0, '#ecc594', 0) + line('M20 74H280M20 100H280', 3, '#c08850') + `<path d="M30 24H270" ${st(3, '#c08850')} stroke-dasharray="4 9"/>` + at(84, 134, `<g fill="none" ${st(5, '#a9764e')}><path d="M0 14Q-24 -4 -12 -14Q-2 -18 0 -8Q2 -18 12 -14Q24 -4 0 14Z"/></g>`) + line('M210 154V126M198 138L210 124L222 138M250 154V126M238 138L250 124L262 138', 5));

  // ---- bookcase and cupboard --------------------------------------------------
  save(f('bookcase'), 440, 580, r(16, 20, 408, 540, 12, WOOD) + grain(18, 40, 18, 500) + r(36, 42, 368, 120, 6, WOODD, 4) + r(36, 180, 368, 160, 6, WOODD, 4) + r(36, 362, 368, 180, 6, '#7a4d33', 4) + wash('M38 44H402V62H38ZM38 182H402V204H38Z', '#5b3a24', 0.35) + r(6, 8, 428, 26, 8, WOODL) + line('M20 15H416', 4, '#fbdcae') + line('M40 168H400M40 350H400', 6, WOODL) +
    // top shelf: little books, a globe and a photo of a fish
    r(52, 86, 26, 74, 4, TEAL, 4) + r(80, 72, 30, 88, 4, CREAM, 4) + r(112, 92, 24, 68, 4, PINK, 4) + line('M58 104H72M86 92H104M86 142H104M118 108H130', 4, '#fffaf0') +
    line('M206 158H242M224 158V134', 6) + e(224, 106, 27, 27, BLUE, 4) + wash('M206 92q12 -14 22 -8q-2 14 -12 16q-8 0 -10 -8ZM226 112q14 -8 20 2q-6 14 -14 12q-8 -4 -6 -14Z', '#7fb56d', 1) + line('M200 88Q190 132 236 134', 4, MUSTARD) +
    r(276, 96, 66, 62, 5, MUSTARD, 4) + r(284, 104, 50, 46, 3, '#bfe5ee', 3) + e(309, 127, 13, 8, CORAL, 3) + p('M322 127l10 -7v14Z', CORAL, 3) + r(350, 84, 24, 76, 4, LILAC, 4) + r(376, 98, 22, 62, 4, CORAL, 4));
  [['1', 40, 136, CORAL], ['2', 34, 120, TEAL], ['3', 46, 144, MUSTARD], ['4', 36, 112, '#c9b3dc'], ['5', 42, 130, BLUE]].forEach(([n, w, h, c]) => save(f('book_' + n), w + 12, h + 12, r(6, 6, w, h, 5, c, 4) + line(`M12 28H${w}M12 ${h - 16}H${w}`, 4, CREAM)));
  save(f('cupboard_door'), 200, 200, r(8, 8, 184, 184, 6, WOODL) + r(32, 32, 136, 136, 6, WOOD, 4) + grain(38, 38, 124, 124) + line('M40 160V40H160', 4, '#ecb880') + e(170, 100, 9, 9, MUSTARD, 4));

  // ---- goldfish ---------------------------------------------------------------
  save(f('fish_stand'), 260, 250, p('M60 40L48 238M200 40L212 238', 'none', 20) + p('M60 40L48 238M200 40L212 238', 'none', 10, WOODL) + r(14, 14, 232, 34, 14, WOODL));
  save(f('fishbowl_back'), 220, 200, `<path d="M52 20H168Q214 60 204 122Q190 186 110 188Q30 186 16 122Q6 60 52 20Z" fill="#dff3f8"/><path d="M22 72Q66 60 110 72T198 72Q212 110 198 142Q176 186 110 188Q44 186 22 142Q8 110 22 72Z" fill="#8fd3e6"/><path d="M36 160Q110 144 184 160Q160 187 110 188Q60 187 36 160Z" fill="#f4d79c"/>` + line('M160 160Q172 132 158 112', 8, '#5aa57f') + line('M62 164Q50 140 62 118', 6, '#6fb88f') + p('M96 164V146Q98 134 112 134Q126 134 128 146V164Z', '#e8b59a', 3, '#a97a62') + e(112, 156, 7, 8, '#7a4f45', 0) + [[50, 168, CORAL], [78, 172, MUSTARD], [146, 172, LILAC], [170, 166, CORAL]].map(([x, y, c]) => e(x, y, 7, 5, c, 0)).join('') + [[140, 96, 4], [148, 84, 3], [142, 76, 2.4]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#fff" opacity=".8"/>`).join(''));
  save(f('fishbowl_front'), 220, 200, `<path d="M52 20H168Q214 60 204 122Q190 186 110 188Q30 186 16 122Q6 60 52 20Z" fill="none" ${st(5, '#5e93a8')}/>` + r(44, 10, 132, 18, 9, '#eefafd', 4, '#5e93a8') + line('M34 104Q30 74 50 52', 8, '#fff', 0.9));
  save(f('goldfish'), 90, 60, p('M24 30L4 12Q12 30 4 48Z', '#f08a4b', 3.5) + e(50, 30, 28, 19, '#ff9d4f', 3.5) + e(64, 25, 6, 6, '#fff', 0) + `<circle cx="66" cy="25" r="3" fill="#2b2732"/>`);

  // ---- on the walls -------------------------------------------------------------
  const flags = [CORAL, MUSTARD, TEAL, PINK, BLUE, LILAC];
  save(f('bunting'), 760, 130, line('M10 16Q380 120 750 16', 5) + many(11, (i) => { const t = (i + 0.5) / 11, x = 10 + 740 * t, y = 16 + 104 * 2 * t * (1 - t), a = Math.atan2(208 * (1 - 2 * t), 740) * 57.3; return at(x.toFixed(1), y.toFixed(1), p('M-25 0H25L0 46Z', flags[i % 6], 4) + (i % 2 ? e(0, 15, 5, 5, CREAM, 0) : line('M-10 12H10', 4, CREAM)), a.toFixed(1)); }));
  save(f('shelf'), 420, 210, wash('M40 190H390L374 206H60Z', '#8a5a3a', 0.25) + p('M70 172v30l26 -30ZM350 172v30l-26 -30Z', WOODD, 4) + r(20, 158, 380, 20, 8, WOODL) + line('M34 164H384', 3, '#fbdcae') +
    p('M52 112H104L98 158H58Z', CORAL, 4) + [[-36, 34], [-12, 46], [14, 46], [38, 32]].map(([a, l]) => at(78, 114, p(`M0 0Q-13 ${-l / 2} 0 ${-l}Q13 ${-l / 2} 0 0Z`, '#7fbf90', 3.5, '#3f7257'), a)).join('') +
    r(140, 88, 24, 70, 4, BLUE, 4) + r(166, 98, 22, 60, 4, MUSTARD, 4) + at(204, 156, r(-10, -64, 22, 64, 4, PINK, 4), 13) +
    e(278, 130, 27, 28, CREAM, 4) + e(278, 88, 19, 18, CREAM, 4) + p('M264 76L262 58L276 70ZM280 70L294 58L292 76Z', CREAM, 4) + line('M271 88h1M285 88h1', 5, INK) + line('M274 96q4 4 8 0', 3) + r(262, 102, 32, 9, 4, TEAL, 3) + line('M302 146Q322 140 314 122', 6, CREAM) + line('M302 146Q322 140 314 122', 2) +
    r(340, 122, 40, 36, 6, LILAC, 4) + line('M340 136H380', 4, CREAM));
  save(f('paw_picture'), 190, 210, line('M95 6L50 36M95 6L140 36', 4) + r(14, 34, 162, 166, 10, MUSTARD) + r(32, 52, 126, 130, 4, CREAM, 4) + `<g fill="#7fbdb5" transform="translate(95 122)"><ellipse cy="16" rx="26" ry="21"/><ellipse cx="-32" cy="-10" rx="10" ry="14"/><ellipse cx="-12" cy="-28" rx="10" ry="15"/><ellipse cx="13" cy="-28" rx="10" ry="15"/><ellipse cx="33" cy="-10" rx="10" ry="14"/></g>`);
  save(f('mirror'), 190, 230, e(95, 116, 84, 104, MUSTARD) + e(95, 116, 66, 86, '#d9eef2', 4) + line('M58 100L92 54M62 134L122 58', 8, '#fff', 0.9) + p('M95 22Q72 -2 66 12Q68 26 95 24Q122 26 124 12Q118 -2 95 22Z', CORAL, 4));
  // the family portrait: a frame, and three sitters who will not keep still
  save(f('portrait_back'), 400, 330, line('M200 6L110 44M200 6L290 44', 5) + r(12, 42, 376, 276, 20, WOOD) + r(38, 68, 324, 222, 8, '#cfe3c8', 4) + many(7, (i) => e(66 + i * 46, 96 + (i % 2) * 40, 8, 8, '#e3f0d8', 0)));
  for (const who of ['isaac', 'annabelle']) save(f('portrait_' + who), 150, 200, embed('ui/bust_' + who, 7, 12, 0.52));
  save(f('portrait_matilda'), 150, 180, embed('matilda/mane', 15, 66, 0.5) + embed('ui/matilda', 2, 4, 0.56));
  save(f('portrait_front'), 400, 330, `<path d="M12 62Q12 42 32 42H368Q388 42 388 62V298Q388 318 368 318H32Q12 318 12 298ZM38 76V282Q38 290 46 290H354Q362 290 362 282V76Q362 68 354 68H46Q38 68 38 76Z" fill="${WOOD}" fill-rule="evenodd" ${st(5)}/>` + line('M25 296V55H374', 4, WOODL) + r(146, 286, 108, 28, 8, MUSTARD, 4) + '<path d="M200 308q-15 -9 -8 -15q6 -3 8 3q2 -6 8 -3q7 6 -8 15Z" fill="#c9594c"/>');

  // ---- cat bed ----------------------------------------------------------------
  save(f('bed_back'), 520, 170, p('M20 150Q16 40 120 24Q260 4 400 24Q504 40 500 150Z', '#e89aa0', 5, '#99545c') + p('M62 150Q70 74 150 62Q260 48 370 62Q450 74 458 150Z', '#fbe3da', 4, '#d9a49c') + many(8, (i) => line(`M${116 + i * 40} ${92 + (i % 2) * 22}q8 -12 16 0q8 -12 16 0`, 3.5, '#eec0b4')) + line('M46 116Q56 52 130 44Q260 26 390 44Q464 52 474 116', 4, '#fbc9c6'));
  save(f('bed_front'), 520, 120, p('M14 34Q40 14 70 36Q260 74 450 36Q480 14 506 34Q514 88 460 102Q260 122 60 102Q6 88 14 34Z', '#f3b0a6', 5, '#99545c') + line('M50 60Q260 98 470 60', 5, '#fff4dd') + many(11, (i) => { const x = 78 + i * 36.4, y = 82 - ((x - 260) / 210) ** 2 * 20; return e(x, y, 7, 7, i % 2 ? CREAM : '#e4808a', 0); }) + at(260, 84, '<g fill="#99545c"><ellipse cy="8" rx="13" ry="10"/><ellipse cx="-15" cy="-5" rx="5" ry="7"/><ellipse cx="-5" cy="-13" rx="5" ry="7"/><ellipse cx="6" cy="-13" rx="5" ry="7"/><ellipse cx="16" cy="-5" rx="5" ry="7"/></g>'));

  // ---- places that need a helper --------------------------------------------
  // a gap under the sofa where a dust bunny lives, and a mouse hole in the wall
  save(f('den'), 180, 110, p('M12 104V70Q14 12 90 10Q166 12 168 70V104Z', '#3c3340', 5, TEALD) + `<path d="M24 104V74Q28 26 90 24Q152 26 156 74V104Z" fill="#2a2430"/>` + line('M12 104H168', 5, TEALD));
  save(f('mouse_hole'), 150, 150, p('M10 144V74Q12 10 75 8Q138 10 140 74V144Z', WOOD) + `<path d="M28 144V78Q30 28 75 26Q120 28 122 78V144Z" fill="#3a2a2c" ${st(4)}/>` + line('M44 14L50 30M106 14L100 30', 4));
  save(f('hole_eyes'), 80, 40, e(24, 20, 14, 15, '#fff8d8', 0) + e(56, 20, 14, 15, '#fff8d8', 0) + e(26, 22, 7, 8, '#2b2732', 0) + e(54, 22, 7, 8, '#2b2732', 0));
  const fluff = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, q = a + Math.PI / 18; return `${i ? 'L' : 'M'}${(60 + Math.cos(a) * 40).toFixed(1)} ${(66 + Math.sin(a) * 34).toFixed(1)}L${(60 + Math.cos(q) * 53).toFixed(1)} ${(66 + Math.sin(q) * 45).toFixed(1)}`; }).join('') + 'Z';
  save(f('dust_bunny'), 120, 120, p('M44 40Q30 8 42 6Q56 8 54 38ZM68 38Q70 8 82 6Q94 12 78 42Z', '#c9bfd2', 4, '#7d7189') + p(fluff, '#d8d0df', 4, '#7d7189') + e(46, 62, 9, 11, '#fff', 0) + e(74, 62, 9, 11, '#fff', 0) + e(48, 64, 5, 6, '#2b2732', 0) + e(72, 64, 5, 6, '#2b2732', 0) + e(34, 78, 7, 4.5, '#f3b0a6', 0) + e(86, 78, 7, 4.5, '#f3b0a6', 0) + line('M54 78Q60 84 66 78', 4, '#7d7189'));
  save(f('house_mouse'), 120, 110, line('M92 92Q122 90 112 62', 5, '#d9889a') + e(34, 30, 20, 20, '#cdb39c', 4) + e(84, 30, 20, 20, '#cdb39c', 4) + e(34, 31, 11, 11, PINK, 0) + e(84, 31, 11, 11, PINK, 0) + p('M20 84Q20 34 59 34Q98 34 98 84Q98 102 59 102Q20 102 20 84Z', '#dcc4ae', 4) + e(44, 62, 7, 9, '#2b2732', 0) + e(74, 62, 7, 9, '#2b2732', 0) + e(46, 59, 2.4, 2.8, '#fff', 0) + e(76, 59, 2.4, 2.8, '#fff', 0) + e(59, 76, 6, 4.5, '#e58a9a', 0) + line('M52 84Q59 90 66 84', 3.6) + line('M30 74L12 70M30 80L12 84M88 74L106 70M88 80L106 84', 2.6));
  // the hat box on top of the bookcase
  save(f('hatbox'), 200, 140, p('M24 40H176L170 128Q100 140 30 128Z', PINK) + line('M52 46L55 130M84 48V134M116 48V134M148 46L145 130', 11, CREAM) + p('M24 40H176L170 128Q100 140 30 128Z', 'none'));
  save(f('hatbox_lid'), 220, 70, p('M14 34Q14 12 110 12Q206 12 206 34V52Q110 66 14 52Z', CORAL) + p('M110 26Q80 2 70 16Q74 32 110 30Q146 32 150 16Q140 2 110 26Z', MUSTARD, 4));
  save(f('hat'), 180, 120, e(90, 92, 82, 20, '#6a78cc', 5, '#3f4a92') + p('M44 90Q40 22 90 18Q140 22 136 90Q90 104 44 90Z', '#8c9ae8', 5, '#3f4a92') + p('M43 72Q90 90 137 72L136 90Q90 104 44 90Z', MUSTARD, 4, '#3f4a92') + e(126, 74, 13, 13, CORAL, 4, '#3f4a92'));

  // ---- toys -------------------------------------------------------------------
  save('toys/mouse', 140, 110, line('M112 74Q142 70 130 40', 6, '#d9889a') + p('M18 78Q30 34 78 34Q120 38 118 82Q70 94 18 78Z', '#b7bfd0', 5, '#5a6078') + e(62, 36, 17, 17, '#f3b0c0', 4.5, '#5a6078') + e(18, 76, 7, 6, '#e8708a', 0) + `<circle cx="42" cy="62" r="5" fill="#2b2732"/>` + line('M80 64v14M92 64v14', 4, '#5a6078'));
  save('toys/fish', 140, 110, p('M100 56L132 24Q126 56 132 88Z', '#5ab0c4', 5, '#2f6f82') + p('M10 56Q40 18 74 24Q104 32 106 56Q104 82 74 90Q40 94 10 56Z', '#83d0de', 5, '#2f6f82') + line('M70 30Q56 56 70 84', 5, CREAM) + line('M82 44q6 6 0 12q6 6 0 12', 4, '#2f6f82') + `<circle cx="36" cy="50" r="6.5" fill="#2b2732"/><circle cx="38" cy="48" r="2.2" fill="#fff"/>`);
  save('toys/bell_ball', 120, 120, e(60, 62, 46, 46, MUSTARD, 5, '#a06f1e') + `<path d="M26 40Q60 58 94 40M22 78Q60 92 98 78" fill="none" ${st(5, '#fff0b8')}/>` + e(60, 62, 8, 8, '#a06f1e', 0) + line('M60 66V96M44 92H76', 6, '#a06f1e') + e(60, 14, 8, 8, 'none', 5, '#a06f1e'));
  save('toys/feather', 150, 130, line('M12 118L66 66', 9) + line('M12 118L66 66', 4, WOODL) + p('M60 70Q60 24 128 10Q142 56 76 82Z', '#f2715f', 5, '#8a3a3a') + p('M62 74Q86 40 140 56Q124 98 72 86Z', MUSTARD, 5, '#a06f1e') + line('M66 72L118 26M70 78L120 66', 4, CREAM, 0.8));
  save('toys/spring', 120, 130, line('M32 116H88C104 108 96 98 62 96C24 94 24 82 60 80C98 78 98 66 62 64C26 62 28 52 60 48', 9, '#4d857f') + line('M32 116H88C104 108 96 98 62 96C24 94 24 82 60 80C98 78 98 66 62 64C26 62 28 52 60 48', 4, '#a3e0d2') + e(62, 26, 19, 19, '#c98ad0', 5, '#74407c') + line('M54 24v1M70 24v1M56 32Q62 37 68 32', 5, '#3b2342'));

  // ---- little bits that fly about -----------------------------------------------
  save('fx/leaf', 50, 40, p('M6 32Q8 6 44 6Q42 34 6 32Z', '#7fbf90', 3.5, '#3f7257'));
  save('fx/plume', 60, 40, p('M6 32Q14 4 54 6Q46 34 6 32Z', CREAM, 3.5, '#c9a98c') + line('M8 32Q28 22 46 12', 3, '#c9a98c'));
  save('fx/drop', 40, 50, p('M20 6Q38 28 32 38Q20 50 8 38Q2 28 20 6Z', '#9adcee', 3.5, '#4f9fb8'));
  save('fx/star', 70, 70, p('M35 6L43 26L64 28L48 42L53 63L35 52L17 63L22 42L6 28L27 26Z', '#ffe27a', 4, '#c98f2c'));
  save('fx/heart', 60, 56, p('M30 50Q4 32 6 18Q10 4 24 10Q30 14 30 20Q30 14 36 10Q50 4 54 18Q56 32 30 50Z', '#f2826d', 4, '#a84a40'));
  save('fx/paw', 90, 90, `<g fill="#fff">${e(45, 58, 22, 18, '#fff', 0)}${e(17, 38, 9, 12, '#fff', 0)}${e(35, 22, 9, 13, '#fff', 0)}${e(56, 22, 9, 13, '#fff', 0)}${e(74, 38, 9, 12, '#fff', 0)}</g>`);
  save('fx/moon', 160, 160, `<path d="M104 14A68 68 0 1 0 146 108A56 56 0 0 1 104 14Z" fill="#fff0b0" ${st(5, '#d9b25a')}/>`);
}
