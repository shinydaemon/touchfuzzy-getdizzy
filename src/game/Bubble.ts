import type Phaser from 'phaser';
import { artInfo } from '../art/artLoader';
import { clamp, ease } from '../core/script';
import { LAYER } from '../rooms/RoomObject';

/** A picture in a speech or thought bubble, floating by someone's head. */
export class Bubble {
  private readonly root: Phaser.GameObjects.Container;
  private readonly cloud: Phaser.GameObjects.Image;
  private readonly icon: Phaser.GameObjects.Image;
  private left = 0;
  private size = 0;
  private time = 0;
  picture: string | null = null;

  /** `at` gives the tip of the bubble's tail, and which side of it the bubble sits. */
  constructor(scene: Phaser.Scene, kind: 'speech' | 'thought', private readonly at: () => { x: number; y: number; side: 1 | -1 }) {
    const { width, height, res } = artInfo(`ui/${kind}`);
    this.cloud = scene.add.image(0, 0, `ui/${kind}`).setScale(1 / res).setPosition(width / 2 - 62, -height / 2 + 10);
    this.icon = scene.add.image(0, 0, `ui/${kind}`);
    this.root = scene.add.container(0, 0, [this.cloud, this.icon]).setDepth(LAYER.effects + 2).setVisible(false);
  }

  show(picture: string, seconds: number) {
    if (this.picture !== picture) this.size = 0;
    this.picture = picture;
    this.left = seconds;
    this.icon.setTexture(picture);
  }

  hide() { this.left = 0; }

  update(dt: number, view: { left: number; right: number }) {
    this.left -= dt;
    this.time += dt;
    this.size = clamp(this.size + (this.left > 0 ? dt : -dt) * 4, 0, 1);
    this.root.setVisible(this.size > 0);
    if (!this.size) { this.picture = null; return; }
    const { x, y, side } = this.at(), info = artInfo(this.picture!);
    this.root.setPosition(clamp(x, view.left + 190, view.right - 190), Math.max(y, 330) + Math.sin(this.time * 3) * 4).setScale(ease.back(this.size));
    const lean = this.cloud.x;
    this.cloud.setX(Math.abs(lean) * side).setScale(Math.abs(this.cloud.scaleX) * side, this.cloud.scaleY);
    this.icon.setPosition(this.cloud.x, this.cloud.y - 22).setScale((122 / Math.max(info.width, info.height) / info.res) * (1 + Math.sin(this.time * 5) * 0.04));
  }
}
