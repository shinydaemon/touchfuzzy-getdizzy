// The home screen: Matilda's house, the lawn, her toy basket and the title.
import { readFileSync } from 'node:fs';
import opentype from 'opentype.js';
import { BLUE, CORAL, CREAM, LILAC, MUSTARD, O, PINK, TEAL, TEALD, WOOD, WOODD, WOODL, at, e, embed, grain, line, many, p, r, save, st, tint, wash } from './paint.mjs';

const f = (n) => 'home/' + n;
const G = '#4f8a5a';
const flower = (x, y, c, s = 1) => at(x, y, line('M0 0V34', 5, G) + many(5, (i) => { const a = (i * 72 * Math.PI) / 180; return e((Math.cos(a) * 11).toFixed(1), (Math.sin(a) * 11).toFixed(1), 9, 9, c, 2.5); }) + e(0, 0, 7, 7, '#fff0a8', 2.5), 0, s);
const tuft = (x, y, s = 1) => at(x, y, line('M-14 0Q-12 -14 -18 -22M0 0V-28M14 0Q12 -14 18 -22', 5, '#5fa367'), 0, s);

export function home() {
  // ---- sky, hills and lawn. Its middle is the middle of the screen, and it runs on for odd-shaped screens.
  const W = 2800, H = 2600, X = 440, Y = 400; // room (0, 0) is at (X, Y)
  const way = `M${X + 1190} ${Y + 868}H${X + 1370}Q${X + 1330} ${Y + 1000} ${X + 1010} ${Y + 1240}T${X + 900} ${H}H${X + 420}Q${X + 460} ${Y + 1330} ${X + 760} ${Y + 1180}T${X + 1190} ${Y + 868}Z`;
  save(f('backdrop'), W, H,
    `<rect width="${W}" height="${H}" fill="url(#sky)"/><circle cx="${X + 1790}" cy="${Y + 330}" r="150" fill="#fff6c8" opacity=".45"/><circle cx="${X + 1790}" cy="${Y + 330}" r="92" fill="#fff0ad"/>` +
    wash(`M0 ${Y + 640}Q400 ${Y + 420} 900 ${Y + 600}T1900 ${Y + 560}T${W} ${Y + 610}V${H}H0Z`, '#c6e3b0', 1) + wash(`M0 ${Y + 720}Q500 ${Y + 560} 1100 ${Y + 700}T2200 ${Y + 660}T${W} ${Y + 700}V${H}H0Z`, '#aed79b', 1) +
    many(9, (i) => { const x = 60 + i * 330 + (i % 2) * 60, y = Y + 660 + (i % 3) * 22; return at(x, y, r(-9, -10, 18, 60, 5, '#b97a48', 4) + e(0, -58, 52, 62, i % 2 ? '#8cc58a' : '#7ab883', 5, G) + line('M-24 -70q10 -18 26 -18M-8 -34q14 8 26 -4', 4, '#c3e6b4', 0.9)); }) +
    // picket fence
    many(44, (i) => { const x = i * 65; return p(`M${x} ${Y + 860}V${Y + 752}l17 -20l17 20V${Y + 860}Z`, '#fffaf0', 4, '#b98a66'); }) + line(`M-9 ${Y + 782}H${W + 9}M-9 ${Y + 832}H${W + 9}`, 14, '#b98a66') + line(`M-9 ${Y + 782}H${W + 9}M-9 ${Y + 832}H${W + 9}`, 7, '#fffaf0') +
    `<path d="M0 ${Y + 868}Q700 ${Y + 842} 1400 ${Y + 860}T${W} ${Y + 862}V${H}H0Z" fill="url(#lawn)" ${st(5, '#6aa865')}/>` +
    // path from the front door
    `<clipPath id="way"><path d="${way}"/></clipPath><path d="M${X + 1190} ${Y + 868}H${X + 1370}Q${X + 1330} ${Y + 1000} ${X + 1010} ${Y + 1240}T${X + 900} ${H}H${X + 420}Q${X + 460} ${Y + 1330} ${X + 760} ${Y + 1180}T${X + 1190} ${Y + 868}Z" fill="#f3dcae" ${st(5, '#d3b27a')}/>` +
    '<g clip-path="url(#way)">' + many(16, (i) => { const t = i / 15, x = X + 1250 - 640 * t ** 1.05 + (i % 2 ? 46 : -34) * (0.7 + t), y = Y + 900 + 620 * t; return e(x.toFixed(0), y.toFixed(0), (26 + t * 34).toFixed(0), (9 + t * 13).toFixed(0), '#e6c78f', 0); }) + '</g>' +
    many(70, (i) => { const x = (i * 197) % W, y = Y + 905 + ((i * 131) % 1240); return (x > X + 300 && x < X + 1360 && y > Y + 880) ? '' : i % 4 ? tuft(x, y, 0.8 + ((i * 7) % 5) / 10) : flower(x, y - 20, [CORAL, '#ffffff', LILAC, MUSTARD][(i / 4) % 4 | 0], 0.8); }),
    `<linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ea"/><stop offset=".55" stop-color="#e4f5ee"/></linearGradient><linearGradient id="lawn" x2="0" y2="1"><stop offset="0" stop-color="#a9d98c"/><stop offset=".5" stop-color="#86c377"/><stop offset="1" stop-color="#6fb06a"/></linearGradient>`);
  save(f('cloud'), 300, 140, `<g transform="translate(0 8)"><g fill="#fff" opacity=".94"><circle cx="80" cy="80" r="40"/><circle cx="140" cy="54" r="50"/><circle cx="206" cy="72" r="44"/><rect x="42" y="74" width="212" height="46" rx="23"/></g><path d="M60 112H236" ${st(6, '#d5eaf2')} opacity=".8"/></g>`);

  // ---- the house, open at the front like a doll's house
  const tiles = many(8, (row) => { const y = 78 + row * 38, half = ((y - 40) / 340) * 480; return many(Math.floor((half * 2) / 56), (i) => { const x = 500 - half + 18 + i * 56 + (row % 2) * 14; return `<path d="M${x.toFixed(0)} ${y}v18q22 22 44 0v-18" fill="none" ${st(4, '#b85a50')} opacity=".6"/>`; }); });
  save(f('house'), 1000, 860,
    wash('M20 836H980L960 858H40Z', '#3f6b45', 0.35) + r(700, 40, 90, 150, 8, '#d98a72') + r(688, 26, 114, 30, 8, '#e9a48c') + line('M704 90H786M704 130H786M745 60V90M724 90V130M766 90V130', 3, '#b56a55') +
    r(60, 370, 880, 470, 8, '#ffe9c4') + many(12, (i) => wash(`M64 ${402 + i * 36}H936V${405 + i * 36}H64Z`, '#e6bd88', 0.7)) +
    p('M500 26L990 372Q994 396 966 396H34Q6 396 10 372Z', '#e88878') + tiles + line('M500 34L24 372', 8, '#ffc0b0') + p('M4 366H996V398H4Z', CREAM) +
    // attic window, where Isaac and Annabelle look out
    r(328, 186, 344, 180, 26, CREAM) + r(348, 206, 304, 142, 14, '#ffe3a0', 4) + wash('M352 210H648V236H352Z', '#d99a4e', 0.3) +
    r(30, 822, 940, 34, 8, '#d9b48c') + grain(40, 826, 900, 26));
  save(f('house_sill'), 380, 60, r(10, 14, 360, 28, 8, CREAM) + many(9, (i) => e(36 + i * 38, 14 - (i % 2) * 4, 9, 9, [CORAL, '#ffffff', LILAC][i % 3], 3)) + r(24, 18, 332, 22, 8, '#d98a72', 4));

  // ---- the rooms you can visit. Each is 400 by 400.
  const frame = `<path d="M10 40Q10 10 40 10H360Q390 10 390 40V390H10ZM30 48V372H370V48Q370 30 352 30H48Q30 30 30 48Z" fill="${CREAM}" fill-rule="evenodd" ${st(5)}/>`;
  save(f('room_living_room'), 400, 400, `<clipPath id="in"><path d="M26 30H374V376H26Z"/></clipPath><g clip-path="url(#in)">` +
    embed('living_room/wall_tile', 10, -112, 0.4) + embed('living_room/rug', 60, 296, 0.22) + embed('living_room/window', 46, 60, 0.21) + embed('living_room/curtain', 34, 52, 0.18) + embed('living_room/curtain', 200, 52, 0.18, 0, true) +
    embed('living_room/lamp_glow', 220, 40, 0.24) + embed('living_room/picture', 228, 56, 0.26) + embed('living_room/lamp_stand', 306, 130, 0.36) + embed('living_room/lamp_shade', 291, 104, 0.36) + embed('living_room/sofa', 58, 196, 0.29) + embed('living_room/cushion_mustard', 92, 222, 0.27) + embed('living_room/cushion_pink', 218, 222, 0.27) + embed('living_room/yarn_ball', 306, 326, 0.3) + embed('living_room/bed_back', 82, 318, 0.26) + embed('living_room/bed_front', 82, 344, 0.26) + `</g>` + frame);
  const shutter = (x) => r(x, 32, 168, 340, 6, TEAL) + many(9, (i) => line(`M${x + 18} ${64 + i * 34}H${x + 150}`, 4, TEALD, 0.55)) + r(x + 44, 150, 80, 80, 14, '#93cbc2', 4) + `<path d="M${x + 84} 214q-34 -22 -20 -40q12 -10 20 6q8 -16 20 -6q14 18 -20 40Z" fill="#fff4dd" ${st(4)}/>`;
  save(f('room_kitchen'), 400, 400, r(24, 26, 352, 350, 8, '#7a4d33', 0) + shutter(31) + shutter(201) + e(186, 206, 8, 8, MUSTARD, 4) + e(214, 206, 8, 8, MUSTARD, 4) + frame);
  // the garden, through its gate
  const bush = (x, y, s, c) => at(x, y, p('M-70 30Q-92 -6 -56 -24Q-52 -62 -10 -56Q30 -74 46 -34Q86 -26 70 30Z', c, 5, G) + [[-40, -8], [-6, -32], [30, -8], [2, 8]].map(([a, b], i) => e(a, b, 9, 9, [CORAL, '#ffffff', PINK, MUSTARD][i], 3)).join(''), 0, s);
  save(f('room_garden'), 520, 460, bush(80, 414, 1.05, '#8cc58a') + bush(444, 414, 1.05, '#7ab883') +
    line('M126 440V210Q126 60 260 60Q394 60 394 210V440', 30) + line('M126 440V210Q126 60 260 60Q394 60 394 210V440', 20, WOODL) +
    many(15, (i) => { const a = Math.PI * (1 - i / 14), x = 260 + Math.cos(a) * 136, y = 200 - Math.sin(a) * 142; return e(x.toFixed(0), (y + (i % 2) * 8).toFixed(0), 20, 17, i % 2 ? '#7ab883' : '#93cf9f', 4, G) + (i % 2 ? '' : e(x.toFixed(0), y.toFixed(0), 10, 10, [CORAL, PINK, '#ffffff', LILAC][(i / 2) % 4], 3)); }) +
    many(6, (i) => { const x = 146 + i * 39, q = 270 - Math.sin(((i + 0.5) / 6) * Math.PI) * 40; return p(`M${x} 440V${q.toFixed(0)}l16 -18l16 18V440Z`, CREAM, 4.5); }) + line('M146 306H376M146 404H376', 16) + line('M146 306H376M146 404H376', 8, WOODL) + e(262, 356, 11, 11, MUSTARD, 4) +
    // a snail asleep on the gatepost
    at(394, 214, p('M-34 10Q-40 -4 -30 -8Q-20 4 26 0Q36 8 26 12Z', '#f3dcae', 4) + e(6, -10, 20, 18, LILAC, 4) + line('M6 -10q8 -6 8 2q-4 10 -14 4q-6 -14 8 -16', 3, '#7d6296') + line('M-33 -6L-40 -20M-28 -7L-28 -22', 3.5)));

  // ---- toy basket
  const weave = (y0, n) => many(n, (row) => many(15, (i) => { const x = 58 + i * 36 + (row % 2) * 18; return `<path d="M${x} ${y0 + row * 28}q18 -15 36 0q-18 15 -36 0Z" fill="${(i + row) % 2 ? '#f2c78f' : '#dca469'}" ${st(3, WOODD)}/>`; }));
  save(f('basket_back'), 640, 120, e(320, 60, 296, 46, '#7a4d33') + e(320, 66, 276, 36, '#5f3a28', 0));
  save(f('basket_front'), 640, 230, `<clipPath id="k"><path d="M26 34Q320 104 614 34L574 194Q320 232 66 194Z"/></clipPath>` + p('M26 34Q320 104 614 34L574 194Q320 232 66 194Z', WOODL) + `<g clip-path="url(#k)">${weave(66, 6)}</g>` + p('M26 34Q320 104 614 34L574 194Q320 232 66 194Z', 'none') + line('M24 32Q320 104 616 32', 26) + line('M24 32Q320 104 616 32', 16, WOOD) +
    `<path d="M40 40Q320 108 600 40" fill="none" ${st(4, '#f7d3a2')} stroke-dasharray="16 18"/>` + at(320, 142, p('M0 6Q-54 -34 -62 -2Q-54 34 0 6Q54 34 62 -2Q54 -34 0 6Z', CORAL, 5) + e(0, 4, 13, 13, '#f7ab99', 4)));
  save(f('basket_shadow'), 700, 70, '<ellipse cx="350" cy="35" rx="340" ry="30" fill="#2f5a35" opacity=".3"/>');

  // ---- the title. The letters are drawn as shapes, so the game needs no font.
  const file = readFileSync(new URL('../../node_modules/@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff', import.meta.url));
  const font = opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
  const hues = [CORAL, MUSTARD, TEAL, '#e58aa6', BLUE, '#b79ad6'];
  const word = (text, cx, y, size, bend, first) => {
    const gap = size * 0.035, widths = [...text].map((c) => font.getAdvanceWidth(c, size) + gap), total = widths.reduce((a, b) => a + b, 0);
    let x = -total / 2, under = '', over = '', n = first;
    [...text].forEach((c, i) => {
      const mid = x + widths[i] / 2, turn = (mid / total) * bend * 2, drop = ((mid / total) * 2) ** 2 * bend * size * 0.012;
      const path = font.getPath(c, -widths[i] / 2 + gap / 2, 0, size), d = path.toPathData(1), b = path.getBoundingBox(), hue = hues[n % 6];
      if (c !== "'") n++;
      if (c === ' ') { x += widths[i]; return; }
      const put = (body) => at((cx + mid).toFixed(1), (y + drop).toFixed(1), body, turn.toFixed(2));
      under += put(`<path d="${d}" fill="${CREAM}" stroke="#7a4632" stroke-width="${size * 0.24}" stroke-linejoin="round"/>`);
      over += put(`<path d="${d}" fill="#7a4632" ${st(size * 0.075, '#7a4632')}/>` + p(d, hue, 0) + `<path d="M${(b.x1 + size * 0.1).toFixed(1)} ${(b.y1 + size * 0.14).toFixed(1)}q${size * 0.06} ${-size * 0.05} ${size * 0.13} ${-size * 0.04}" fill="none" ${st(size * 0.035, '#fffbe8')} opacity=".85"/>`);
      x += widths[i];
    });
    return [under, under.replaceAll('#7a4632', CREAM).replaceAll(`stroke-width="${size * 0.24}"`, `stroke-width="${size * 0.18}"`), over];
  };
  const words = [word("Matilda's", 410, 158, 164, 8, 0), word('Big Adventure', 410, 288, 104, 6, 2)];
  save(f('title'), 820, 350, [0, 1, 2].map((k) => words.map((w) => w[k]).join('')).join(''));
}
