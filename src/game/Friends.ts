import { sound } from '../audio/sound';
import type { Annabelle } from '../characters/Annabelle';
import type { Isaac } from '../characters/Isaac';
import type { Script } from '../core/script';
import { reactions } from '../reactions';
import { helps, plays } from '../reactions/helps';
import type { RoomObject } from '../rooms/RoomObject';
import type { HelpData } from '../rooms/types';
import type { TapTarget } from '../input/TapInput';
import { Bubble } from './Bubble';
import { Helper, type HelperId } from './Helper';
import type { Hoover } from './Hoover';
import type { RoomScene } from './RoomScene';

const HINT_AFTER = 45, LISTEN_FOR = 25;

/** Isaac and Annabelle: asking them for help, playing, and Isaac's hints. */
export class Friends {
  readonly isaacH: Helper;
  readonly annabelleH: Helper;
  /** Who is waiting to be told what to do. */
  asked: HelperId | null = null;
  /** Seconds since a toy was last found, or a hint given. */
  stuck = 0;
  private listening = 0;
  private twinkle = 0;
  private game = 0;
  private playing = { over: true };
  private readonly bubbles: Record<HelperId | 'matilda', Bubble>;

  constructor(private readonly room: RoomScene, readonly isaac: Isaac, readonly annabelle: Annabelle, isaacHome: readonly [number, number], annabelleHome: readonly [number, number], width: number) {
    this.isaacH = new Helper('isaac', isaac, isaacHome, width);
    this.annabelleH = new Helper('annabelle', annabelle, annabelleHome, width);
    const by = (who: { x: number; y: number; facing: number }, height: number, out: number) => () => ({ x: who.x - who.facing * out, y: who.y - height, side: (who.facing > 0 ? -1 : 1) as 1 | -1 });
    this.bubbles = {
      isaac: new Bubble(room, 'speech', by(isaac, 640, 105)),
      annabelle: new Bubble(room, 'speech', by(annabelle, 370, 85)),
      matilda: new Bubble(room, 'thought', () => ({ x: room.matilda.headTop.x + 30, y: room.matilda.headTop.y - 20, side: 1 })),
    };
  }

  private helper(id: HelperId) { return id === 'isaac' ? this.isaacH : this.annabelleH; }
  private get both() { return [this.isaacH, this.annabelleH]; }

  reset() {
    this.asked = null;
    this.stuck = this.listening = 0;
    this.playing.over = true;
    this.both.forEach((h) => h.reset());
    this.annabelleH.body.setFacing(1);
    Object.values(this.bubbles).forEach((b) => b.hide());
  }

  targets(): TapTarget[] {
    const { isaac: i, annabelle: a } = this;
    return [
      { id: 'isaac', left: i.x - 120, top: i.y - 780, width: 240, height: 780, last: this.asked === 'isaac' },
      { id: 'annabelle', left: a.x - 100, top: a.y - 430, width: 200, height: 430, last: this.asked === 'annabelle' },
    ];
  }

  // ---- asking for help ------------------------------------------------------------

  /** Tapped on. They say hello straight away and wait to be shown what to do. */
  ask(id: HelperId) {
    const h = this.helper(id), again = this.asked === id;
    if (this.asked && !again) this.dismiss();
    this.asked = id;
    this.listening = this.twinkle = 0;
    h.say('hello');
    if (id === 'isaac') {
      if (!again) h.order(null, () => this.listen(h, 'wave', 1.3));
      this.bubbles.isaac.show('ui/tap', LISTEN_FOR);
    } else if (this.playing.over) {
      // A different game each time.
      this.game = (this.game + 1) % plays.length;
      this.playing = { over: false };
      h.order(null, () => this.playAlong(h, this.playing));
    }
  }

  private dismiss() {
    if (!this.asked) return;
    this.bubbles[this.asked].hide();
    if (!this.helper(this.asked).job) this.helper(this.asked).stop();
    this.asked = null;
  }

  /** Any tap at all means someone is still playing, so keep listening. */
  tapped() { this.listening = 0; if (this.asked === 'isaac') this.bubbles.isaac.show('ui/tap', LISTEN_FOR); }

  /** Follows Matilda about until told what to do. */
  private *listen(h: Helper, hello: string, seconds: number): Script {
    h.face(this.room.mover.x);
    h.body.play(hello);
    if (hello === 'giggle') h.say('giggle');
    yield seconds;
    const keep = h.id === 'isaac' ? 330 : 480;
    for (;;) {
      const x = this.room.mover.x, gap = x - h.x;
      if (Math.abs(gap) > 720 && !this.room.headingFor(h.id)) yield* h.walkTo(x - Math.sign(gap) * keep);
      h.face(x);
      h.rest();
      yield;
    }
  }

  /** Is someone already seeing to this? Then more taps on it change nothing. */
  onIt(object: string) { return this.both.some((h) => h.worksOn(object)); }

  /**
   * An object was tapped while someone was listening.
   * 'helping' means they have gone to do it. Otherwise it is not their thing, and Matilda should have a go.
   */
  tryHelp(obj: RoomObject): 'helping' | 'no' {
    const id = this.asked;
    if (!id) return 'no';
    const h = this.helper(id), help = obj.data.help?.[id];
    if (!help) {
      // Annabelle is happy to go on playing. Isaac shrugs.
      if (id === 'isaac') { this.dismiss(); h.say('shrug'); h.order(null, function* () { h.face(obj.x); h.body.play('shrug'); yield 1.9; }); }
      return 'no';
    }
    this.dismiss();
    this.playing.over = true;
    h.say(id === 'isaac' ? 'yes' : 'ok');
    h.order(obj.id, () => this.help(h, obj, help));
    return 'helping';
  }

  private *help(h: Helper, obj: RoomObject, help: HelpData): Script {
    const { room } = this;
    yield* h.walkTo(obj.x + help.dx);
    h.face(obj.x);
    // Wait for Matilda, so that it can be seen. But not for ever.
    for (let t = 0; t < 5; t += yield) { const v = room.view(); if (obj.x > v.left + 330 && obj.x < v.right - 330) break; }
    yield () => !obj.busy;
    h.committed = true;
    const toy = room.puzzles.hiddenIn(obj.id);
    let out = false;
    const c = room.context(obj, obj.data.args ?? {}, () => { if (toy && !out) { out = true; room.helped(toy); } });
    yield* helps[help.does]({ ...c, who: h.body as Isaac | Annabelle, toy: !!toy });
    c.hit();
    h.committed = false;
    if (toy) { h.body.play('cheer'); yield 1.5; }
  }

  /** Matilda's part while someone helps: she comes to watch, and is delighted. */
  *watch(obj: RoomObject): Script {
    const { mover, matilda: m } = this.room, id = this.both.find((h) => h.worksOn(obj.id))?.id;
    const dx = id && obj.data.help?.[id] ? obj.data.help[id]!.dx : -200;
    yield* mover.travel(obj.x + (dx < 0 ? 270 : -270), this.room.floor);
    mover.face(obj.x);
    m.play('sit');
    m.watch = { x: obj.x, y: obj.y - 80 };
    const before = this.room.puzzles.foundCount;
    yield () => !this.onIt(obj.id) || this.room.puzzles.foundCount > before;
    m.watch = null;
    m.play(this.room.puzzles.foundCount > before ? 'cheer' : 'stare');
    mover.say('trill');
    yield 1.3;
  }

  /** She could not manage it alone, and knows who could. */
  think(of: HelperId) { this.bubbles.matilda.show(`ui/${of}`, 4); }

  get inGame() { return !this.playing.over; }

  // ---- hello, and games ---------------------------------------------------------------

  /** Matilda's half of saying hello. */
  *visit(id: HelperId): Script {
    const { room } = this, { mover } = room, who = id === 'isaac' ? this.isaac : this.annabelle;
    const play = plays[this.game], away = id === 'isaac' ? 230 : play.away, along = this.playing;
    let side = mover.x < who.x ? -1 : 1;
    if (who.x + side * away < room.floor.x1 || who.x + side * away > room.floor.x2) side = -side;
    const c = room.context(room.bed, {}, () => room.arrived());
    try {
      yield* mover.travel(who.x + side * away, room.floor);
      mover.face(who.x);
      who.setFacing(side as 1 | -1);
      c.hit();
      if (id === 'isaac') yield* reactions.helloIsaac(c);
      else yield* play.matilda({ ...c, annabelle: this.annabelle });
    } finally { if (id === 'annabelle') along.over = true; }
  }

  /** Annabelle's half of a game. If Matilda is called away she finishes her turn and is ready to help. */
  private *playAlong(h: Helper, along: { over: boolean }): Script {
    const { pose } = plays[this.game], a = this.annabelle;
    h.face(this.room.mover.x);
    a.play(pose);
    let t = 0, puff = 1, n = 0;
    while ((!along.over || t < 2.5) && t < 16) {
      const dt = yield;
      t += dt;
      if (pose === 'bubbles' && (puff -= dt) < 0) { if (n % 9 === 0) sound.play('bubble_blow', { x: a.x }); puff = ++n % 9 ? 0.14 : 1.74; this.room.fx.blow(a.bubblesAt.x, a.bubblesAt.y, a.facing); }
    }
    along.over = true;
    if (this.asked === 'annabelle') this.bubbles.annabelle.show('ui/tap', LISTEN_FOR);
    yield* this.listen(h, 'giggle', 1.2);
  }

  // ---- the hoover -------------------------------------------------------------------------

  switchOff(hoover: Hoover) {
    if (this.isaacH.worksOn('hoover')) return;
    this.isaacH.say('yes');
    if (this.asked === 'isaac') this.dismiss();
    hoover.wait();
    this.isaacH.order('hoover', () => this.press(this.isaacH, hoover));
  }

  private *press(h: Helper, hoover: Hoover): Script {
    hoover.wait();
    yield* h.walkTo(hoover.x + (h.x < hoover.x ? -230 : 230));
    h.face(hoover.x);
    if (hoover.state !== 'waiting') return;
    h.committed = true;
    h.body.play('bend');
    yield 0.75;
    hoover.switchOff();
    yield 0.8;
    h.committed = false;
    h.body.play('cheer');
    yield 1;
  }

  // ---- hints ----------------------------------------------------------------------------

  toyFound() { this.stuck = 0; this.annabelleH.say('yay'); this.both.forEach((h) => h.cheer()); }

  /** Isaac strolls into view, points the way, and shows what he means in a bubble. */
  private *hint(): Script {
    const { room } = this, h = this.isaacH, view = room.view(), here = room.mover.x;
    const clue = room.puzzles.clue((id) => Math.abs(room.object(id).x - here));
    if (!clue) return;
    const obj = room.object(clue.step.object);
    if (h.x < view.left + 170 || h.x > view.right - 170) yield* h.walkTo(h.x < view.left + 170 ? view.left + 300 : view.right - 300);
    if (Math.abs(h.x - obj.x) < 200) yield* h.walkTo(obj.x + (h.x < obj.x ? -260 : 260));
    h.face(obj.x);
    this.bubbles.isaac.show(clue.step.helper ? `ui/${clue.step.helper}` : `toys/${clue.hidden.toy}`, 4.4);
    h.body.play('point');
    h.say('hint');
    for (let i = 0; i < 3; i++) { if (room.puzzles.clue(() => 0) && !clue.hidden.found) this.sparkle(obj); yield 1.5; }
  }

  private sparkle(obj: RoomObject) {
    const t = obj.tapArea;
    obj.nudge(0.7);
    this.room.fx.burst('star', t.left + t.width / 2, t.top + t.height / 2, 5, 230);
  }

  // ---- the end of the room -----------------------------------------------------------------

  goodnight(bedX: number) {
    this.dismiss();
    this.playing.over = true;
    Object.values(this.bubbles).forEach((b) => b.hide());
    const stroll = (h: Helper, x: number) => h.order(null, function* () { yield 0.8; yield* h.walkTo(x); h.face(bedX); h.body.play('idle'); yield () => false; });
    stroll(this.isaacH, bedX - 600);
    stroll(this.annabelleH, bedX - 400);
  }

  update(dt: number) {
    const { room } = this, play = room.phase === 'play', view = room.view();
    if (this.asked) {
      if ((this.listening += dt) > LISTEN_FOR && this.playing.over) this.dismiss();
      else if ((this.twinkle -= dt) < 0 && this.playing.over) {
        // Show what they could help with.
        this.twinkle = 2.2;
        for (const o of room.objects.values()) if (this.asked && o.data.help?.[this.asked] && o.x > view.left && o.x < view.right) this.sparkle(o);
      }
    }
    if (play && (this.stuck += dt) > HINT_AFTER && !this.asked && !this.isaacH.busy) {
      this.stuck = 0;
      this.isaacH.order(null, () => this.hint());
    }
    this.both.forEach((h) => h.update(dt));
    Object.values(this.bubbles).forEach((b) => b.update(dt, view));
  }
}
