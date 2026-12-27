import Phaser from 'phaser';
import { sound } from './audio/sound';
import { save } from './core/save';
import { random } from './core/script';
import { HomeScene } from './game/HomeScene';
import { HudScene } from './game/HudScene';
import { RoomScene } from './game/RoomScene';
import { rooms } from './rooms';

const stage = document.querySelector<HTMLElement>('#stage')!;
const ratio = () => Math.min(2, window.devicePixelRatio || 1);
const size = () => ({ w: Math.max(1, Math.round(stage.clientWidth * ratio())), h: Math.max(1, Math.round(stage.clientHeight * ratio())) });

// For testing: ?seed=3 fixes where toys are hidden, ?room=living_room goes straight there.
const query = new URLSearchParams(location.search), seed = Number(query.get('seed')), first = query.get('room');
const start = size();
const home = new HomeScene(), hud = new HudScene(rooms.some((r) => r.id === first) ? first! : 'home');
const scenes = rooms.map((r) => new RoomScene(r, random(seed || Date.now())));
home.visit = (room) => hud.go(room);
for (const s of scenes) s.leave = () => hud.go('home');
hud.onOpen = () => stage.classList.add('ready');
hud.onArrive = (place) => { stage.dataset.place = place; };

const game = new Phaser.Game({
  // The first scene in the list starts by itself, and starts the others when they are wanted.
  type: Phaser.WEBGL, parent: stage, width: start.w, height: start.h, backgroundColor: '#e9b27b', banner: false, audio: { noAudio: true },
  scale: { mode: Phaser.Scale.NONE, zoom: 1 / ratio() }, render: { antialias: true }, scene: [hud, home, ...scenes],
});
new ResizeObserver(() => {
  if (!game.isBooted) return;
  const { w, h } = size();
  game.scale.setZoom(1 / ratio());
  game.scale.resize(w, h);
}).observe(stage);

// Sound may only start once the screen has been touched. Until then this does no harm.
sound.unlock();
for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) document.addEventListener(type, () => sound.unlock(), { capture: true, passive: true });

// Put down or switched away from: everything stops, silently, until she comes back.
const rest = () => {
  const away = document.hidden;
  sound.setHidden(away);
  if (!game.isBooted) return;
  if (away) game.loop.sleep(); else game.loop.wake();
};
document.addEventListener('visibilitychange', rest);

if (import.meta.env.DEV) Object.assign(window, { game, home, hud, save, sound, room: scenes[0], rooms: scenes });
