import Phaser from 'phaser';
import { artInfo, artKeys, loadArt, PAD, sharpness } from '../art/artLoader';
import { sound } from '../audio/sound';
import { Annabelle } from '../characters/Annabelle';
import { Isaac } from '../characters/Isaac';
import { Matilda } from '../characters/Matilda';
import { save } from '../core/save';
import { ScriptRunner, clamp, ease, lerp, over, random, wobble, type Script, type ScriptHandle } from '../core/script';
import type { Intent } from '../input/intents';
import { TapInput } from '../input/TapInput';
import { Mover } from '../player/Mover';
import { onto, surfaceNear, type Surface } from '../player/surfaces';
import { reactions } from '../reactions';
import type { ReactionContext } from '../reactions/context';
import { LAYER, RoomObject, pivotImage } from '../rooms/RoomObject';
import type { Args, RoomData, StandData } from '../rooms/types';
import { Effects } from './Effects';
import { Friends } from './Friends';
import type { HelperId } from './Helper';
import { Hoover } from './Hoover';
import type { HudScene } from './HudScene';
import { Puzzles, type Hidden } from './Puzzles';

const HEIGHT = 1200;
const SIT_AFTER = 5;
/** Seconds of play before the hoover first comes, and between visits. */
const HOOVER_FIRST = 75, HOOVER_GAP = 80;
const isHelper = (id: string): id is HelperId => id === 'isaac' || id === 'annabelle';

/** Runs any room from its data file. */
export class RoomScene extends Phaser.Scene {
  matilda!: Matilda;
  isaac!: Isaac;
  annabelle!: Annabelle;
  friends!: Friends;
  hoover!: Hoover;
  mover!: Mover;
  puzzles!: Puzzles;
  readonly objects = new Map<string, RoomObject>();
  ready = false;
  /** Called when she is asleep and the screen is tapped: time to go home. */
  leave: () => void = () => {};
  /** 'play', then 'ending' while she goes to bed, then 'asleep' until the next tap, which goes home. */
  phase: 'play' | 'ending' | 'asleep' = 'play';
  /** Tests set this and step time themselves. */
  manual = false;

  fx!: Effects;
  private hud!: HudScene;
  private surfaces: Surface[] = [];
  /** What Matilda is doing. Only ever one thing, and a new tap replaces it. */
  private readonly orders = new ScriptRunner();
  private order: ScriptHandle | null = null;
  private pending: (() => Script) | null = null;
  /** The object she is on her way to, until its reaction has happened. */
  private aim: string | null = null;
  /** She is in the middle of a reaction, so the hoover should wait its turn. */
  private reacting = false;
  private hooverIn = HOOVER_FIRST;
  /** Seconds until she can be startled again. */
  private brave = 0;
  /** Things that run regardless of taps: toys flying about, the ending. */
  private readonly stage = new ScriptRunner();
  private readonly peeks = new Map<Hidden, { img: Phaser.GameObjects.Image; turn: number }>();
  private endingArt: Phaser.GameObjects.GameObject[] = [];
  private night!: Phaser.GameObjects.Rectangle;
  private camX = 0;
  private clock = 0;
  private idle = 0;
  /** Toys that have reached the row at the top. */
  private readonly landed = new Set<number>();

  constructor(private readonly room: RoomData, private readonly rand: () => number = random(Date.now())) { super(room.id); }

  get tune() { return this.phase === 'play' ? this.room.tune : 'bedtime'; }

  async create() {
    const { textures, room } = this;
    const sharp = sharpness(this.scale.height);
    await Promise.all([
      loadArt(textures, artKeys('matilda'), 1.5 * sharp, 6),
      loadArt(textures, artKeys('isaac'), 1.4 * sharp, 5),
      loadArt(textures, artKeys('annabelle'), 1.4 * sharp, 5),
      loadArt(textures, artKeys('hoover'), 1.5, 5),
      loadArt(textures, artKeys('ui'), 1),
      loadArt(textures, artKeys(room.id), 1.5),
      loadArt(textures, artKeys('toys'), 2, 5),
      loadArt(textures, artKeys('fx'), 1.5),
    ]);
    for (let x = 0; x < room.width; x += room.wallTile.width) {
      this.add.image(x - PAD, -PAD, room.wallTile.art).setOrigin(0).setScale(1.0006 / artInfo(room.wallTile.art).res);
    }
    // More wall above, for windows taller than the room.
    this.add.rectangle(0, 2, room.width, 1600, 0xfdeacb).setOrigin(0, 1);
    for (const [x, y, width] of room.shadows) this.add.image(x, y, 'living_room/shadow').setDepth(14).setScale(width / 400 / artInfo('living_room/shadow').res);
    room.decor.forEach((d, i) => pivotImage(this, d.art, d.pivot).setPosition(d.at[0], d.at[1]).setDepth(15 + i * 0.1));
    room.objects.forEach((data, i) => this.objects.set(data.id, new RoomObject(this, data, i)));
    this.surfaces = room.surfaces.map((s) => {
      const ride = s.rides ? this.objects.get(s.rides) : undefined;
      return ride ? { id: s.id, y: s.y, get x1() { return ride.x + s.x1; }, get x2() { return ride.x + s.x2; } } : s;
    });
    this.fx = new Effects(this);
    this.isaac = new Isaac(this);
    this.isaac.root.setDepth(LAYER.isaac);
    this.annabelle = new Annabelle(this);
    this.annabelle.root.setDepth(LAYER.annabelle);
    this.matilda = new Matilda(this);
    this.friends = new Friends(this, this.isaac, this.annabelle, room.isaac, room.annabelle, room.width);
    this.hoover = new Hoover(this, this.fx, room.width);
    this.night = this.add.rectangle(0, 0, room.width, HEIGHT, 0x3b3a78).setOrigin(0).setDepth(LAYER.night).setAlpha(0);
    this.hud = this.scene.get('hud') as HudScene;
    new TapInput(this, () => this.targets(), (intent, x, y) => this.request(intent, x, y));
    this.begin();
    this.ready = true;
  }

  /** She has come in from the home screen. A finished room starts afresh, otherwise all is as she left it. */
  arrive() {
    if (this.phase !== 'play') this.begin();
    else this.hud.reset(this.puzzles.hidden.map((h) => h.toy), this.landed);
  }

  /** Set the room up: as it was saved, or fresh with the toys somewhere new. */
  private begin() {
    this.orders.clear();
    this.stage.clear();
    this.order = this.pending = this.aim = null;
    for (const o of this.objects.values()) o.reset();
    for (const p of this.peeks.values()) p.img.destroy();
    this.peeks.clear();
    this.endingArt.forEach((g) => g.destroy());
    this.endingArt = [];
    this.night.setAlpha(0);
    this.phase = 'play';
    this.puzzles = new Puzzles(this.room, this.rand, save.progress(this.room.id));
    this.landed.clear();
    this.puzzles.hidden.forEach((h, i) => { if (h.found) this.landed.add(i); });
    const start = this.surface(this.room.start.surface);
    this.mover = new Mover(this.matilda, () => this.surfaces, start, this.room.start.x);
    const m = this.matilda;
    m.wear(null);
    m.timeScale = m.liftScale = 1;
    m.shadowOn = true;
    m.root.setRotation(0).setVisible(true).setDepth(LAYER.matilda);
    m.setFacing(1);
    m.play('idle');
    this.friends.reset();
    this.hoover.reset();
    this.hooverIn = HOOVER_FIRST;
    this.reacting = false;
    this.brave = 0;
    this.hud.reset(this.puzzles.hidden.map((h) => h.toy), this.landed);
    this.camX = this.camGoal();
  }

  private surface(id: string): Surface {
    const s = this.surfaces.find((q) => q.id === id);
    if (!s) throw new Error(`Room "${this.room.id}" has no surface "${id}"`);
    return s;
  }

  get floor(): Surface { return this.surfaces[0]; }
  get bed(): RoomObject { return this.object(this.room.bed); }
  /** How much of the room can be seen. */
  view() { const half = this.scale.width / this.zoom() / 2; return { left: this.camX - half, right: this.camX + half }; }

  object = (id: string): RoomObject => {
    const o = this.objects.get(id);
    if (!o) throw new Error(`Room "${this.room.id}" has no object "${id}"`);
    return o;
  };

  targets() {
    return [...[...this.objects.values()].map((o) => o.tapArea), ...this.friends.targets(), ...(this.hoover.here ? [this.hoover.tapArea] : [])];
  }

  // ---- what the player asks for ----------------------------------------------

  request(intent: Intent, x: number, y: number) {
    if (!this.ready) return;
    this.fx.touch(x, y);
    sound.play('tap', { x });
    if (this.fx.popBubble(x, y, 70)) return;
    this.friends.tapped();
    if (this.phase === 'asleep') return this.leave();
    if (intent.kind === 'use') {
      const id = intent.object;
      if (this.phase !== 'play') { this.objects.get(id)?.nudge(); return; }
      if (id === 'annabelle' && this.reacting && this.friends.inGame) return;
      if (isHelper(id)) this.friends.ask(id);
      else if (id === 'hoover') {
        if (!this.hoover.here) return;
        if (this.hoover.state === 'off') this.hoover.bump(); else this.hoover.oh();
        if (this.hoover.state !== 'off') { this.friends.switchOff(this.hoover); return; }
      } else {
        const obj = this.object(id);
        obj.nudge();
        if (this.friends.onIt(id)) return;
        if (this.friends.tryHelp(obj) === 'helping') {
          this.aim = null;
          this.pending = () => this.friends.watch(obj);
          return;
        }
      }
      // Tapping the same thing again and again must not keep starting her over.
      if (this.aim !== id) {
        this.aim = id;
        this.pending = () => this.use(id);
      }
      return;
    }
    if (this.phase !== 'play') return;
    const target = surfaceNear(intent.x, intent.y, this.surfaces, this.surfaces[0]);
    const goal = onto(target, intent.x);
    this.aim = null;
    this.fx.paw(goal, target.y);
    this.pending = () => this.mover.travel(goal, target);
  }

  private *use(id: string): Script {
    const { mover, matilda: m } = this;
    if (isHelper(id)) return yield* this.friends.visit(id);
    if (id === 'hoover') return yield* this.pokeHoover();
    const obj = this.object(id);
    const next = this.puzzles.next(id), soon = this.puzzles.tooSoon(id);
    const stand: StandData = next?.step.stand ?? obj.data.stand;
    const name = (next ? next.step.reaction : soon?.place.tooSoon) ?? obj.data.reaction;
    if (mover.inside !== id) yield* mover.travel(obj.x + stand.dx, this.surface(stand.surface ?? this.surfaces[0].id));
    yield () => !obj.busy;
    this.reacting = true;
    if (stand.face) m.setFacing(stand.face); else mover.face(obj.x);
    let hit = false, found = false;
    const c = this.context(obj, next?.step.args ?? obj.data.args ?? {}, () => {
      if (hit) return;
      hit = true;
      this.aim = null;
      if (next) found = this.advance(next.hidden);
    });
    yield* reactions[name](c);
    c.hit();
    if (obj.data.needs) this.friends.think(obj.data.needs);
    if (found && !mover.inside) { mover.say('trill'); m.play('cheer'); yield 1.3; }
  }

  /** Is this what she is on her way to? */
  headingFor(id: string) { return this.aim === id; }
  arrived() { this.aim = null; this.reacting = true; }

  // ---- the hoover ----------------------------------------------------------------

  /** Asleep, is it? One brave paw. */
  private *pokeHoover(): Script {
    const { mover, matilda: m, hoover } = this, side = mover.x < hoover.x ? -1 : 1;
    yield* mover.travel(hoover.x + side * 290, this.floor);
    mover.face(hoover.x);
    this.arrived();
    m.play('stare');
    yield 0.8;
    m.play('swat');
    mover.say('swat');
    yield 0.26;
    hoover.bump();
    yield 0.3;
    mover.say('puff');
    m.play('puff');
    yield 0.9;
    m.play('stare');
    yield 1;
  }

  /** Fur up, and away to somewhere high. Then back to whatever she was doing. */
  private *scamper(goal: string | null): Script {
    const { mover, matilda: m, hoover } = this;
    mover.face(hoover.x);
    mover.say('puff');
    m.play('puff');
    yield 0.6;
    const cost = (s: Surface) => { const x = onto(s, mover.x); return Math.abs(x - mover.x) + (Math.sign(x - mover.x) === Math.sign(hoover.x - mover.x) ? 500 : 0); };
    const safe = this.surfaces.slice(1).reduce((a, b) => (cost(b) < cost(a) ? b : a));
    try {
      mover.hurry = true;
      yield* mover.travel(onto(safe, mover.x), safe);
    } finally { mover.hurry = false; }
    mover.face(hoover.x);
    m.play('puff');
    yield 0.8;
    m.play('stare');
    let t = 0;
    while (t < 5 && hoover.state === 'rolling' && Math.abs(hoover.x - mover.x) < 620) { m.watch = { x: hoover.x, y: 980 }; t += yield; }
    m.watch = null;
    if (goal && this.aim === goal) this.pending = () => this.use(goal);
  }

  private housework(dt: number) {
    const { hoover, mover } = this;
    this.brave -= dt;
    if (!hoover.here && this.phase === 'play') {
      this.hooverIn -= dt;
      const free = !this.puzzles.halfway && !this.friends.asked && !this.friends.isaacH.busy && !this.friends.annabelleH.busy && !this.reacting;
      // If she never finishes a puzzle it comes in the end anyway.
      if (this.hooverIn < 0 && (free || this.hooverIn < -40) && !this.friends.asked) {
        hoover.enter(this.view(), this.rand);
        this.hooverIn = HOOVER_GAP * (0.8 + this.rand() * 0.5);
      }
    }
    const gap = (mover.x - hoover.x) * hoover.dir;
    const onFloor = mover.surface === this.floor && !mover.airborne;
    hoover.hold = this.reacting && this.order !== null && onFloor && gap > 0 && gap < 430;
    if (hoover.state === 'rolling' && this.phase === 'play' && onFloor && !this.reacting && !this.pending && this.brave < 0 && Math.abs(gap) < 280) {
      this.brave = 7;
      hoover.startle();
      const goal = this.aim;
      this.pending = () => this.scamper(goal);
    }
    hoover.update(dt, this.view());
  }

  context(obj: RoomObject, args: Args, hit: () => void): ReactionContext {
    return { obj, args, hit, m: this.matilda, mover: this.mover, isaac: this.isaac, fx: this.fx, object: this.object };
  }

  // ---- toys --------------------------------------------------------------------

  private advance(h: Hidden): boolean {
    const obj = this.object(h.place.object), what = this.puzzles.advance(h);
    if (what === 'peek') {
      const { at, turn = 0 } = h.place.peek!;
      const img = this.add.image(obj.x + at[0], obj.y + at[1], `toys/${h.toy}`).setDepth(obj.depthNow - 0.06).setScale(0.85 / artInfo(`toys/${h.toy}`).res);
      this.peeks.set(h, { img, turn });
      this.fx.burst('star', img.x, img.y, 4, 160);
    }
    if (what === 'found') this.found(h, obj);
    return what === 'found';
  }

  /** Someone got the toy out for her. */
  helped(h: Hidden) { this.puzzles.solve(h); this.found(h, this.object(h.place.object)); }

  private found(h: Hidden, obj: RoomObject) {
    save.keep(this.room.id, this.puzzles.progress, h.toy);
    obj.sound('toy_found');
    this.stage.run(this.release(h, obj));
    this.friends.toyFound();
  }

  /** Out it pops, she admires it, and up it goes to the top of the screen. */
  private *release(h: Hidden, obj: RoomObject): Script {
    const peek = this.peeks.get(h), i = this.puzzles.hidden.indexOf(h), unit = 1 / artInfo(`toys/${h.toy}`).res;
    const x0 = peek?.img.x ?? obj.x + h.place.toyAt[0], y0 = peek?.img.y ?? obj.y + h.place.toyAt[1];
    peek?.img.destroy();
    this.peeks.delete(h);
    const toy = this.add.image(x0, y0, `toys/${h.toy}`).setDepth(LAYER.effects + 1).setScale(unit);
    this.fx.burst('star', x0, y0, 10, 340);
    const view = () => this.scale.width / this.cameras.main.zoom / 2;
    const x1 = clamp(x0, this.camX - view() + 180, this.camX + view() - 180), y1 = 430;
    yield* over(0.75, (k) => toy.setPosition(lerp(x0, x1, k), lerp(y0, y1, k) - Math.sin(k * Math.PI) * 120).setScale(unit * lerp(1, 1.7, k)).setAngle(k * 360), ease.out);
    this.fx.burst('star', x1, y1, 8, 300);
    yield* over(0.8, (k) => toy.setAngle(wobble(k, 3) * 14));
    yield* over(0.55, (k) => {
      const s = this.hud.slotAt(i), cam = this.cameras.main;
      const hx = this.camX + (s.x - this.scale.width / 2) / cam.zoom, hy = HEIGHT / 2 + (s.y - this.scale.height / 2) / cam.zoom;
      toy.setPosition(lerp(x1, hx, k), lerp(y1, hy, k)).setScale(lerp(unit * 1.7, s.scale / cam.zoom, k));
    }, ease.in);
    toy.destroy();
    this.hud.fill(i);
    sound.play('toy_counted');
    this.landed.add(i);
    if (this.landed.size === this.puzzles.hidden.length) { this.phase = 'ending'; save.finish(this.room.id); this.pending = () => this.bedtime(); }
  }

  // ---- the end of the room --------------------------------------------------------

  private *bedtime(): Script {
    const { mover, matilda: m } = this, bed = this.object(this.room.bed);
    this.hoover.leave();
    this.friends.goodnight(bed.x);
    yield* mover.settle();
    sound.play('all_found');
    m.play('cheer');
    yield 1.3;
    const glow = this.add.image(bed.x, bed.y - 90, 'living_room/lamp_glow').setDepth(LAYER.furniture - 1).setScale(0);
    this.endingArt.push(glow);
    this.stage.run(over(1, (k) => glow.setScale((1.15 * k) / artInfo('living_room/lamp_glow').res), ease.back));
    yield* mover.travel(bed.x - 200, this.surfaces[0]);
    yield () => !bed.busy;
    yield* mover.hop(bed.x, bed.y - 8, null, 90);
    mover.occupy(bed.id, () => bed.raise(false));
    m.shadowOn = false;
    bed.raise(true);
    bed.nudge(1.4);
    // Round and round, then down.
    for (const dir of [-1, 1, -1] as const) { m.setFacing(dir); m.play('walk'); yield 0.42; }
    m.play('bat');
    bed.sound('cloth', { rate: 0.9 });
    yield 0.8;
    mover.say('trill');
    m.play('sit');
    yield 0.6;
    bed.spotlight(true);
    m.root.setDepth(LAYER.spotlight + 1);
    glow.setDepth(LAYER.spotlight - 1);
    m.play('sleep');
    yield* over(1.6, (k) => this.night.setAlpha(k * 0.62));
    this.stage.run(this.toyDance(bed));
    yield 1.8;
    this.phase = 'asleep';
  }

  /** Her finds bob about over the bed while she sleeps. */
  private *toyDance(bed: RoomObject): Script {
    const left = this.camGoal() - Math.min(this.scale.width / this.cameras.main.zoom / 2, 960);
    const moon = this.add.image(Math.max(left + 220, bed.x - 960), 230, 'fx/moon').setDepth(LAYER.spotlight - 1).setScale(0);
    const toys = this.puzzles.hidden.map((h, i) => {
      const img = this.add.image(0, 0, `toys/${h.toy}`).setDepth(LAYER.effects).setScale(0);
      return { img, unit: 1 / artInfo(`toys/${h.toy}`).res, a: ((i - 2) * 34 * Math.PI) / 180 };
    });
    this.endingArt.push(moon, ...toys.map((t) => t.img));
    let t = 0;
    for (;;) {
      t += yield;
      moon.setScale(((1.2 * ease.back(clamp(t / 0.8, 0, 1))) / artInfo('fx/moon').res));
      toys.forEach(({ img, unit, a }, i) => {
        const k = clamp((t - i * 0.18) / 0.5, 0, 1);
        img.setPosition(bed.x - 60 + Math.sin(a) * 225, bed.y - 170 - Math.cos(a) * 270 + Math.sin(t * 2 + i) * 14).setScale(k ? unit * ease.back(k) : 0).setAngle(Math.sin(t * 1.6 + i * 2) * 10);
      });
    }
  }

  // ---- every frame --------------------------------------------------------------------

  update(_: number, ms: number) { if (this.ready && !this.manual) this.step(Math.min(ms, 50) / 1000); }

  step(dt: number) {
    this.clock += dt;
    if (this.pending && !this.mover.airborne) {
      const make = this.pending;
      this.pending = null;
      this.orders.cancel(this.order);
      this.reacting = false;
      this.matilda.watch = null;
      this.idle = 0;
      this.order = this.orders.run(make(), () => { this.order = null; this.reacting = false; });
    }
    this.orders.update(dt);
    this.stage.update(dt);
    for (const o of this.objects.values()) o.update(dt);
    if (this.order || this.pending) this.idle = 0;
    else if ((this.idle += dt) > SIT_AFTER && this.mover.surface && this.matilda.playing !== 'sit') this.matilda.play('sit');
    else if (this.idle > 0.2 && this.idle < SIT_AFTER && this.mover.surface && this.matilda.playing !== 'idle') this.matilda.play('idle');
    this.matilda.update(dt);
    this.friends.update(dt);
    this.housework(dt);
    this.fx.update(dt);
    for (const { img, turn } of this.peeks.values()) img.setAngle(turn + Math.max(0, Math.sin(this.clock * 2)) * Math.sin(this.clock * 22) * 8);
    this.camera(dt);
    this.listen();
  }

  /** Loops that go on for as long as something does. */
  private listen() {
    const { left, right } = this.view();
    sound.listen(this.camX, (right - left) / 2);
    sound.hold('purr', this.matilda.playing === 'sleep' ? 0.9 : 0);
    sound.hold('hoover_hum', this.hoover.loudness({ left, right }));
    sound.setTune(this.tune);
  }

  private camGoal(): number {
    const half = this.scale.width / this.zoom() / 2;
    const x = this.phase === 'play' ? this.mover.x + this.matilda.facing * 170 : this.mover.x;
    return half * 2 >= this.room.width ? this.room.width / 2 : clamp(x, half, this.room.width - half);
  }

  private zoom() { return Math.min(this.scale.height / HEIGHT, this.scale.width / 1000); }

  private camera(dt: number) {
    this.camX += (this.camGoal() - this.camX) * (1 - Math.exp(-dt * 2.4));
    this.cameras.main.setZoom(this.zoom()).centerOn(this.camX, HEIGHT / 2);
  }
}
