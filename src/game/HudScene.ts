import Phaser from 'phaser';
import { artInfo } from '../art/artLoader';

const SLOT = 104;

/** The row of toy shapes along the top. It only shows progress, it is not a button. */
export class HudScene extends Phaser.Scene {
  private slots: { x: number; toy: Phaser.GameObjects.Image; size: number }[] = [];
  private row!: Phaser.GameObjects.Container;

  constructor() { super('hud'); }

  create() {
    this.row = this.add.container(0, 0);
    this.scale.on('resize', this.layout, this);
    this.layout();
  }

  private layout() {
    const s = Math.min(this.scale.height / 1200, this.scale.width / 900);
    this.row.setPosition(this.scale.width / 2, 68 * s).setScale(s);
  }

  reset(toys: string[]) {
    this.row.removeAll(true);
    this.slots = toys.map((name, i) => {
      const x = (i - (toys.length - 1) / 2) * SLOT, key = `toys/${name}`, { width, res } = artInfo(key);
      const size = 74 / (width * res);
      const plate = this.add.circle(x, 0, 45, 0xfff4dd, 0.86).setStrokeStyle(4, 0xc98a5c, 0.9);
      const toy = this.add.image(x, 0, key).setScale(size).setTint(0xdcb68c).setTintMode(Phaser.TintModes.FILL);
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

  setVisible(on: boolean) { this.row.setVisible(on); }
}
