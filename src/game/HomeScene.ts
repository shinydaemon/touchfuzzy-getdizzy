import Phaser from 'phaser';
import { artInfo, artKeys, loadArt, PAD, sharpness } from '../art/artLoader';
import { sound } from '../audio/sound';
import { Matilda } from '../characters/Matilda';
import { save } from '../core/save';
import { ScriptRunner, clamp, over, wobble, type Script, type ScriptHandle } from '../core/script';
import type { Intent } from '../input/intents';
import { TapInput, type TapTarget } from '../input/TapInput';
import { Mover } from '../player/Mover';
import { onto, type Surface } from '../player/surfaces';
import { doorways, roomIds } from '../rooms';
import { BasketToy } from './BasketToy';
import { Effects } from './Effects';
import type { Place } from './HudScene';
import { toyPlays } from './toyPlay';

const WIDTH = 1920, HEIGHT = 1200;
const LAWN: Surface = { id: 'lawn', x1: 150, x2: 1110, y: 1112 };
const BASKET = { x: 1500, y: 1172, perRow: 5 };
const SIT_AFTER = 5, SLEEP_AFTER = 40;

/** Something that gives a wobble when it is tapped. */
interface Springy { image: Phaser.GameObjects.Image; x: number; y: number; unit: number; runner: ScriptRunner }

/** Matilda's house, the rooms to visit, and the basket of toys she has found. */
export class HomeScene extends Phaser.Scene implements Place {
  ready = false;
  readonly tune = 'home' as const;
  /** Open a room. */
  visit: (room: string) => void = () => {};
  manual = false;
  matilda!: Matilda;
  mover!: Mover;
  fx!: Effects;
  readonly toys: BasketToy[] = [];
  private readonly things = new Map<string, Springy>();
  private basketFront: Springy[] = [];
  private readonly orders = new ScriptRunner();
  private order: ScriptHandle | null = null;
  private pending: (() => Script) | null = null;
  private clouds: { img: Phaser.GameObjects.Image; speed: number }[] = [];
  private badge!: Phaser.GameObjects.Image;
  private idle = 0;
  private quiet = 0;
  private clock = 0;

  constructor() { super('home'); }

  async create() {
    const { textures } = this, sharp = sharpness(this.scale.height);
    await Promise.all([
      loadArt(textures, artKeys('matilda'), 1.5 * sharp, 6), loadArt(textures, artKeys('toys'), 2, 5), loadArt(textures, artKeys('fx'), 1.5),
      loadArt(textures, artKeys('ui'), 1.5), loadArt(textures, ['home/backdrop'], 1), loadArt(textures, artKeys('home'), 1.25 * sharp),
    ]);
    const put = (art: string, x: number, y: number, depth: number, scale = 1) => { const { width, height, res } = artInfo(art); return this.add.image(x, y, art).setOrigin(PAD / (width + PAD * 2), PAD / (height + PAD * 2)).setDepth(depth).setScale(scale / res); };
    // Sky above and grass below, for screens of other shapes.
    this.add.rectangle(960, -398, 6000, 2000, 0x8fd0ea).setOrigin(0.5, 1);
    this.add.rectangle(960, 2198, 6000, 2000, 0x6fb06a).setOrigin(0.5, 0);
    put('home/backdrop', -440, -400, 0);
    this.clouds = [[120, 60, 0.9, 9], [900, 10, 0.7, 6], [1650, 130, 1.1, 12], [-300, 210, 0.8, 7]].map(([x, y, s, speed]) => ({ img: put('home/cloud', x, y, 1, s), speed }));
    put('home/house', 780, 20, 5);
    put('home/title', 14, 26, 4);
    const springy = (art: string, x: number, y: number, depth: number, scale = 1): Springy => {
      const unit = scale / artInfo(art).res;
      return { image: this.add.image(x, y, art).setDepth(depth).setScale(unit), x, y, unit, runner: new ScriptRunner() };
    };
    this.things.set('isaac', springy('ui/bust_isaac', 1206, 302, 6, 0.48));
    this.things.set('annabelle', springy('ui/bust_annabelle', 1354, 312, 6, 0.48));
    put('home/house_sill', 1090, 352, 7);
    for (const d of doorways) this.things.set('room:' + d.room, springy(d.art, d.at[0], d.at[1], 6));
    put('home/basket_shadow', BASKET.x - 350, BASKET.y - 34, 29);
    this.basketFront = [springy('home/basket_back', BASKET.x, BASKET.y - 188, 30), springy('home/basket_front', BASKET.x, BASKET.y - 108, 40)];
    this.badge = this.add.image(0, 0, 'ui/paw').setDepth(8);
    this.fx = new Effects(this);
    this.matilda = new Matilda(this);
    this.matilda.root.setDepth(50);
    this.mover = new Mover(this.matilda, () => [LAWN], LAWN, 640);
    this.matilda.play('idle');
    for (const name of save.basket) this.addToy(name);
    new TapInput(this, () => this.targets(), (intent, x, y) => this.request(intent, x, y));
    this.step(0);
    this.ready = true;
    // Draw the rooms quietly in the background, so that going in is quick.
    for (const room of roomIds) for (const key of artKeys(room)) await loadArt(textures, [key], 1.5);
  }

  private addToy(name: string) {
    if (!toyPlays[name]) return null;
    const i = this.toys.length, row = Math.floor(i / BASKET.perRow), col = i % BASKET.perRow;
    const toy = new BasketToy(this, name, {
      x: BASKET.x + (col - (BASKET.perRow - 1) / 2) * 106 + (row % 2) * 40, y: BASKET.y - 192 - row * 84 + Math.abs(col - 2) * -12, turn: ((i * 47) % 40) - 20, depth: 0.5 - row * 0.1 + col * 0.01,
    });
    this.toys.push(toy);
    return toy;
  }

  /** Back from a room. Anything new drops into the basket. */
  arrive() {
    let n = 0;
    for (const name of save.basket) if (!this.toys.some((t) => t.name === name)) this.addToy(name)?.dropIn(0.7 + n++ * 0.35);
    if (n) this.pending = () => this.admire(n);
    this.quiet = 0;
  }

  private targets(): TapTarget[] {
    const box = (id: string, w: number, h: number): TapTarget => { const t = this.things.get(id)!; return { id, left: t.x - w / 2, top: t.y - h / 2, width: w, height: h }; };
    return [
      ...this.toys.map((t) => t.tapArea), ...doorways.map((d) => box('room:' + d.room, d.size[0], d.size[1])), box('isaac', 150, 160), box('annabelle', 150, 160),
      { id: 'basket', left: BASKET.x - 320, top: BASKET.y - 200, width: 640, height: 220 },
      { id: 'matilda', left: this.mover.x - 130, top: this.mover.y - 250, width: 260, height: 260, last: true },
    ];
  }

  // ---- taps ----------------------------------------------------------------------------

  request(intent: Intent, x: number, y: number) {
    if (!this.ready) return;
    this.fx.touch(x, y);
    sound.play('tap', { x });
    this.quiet = 0;
    if (intent.kind === 'goTo') {
      const goal = onto(LAWN, intent.x);
      this.fx.paw(goal, LAWN.y);
      this.pending = () => this.mover.travel(goal, LAWN);
      return;
    }
    const [kind, name] = intent.object.split(':');
    if (kind === 'toy') this.playWith(this.toys.find((t) => t.name === name)!);
    else if (kind === 'room') this.knock(name);
    else if (kind === 'basket') this.rummage();
    else if (kind === 'matilda') this.pending = () => this.stroke();
    else {
      sound.play(`${kind}_${kind === 'isaac' || this.clock % 2 < 1 ? 'hello' : 'giggle'}`, { x });
      this.bounce(this.things.get(kind)!, 1);
      this.fx.burst('heart', x, y - 40, 3, 200);
    }
  }

  private bounce(t: Springy, strength: number) {
    t.runner.clear();
    t.runner.run(over(0.55, (k) => { const w = wobble(k, 2.5) * strength; t.image.setPosition(t.x, t.y - Math.abs(w) * 12).setScale(t.unit * (1 + w * 0.05), t.unit * (1 - w * 0.05)).setAngle(w * 3); }));
  }

  private knock(room: string) {
    const d = doorways.find((q) => q.room === room)!, t = this.things.get('room:' + room)!;
    if (d.open) { this.bounce(t, 0.6); sound.play('button', { x: t.x }); this.visit(room); return; }
    // Not yet. Somebody in there is fast asleep.
    this.bounce(t, 1);
    sound.play('knock', { x: t.x });
    this.fx.float('zed', t.x + 40, t.y - 40);
  }

  private rummage() {
    this.basketFront.forEach((b) => this.bounce(b, 0.7));
    sound.play('basket', { x: BASKET.x });
    this.toys.forEach((t) => t.jiggle());
    const home = this.toys.filter((t) => !t.out);
    if (home.length && home.length === this.toys.length) this.playWith(home[Math.floor(Math.random() * home.length)]);
    else if (!this.toys.length) this.pending = () => this.wonder();
  }

  private playWith(toy: BasketToy) {
    for (const t of this.toys) if (t !== toy) t.goHome();
    if (!toy.out) toy.hopOut(clamp(this.mover.x + (this.mover.x < 780 ? 270 : -270), 250, 1010));
    else if (!toy.busy) toy.act(toy.x > 630 ? 330 : 930);
    this.pending = () => this.play(toy);
  }

  // ---- Matilda ----------------------------------------------------------------------------

  private *play(toy: BasketToy): Script {
    this.matilda.play('stare');
    this.mover.face(toy.x);
    yield () => !toy.busy || !toy.out;
    if (!toy.out) return;
    try {
      yield* toyPlays[toy.name].cat({ toy, m: this.matilda, mover: this.mover, fx: this.fx });
      toy.goHome();
    } finally { this.matilda.watch = null; }
  }

  private *stroke(): Script {
    const { matilda: m, mover } = this;
    m.play('sit');
    mover.say('meow');
    yield 0.5;
    m.play('cheer');
    this.fx.burst('heart', m.headTop.x, m.headTop.y, 5, 220);
    mover.say('heart', { volume: 0.6 });
    yield 1.2;
  }

  /** Look at all these! */
  private *admire(count: number): Script {
    const { matilda: m, mover } = this;
    yield* mover.walkTo(LAWN.x2 - 20);
    mover.face(BASKET.x);
    m.play('stare');
    m.watch = { x: BASKET.x, y: BASKET.y - 300 };
    yield 0.6 + count * 0.35;
    m.watch = null;
    mover.say('meow');
    m.play('cheer');
    yield 1.3;
  }

  /** An empty basket. Perhaps there are toys in the house? */
  private *wonder(): Script {
    const { matilda: m, mover } = this, door = this.things.get('room:' + roomIds[0])!;
    yield* mover.walkTo(LAWN.x2 - 20);
    mover.face(BASKET.x);
    m.play('bat');
    yield 0.8;
    mover.say('meow_ask');
    m.play('sit');
    mover.face(door.x);
    m.watch = { x: door.x, y: door.y };
    try {
      for (let i = 0; i < 2; i++) { this.bounce(door, 0.6); this.fx.burst('star', door.x, door.y - 120, 6, 300); yield 0.9; }
    } finally { m.watch = null; }
  }

  // ---- every frame ----------------------------------------------------------------------------

  update(_: number, ms: number) { if (this.ready && !this.manual) this.step(Math.min(ms, 50) / 1000); }

  step(dt: number) {
    this.clock += dt;
    this.quiet += dt;
    const { matilda: m } = this;
    if (this.pending && !this.mover.airborne) {
      const make = this.pending;
      this.pending = null;
      this.orders.cancel(this.order);
      m.watch = null;
      this.idle = 0;
      this.order = this.orders.run(make(), () => { this.order = null; });
    }
    this.orders.update(dt);
    if (this.order || this.pending) this.idle = 0; else this.idle += dt;
    const pose = this.idle > SLEEP_AFTER ? 'sleep' : this.idle > SIT_AFTER ? 'sit' : 'idle';
    if (this.idle > 0.2 && m.playing !== pose) m.play(pose);
    m.update(dt);
    for (const t of [...this.things.values(), ...this.basketFront]) t.runner.update(dt);
    for (const t of this.toys) t.update(dt);
    this.fx.update(dt);
    for (const c of this.clouds) { c.img.x += c.speed * dt; if (c.img.x > 2360) c.img.x = -760; }
    // A paw over the open door says "in here", bobbing more keenly when nothing has been tapped for a while.
    const door = this.things.get('room:' + roomIds[0])!, keen = this.quiet > 6 ? 1 : 0.4;
    this.badge.setPosition(door.x + 150, door.y + 142 - Math.abs(Math.sin(this.clock * 3)) * 26 * keen).setScale((0.72 + Math.sin(this.clock * 6) * 0.04 * keen) / artInfo('ui/paw').res).setAngle(-12);
    const { width, height } = this.scale, zoom = Math.min(height / HEIGHT, width / WIDTH);
    this.cameras.main.setZoom(zoom).centerOn(WIDTH / 2, HEIGHT / 2);
    sound.listen(WIDTH / 2, WIDTH / 2);
    if (this.scene.isActive()) sound.hold('purr', m.playing === 'sleep' ? 0.9 : 0);
  }
}
