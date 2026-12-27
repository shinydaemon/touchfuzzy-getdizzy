// Backdrop and prop for the character test page.
import { save } from './lib.mjs';

export function extras() {
  const W = 3200, H = 1200, F = 860;
  let wall = `<rect width="${W}" height="${F}" fill="#fdeacb"/>`;
  for (let x = 0; x < W; x += 160) wall += `<rect x="${x}" width="80" height="${F}" fill="#fbe2bb" opacity=".6"/>`;
  // light falling from the window
  wall += `<path d="M1330 120H1870L2260 ${F}H1500Z" fill="#fff8e4" opacity=".6"/>`;
  wall += `<rect y="${F - 190}" width="${W}" height="190" fill="#f6cfa6"/><rect y="${F - 206}" width="${W}" height="22" rx="6" fill="#fff4dd" stroke="#d99e70" stroke-width="4"/>`;
  for (let x = 40; x < W; x += 230) wall += `<rect x="${x}" y="${F - 156}" width="180" height="104" rx="12" fill="#f9d9b5" stroke="#e0a878" stroke-width="4"/>`;
  wall += `<rect y="${F - 26}" width="${W}" height="30" fill="#fff4dd" stroke="#d99e70" stroke-width="4"/>`;
  let floor = `<rect y="${F}" width="${W}" height="${H - F}" fill="#e9b27b"/>`;
  [0, 54, 128, 226].forEach((y, r) => {
    floor += `<path d="M0 ${F + y}H${W}" stroke="#cf9159" stroke-width="4"/>`;
    for (let x = (r * 170) % 400; x < W; x += 420) floor += `<path d="M${x} ${F + y}v${[54, 74, 98, 114][r]}" stroke="#cf9159" stroke-width="4"/>`;
  });
  const win = `<g stroke="#8a5a44" stroke-width="5" stroke-linejoin="round"><rect x="1340" y="70" width="520" height="470" rx="18" fill="#fff4dd"/><rect x="1372" y="102" width="456" height="406" rx="8" fill="#bfe5ee"/></g>
    <clipPath id="w"><rect x="1375" y="105" width="450" height="400" rx="6"/></clipPath><g clip-path="url(#w)"><circle cx="1740" cy="190" r="44" fill="#fff0b0"/><path d="M1360 420Q1480 320 1600 410T1860 380V520H1360Z" fill="#b7dba0"/><path d="M1360 470Q1520 400 1660 460T1860 450V520H1360Z" fill="#94c784"/><g fill="#fff"><circle cx="1450" cy="210" r="26"/><circle cx="1484" cy="196" r="34"/><circle cx="1522" cy="212" r="26"/><rect x="1440" y="210" width="90" height="28" rx="14"/></g></g>
    <path d="M1600 102V508M1372 300H1828" stroke="#8a5a44" stroke-width="22"/><path d="M1600 102V508M1372 300H1828" stroke="#fff4dd" stroke-width="13"/>
    <rect x="1312" y="530" width="576" height="30" rx="10" fill="#fff4dd" stroke="#8a5a44" stroke-width="5"/>`;
  const curtain = `<path d="M0 0H150Q140 180 70 330Q50 400 60 520H0Z" fill="#ef8f7c" stroke="#8a5a44" stroke-width="5"/><path d="M40 6Q44 200 26 512M84 6Q84 170 40 340M120 6Q112 140 74 270" fill="none" stroke="#d26f60" stroke-width="5" stroke-linecap="round"/>`;
  const rug = `<ellipse cx="1600" cy="1020" rx="800" ry="116" fill="#cf9159" opacity=".45"/><ellipse cx="1600" cy="1010" rx="800" ry="116" fill="#7fbdb5" stroke="#4d857f" stroke-width="5"/><ellipse cx="1600" cy="1010" rx="716" ry="96" fill="none" stroke="#fff4dd" stroke-width="10" stroke-dasharray="2 26" stroke-linecap="round"/><ellipse cx="1600" cy="1010" rx="620" ry="76" fill="#a3d3c8" stroke="#4d857f" stroke-width="4"/>`;
  save('scenery/test_room', W, H, wall + floor + win +
    `<g transform="translate(1270 52)">${curtain}</g><g transform="translate(1930 52) scale(-1 1)">${curtain}</g><path d="M1240 52H1960" stroke="#8a5a44" stroke-width="20" stroke-linecap="round"/><path d="M1240 52H1960" stroke="#c98a5c" stroke-width="11" stroke-linecap="round"/>` + rug);

  save('toys/pompom', 90, 90, `<circle cx="45" cy="45" r="30" fill="#f2715f" stroke="#8a3a3a" stroke-width="4"/><path d="M24 36Q45 20 66 36M18 50Q45 34 72 50M26 64Q45 52 64 64M40 16Q30 45 42 74" fill="none" stroke="#ffd0c0" stroke-width="4" stroke-linecap="round"/>`);
}
