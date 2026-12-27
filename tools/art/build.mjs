// npm run art            rewrites every SVG drawn by these scripts
// npm run art matilda    rewrites one set only (so hand-replaced art elsewhere is left alone)
import { matilda } from './matilda.mjs';
import { isaac } from './isaac.mjs';
import { living_room } from './living_room.mjs';
import { annabelle } from './annabelle.mjs';
import { hoover, ui } from './stage3.mjs';
import { extras } from './extras.mjs';
import { home } from './home.mjs';
const sets = { matilda, isaac, annabelle, extras, hoover, ui, living_room, home };
const want = process.argv.slice(2);
for (const name of want.length ? want : Object.keys(sets)) {
  if (!sets[name]) throw new Error(`Unknown art set "${name}". Choose from: ${Object.keys(sets).join(', ')}`);
  sets[name]();
  console.log('drew', name);
}
