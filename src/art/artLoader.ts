import type Phaser from 'phaser';

/**
 * Loads SVG art into Phaser textures.
 * Every file under src/assets/art is found automatically. Its key is its path without ".svg",
 * for example "matilda/head". To replace a piece of art, overwrite the file and keep the same viewBox.
 */
const files = import.meta.glob('../assets/art/**/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const sources = new Map<string, string>();
for (const [path, svg] of Object.entries(files)) sources.set(path.replace('../assets/art/', '').replace('.svg', ''), svg);

/** Clear space added around each texture, so outlines are never cut off. In art units. */
export const PAD = 14;
export const HALO_COLOUR = '#fff6e2';

export interface ArtInfo { width: number; height: number; res: number }
const loaded = new Map<string, ArtInfo>();
const loading = new Map<string, Promise<void>>();

/** How much sharper than normal to draw art, for screens with more pixels than the 1200 units of a room. */
export const sharpness = (height: number) => Math.min(1.6, Math.max(1, Math.max(height, window.screen.height * (window.devicePixelRatio || 1)) / 1200));

export const haloKey = (key: string) => `${key}#halo`;

export function artInfo(key: string): ArtInfo {
  const info = loaded.get(key);
  if (!info) throw new Error(`Art "${key}" has not been loaded`);
  return info;
}

export const artKeys = (folder: string) => [...sources.keys()].filter((k) => k.startsWith(folder + '/'));

function toImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read SVG'));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

/** res: texture pixels per art unit. halo: width of the soft pale outline, 0 for none. */
export async function loadArt(textures: Phaser.Textures.TextureManager, keys: string[], res: number, halo = 0): Promise<void> {
  await Promise.all(keys.map((key) => {
    // Something else may already have asked for it.
    if (!loading.has(key)) loading.set(key, draw(textures, key, res, halo));
    return loading.get(key);
  }));
}

async function draw(textures: Phaser.Textures.TextureManager, key: string, res: number, halo: number): Promise<void> {
  const svg = sources.get(key);
  if (!svg) throw new Error(`No art file for "${key}"`);
  const box = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
  if (!box) throw new Error(`"${key}" needs a viewBox starting at 0 0`);
  const width = Number(box[1]), height = Number(box[2]);
  // Ask the browser for the SVG at its final pixel size, so it stays sharp.
  const sized = svg.replace(/width="[\d.]+" height="[\d.]+"/, `width="${Math.ceil(width * res)}" height="${Math.ceil(height * res)}"`);
  const img = await toImage(sized);
  const canvas = () => {
    const c = document.createElement('canvas');
    c.width = Math.ceil((width + PAD * 2) * res);
    c.height = Math.ceil((height + PAD * 2) * res);
    return [c, c.getContext('2d')!] as const;
  };
  const w = width * res, h = height * res, p = PAD * res;
  const [fill, fctx] = canvas();
  fctx.drawImage(img, p, p, w, h);
  textures.addCanvas(key, fill);
  if (halo > 0) {
    const [out, ctx] = canvas();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      ctx.drawImage(img, p + Math.cos(a) * halo * res, p + Math.sin(a) * halo * res, w, h);
    }
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = HALO_COLOUR;
    ctx.fillRect(0, 0, out.width, out.height);
    textures.addCanvas(haloKey(key), out);
  }
  loaded.set(key, { width, height, res });
}
