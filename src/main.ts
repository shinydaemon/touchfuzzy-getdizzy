import Phaser from 'phaser';
import { random } from './core/script';
import { HudScene } from './game/HudScene';
import { RoomScene } from './game/RoomScene';
import { livingRoom } from './rooms/livingRoom';

const stage = document.querySelector<HTMLElement>('#stage')!;
const ratio = () => Math.min(2, window.devicePixelRatio || 1);
const size = () => ({ w: Math.max(1, Math.round(stage.clientWidth * ratio())), h: Math.max(1, Math.round(stage.clientHeight * ratio())) });

const seed = Number(new URLSearchParams(location.search).get('seed'));
const room = new RoomScene(livingRoom, random(seed || Date.now()));
const start = size();
const game = new Phaser.Game({
  type: Phaser.WEBGL, parent: stage, width: start.w, height: start.h, backgroundColor: '#e9b27b', banner: false, audio: { noAudio: true },
  scale: { mode: Phaser.Scale.NONE, zoom: 1 / ratio() }, render: { antialias: true }, scene: [room, new HudScene()],
});
new ResizeObserver(() => {
  if (!game.isBooted) return;
  const { w, h } = size();
  game.scale.setZoom(1 / ratio());
  game.scale.resize(w, h);
}).observe(stage);
room.onReady = () => stage.classList.add('ready');
if (import.meta.env.DEV) Object.assign(window, { room });
