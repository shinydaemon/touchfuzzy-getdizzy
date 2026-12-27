import Phaser from 'phaser';
import { CharacterScene, type View } from './CharacterScene';
import type { MatildaAnimationName } from '../characters/matildaPoses';
import type { AnnabelleAnimationName } from '../characters/annabellePoses';
import type { IsaacAnimationName } from '../characters/isaacPoses';

const stage = document.querySelector<HTMLElement>('#stage')!;
const scene = new CharacterScene();
const ratio = () => Math.min(2, window.devicePixelRatio || 1);
const size = () => ({ w: Math.max(1, Math.round(stage.clientWidth * ratio())), h: Math.max(1, Math.round(stage.clientHeight * ratio())) });

const start = size();
const game = new Phaser.Game({
  type: Phaser.WEBGL, parent: stage, width: start.w, height: start.h, backgroundColor: '#fdeacb', banner: false, audio: { noAudio: true },
  scale: { mode: Phaser.Scale.NONE, zoom: 1 / ratio() }, render: { antialias: true }, scene,
});
const fit = new ResizeObserver(() => {
  if (!game.isBooted) return;
  const { w, h } = size();
  game.scale.setZoom(1 / ratio());
  game.scale.resize(w, h);
});
fit.observe(stage);

const group = (id: string, pick: (value: string) => void) => {
  const box = document.querySelector<HTMLElement>(`#${id}`)!;
  const mark = (value: string) => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.value === value)));
  box.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button');
    if (b && scene.ready) { mark(b.value); pick(b.value); }
  });
};
group('matilda', (v) => scene.playMatilda(v as MatildaAnimationName));
group('annabelle', (v) => scene.playAnnabelle(v as AnnabelleAnimationName));
group('isaac', (v) => scene.playIsaac(v as IsaacAnimationName));
group('view', (v) => scene.show(v as View));
scene.onReady = () => stage.classList.add('ready');
if (import.meta.env.DEV) Object.assign(window, { scene });
