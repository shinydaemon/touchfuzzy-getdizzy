import Phaser from 'phaser';
import { artInfo, artKeys, loadArt } from '../art/artLoader';
import { sound, type Tune } from '../audio/sound';
import { save } from '../core/save';
import { ScriptRunner, ease, over, type Script } from '../core/script';

const SLOT = 104;

/** A screen that can be visited: home, or any room. */
export interface Place extends Phaser.Scene { ready: boolean; readonly tune: Tune; /** She has just come in. */ arrive(): void }

/** Always there, on top of everything: the row of found toys, the two buttons, and the curtain between screens. */
export class HudScene extends Phaser.Scene {
  /** Which screen is showing. */
  at: string | null = null;
  /** The curtain is moving, so taps do nothing. */
  moving = false;
  /** The curtain is about to open. Then, that it has. */
  onOpen: () => void = () => {};
  onArrive: (place: string) => void = () => {};
  private slots: { x: number; toy: Phaser.GameObjects.Image; size: number }[] = [];
  private row!: Phaser.GameObjects.Container;
  private curtain!: Phaser.GameObjects.Rectangle;
  private paw!: Phaser.GameObjects.Image;
  private homeButton!: Phaser.GameObjects.Image;
  private soundButton!: Phaser.GameObjects.Image;
  private readonly scripts = new ScriptRunner();
  private shut = 1;
  private waiting = 0;
  private unit = 1;

  constructor(private readonly start: string) { super('hud'); }

  async create() {
    await loadArt(this.textures, [...artKeys('ui'), 'fx/paw'], 1.5);
    this.row = this.add.container(0, 0);
    this.curtain = this.add.rectangle(0, 0, 10, 10, 0xfdeacb).setOrigin(0).setDepth(10);
    this.paw = this.add.image(0, 0, 'fx/paw').setTint(0xc98a5c).setTintMode(Phaser.TintModes.FILL).setDepth(11).setVisible(false);
    // While the curtain is across, it catches every tap.
    this.curtain.setInteractive();
    this.homeButton = this.button('ui/home', () => { if (this.at !== 'home') this.go('home'); });
    this.soundButton = this.button('ui/sound_on', () => { save.sound = !save.sound; this.applySound(); });
    this.applySound();
    this.scale.on('resize', this.layout, this);
    this.go(this.start);
    this.layout();
  }

  private button(art: string, press: () => void) {
    const b = this.add.image(0, 0, art).setInteractive();
    b.on('pointerdown', () => {
      if (this.moving) return;
      press();
      sound.play('button');
      this.tweens.add({ targets: b, scale: { from: this.buttonScale() * 0.82, to: this.buttonScale() }, duration: 320, ease: 'Back.out' });
    });
    return b;
  }
  private buttonScale() { return this.unit / artInfo('ui/home').res; }
  private applySound() { sound.setOn(save.sound); this.soundButton.setTexture(save.sound ? 'ui/sound_on' : 'ui/sound_off'); }

  private layout() {
    const { width, height } = this.scale, s = (this.unit = Math.min(height / 1200, width / 900));
    this.row.setPosition(width / 2, 68 * s).setScale(s);
    this.homeButton.setPosition(92 * s, 92 * s).setScale(this.buttonScale());
    this.soundButton.setPosition(width - 92 * s, 92 * s).setScale(this.buttonScale());
    this.curtain.setSize(width + 2, height + 2);
    this.curtain.input?.hitArea.setSize(width + 2, height + 2);
    this.paw.setPosition(width / 2, height / 2);
  }

  // ---- going from place to place ------------------------------------------------------

  go(to: string) {
    if (this.moving || to === this.at) return;
    this.moving = true;
    this.scripts.run(this.travel(to));
  }

  private *travel(to: string): Script {
    this.curtain.setVisible(true);
    if (this.at) {
      yield* over(0.35, (k) => { this.shut = k; }, ease.out);
      sound.hold('purr', 0);
      sound.hold('hoover_hum', 0);
      this.scene.sleep(this.at);
    }
    this.shut = 1;
    this.at = to;
    const place = this.scene.get(to) as Place, been = place.ready;
    if (been) this.scene.wake(to); else this.scene.launch(to);
    this.waiting = 0;
    yield () => place.ready;
    // The row and the buttons stay on top, whichever screen started last.
    this.scene.bringToTop();
    this.setVisible(to !== 'home');
    place.arrive();
    sound.setTune(place.tune);
    yield 0.1;
    this.onOpen();
    yield* over(0.45, (k) => { this.shut = 1 - k; }, ease.inOut);
    this.curtain.setVisible(false);
    this.moving = false;
    this.onArrive(to);
  }

  update(_: number, ms: number) {
    if (!this.curtain) return;
    const dt = Math.min(ms, 50) / 1000;
    this.scripts.update(dt);
    this.curtain.setAlpha(this.shut);
    // A patient paw, if the next screen takes a moment to draw.
    this.waiting = this.shut === 1 && this.at ? this.waiting + dt : 0;
    this.paw.setVisible(this.waiting > 0.3).setScale((1.2 + Math.sin(this.time.now / 160) * 0.12) * this.unit / artInfo('fx/paw').res);
    sound.update();
  }

  // ---- the row of toys: it only shows progress, it is not a button -------------------------

  /** toys: what is hidden here. got: which of them she already has. */
  reset(toys: string[], got: ReadonlySet<number>) {
    this.row.removeAll(true);
    this.slots = toys.map((name, i) => {
      const x = (i - (toys.length - 1) / 2) * SLOT, key = `toys/${name}`, { width, res } = artInfo(key);
      const size = 74 / (width * res);
      const plate = this.add.circle(x, 0, 45, 0xfff4dd, 0.86).setStrokeStyle(4, 0xc98a5c, 0.9);
      const toy = this.add.image(x, 0, key).setScale(size);
      if (!got.has(i)) toy.setTint(0xdcb68c).setTintMode(Phaser.TintModes.FILL);
      this.row.add([plate, toy]);
      return { x, toy, size };
    });
  }

  /** Middle of a slot, in screen pixels. */
  slotAt(i: number) {
    return { x: this.row.x + this.slots[i].x * this.row.scaleX, y: this.row.y, scale: this.slots[i].size * this.row.scaleX };
  }

  fill(i: number) {
    const { toy, size } = this.slots[i];
    toy.clearTint().setTintMode(Phaser.TintModes.MULTIPLY).setScale(size * 1.7);
    this.tweens.add({ targets: toy, scale: size, duration: 420, ease: 'Back.out' });
  }

  private setVisible(inRoom: boolean) { this.row.setVisible(inRoom); this.homeButton.setVisible(inRoom); }
}
