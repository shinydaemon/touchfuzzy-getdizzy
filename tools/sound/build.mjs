// npm run sound               remakes every sound (needs ffmpeg)
// npm run sound music         only the music
// npm run sound meow purr     only those effects, so hand-replaced files elsewhere are left alone
import { effects, makeEffects } from './effects.mjs';
import { music } from './music.mjs';
const want = process.argv.slice(2);
const bad = want.filter((n) => n !== 'music' && n !== 'effects' && !effects[n]);
if (bad.length) throw new Error(`Unknown: ${bad.join(', ')}. Choose from: music, effects, ${Object.keys(effects).join(', ')}`);
if (!want.length || want.includes('music')) music();
const some = want.filter((n) => effects[n]);
if (!want.length || want.includes('effects')) makeEffects(); else if (some.length) makeEffects(some);
