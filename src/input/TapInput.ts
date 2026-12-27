import type Phaser from 'phaser';
import type { Intent } from './intents';

export interface TapTarget { id: string; left: number; top: number; width: number; height: number; /** Only counts if nothing else is there. */ last?: boolean }

/** The thing a tap most likely meant: the smallest one it lands on, or a near miss, or simply that spot in the room. */
export function resolveTap(x: number, y: number, targets: TapTarget[]): Intent {
  const near = targets
    .map((t) => ({ t, miss: Math.hypot(Math.max(t.left - x, 0, x - t.left - t.width), Math.max(t.top - y, 0, y - t.top - t.height)) }))
    .filter((c) => c.miss <= 26)
    .sort((a, b) => a.miss - b.miss || Number(!!a.t.last) - Number(!!b.t.last) || a.t.width * a.t.height - b.t.width * b.t.height);
  return near.length ? { kind: 'use', object: near[0].t.id } : { kind: 'goTo', x, y };
}

/** Turns touches into intents. Knows nothing about how Matilda moves. */
export class TapInput {
  constructor(scene: Phaser.Scene, targets: () => TapTarget[], onIntent: (intent: Intent, x: number, y: number) => void) {
    scene.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      const at = p.positionToCamera(scene.cameras.main) as Phaser.Math.Vector2;
      onIntent(resolveTap(at.x, at.y, targets()), at.x, at.y);
    });
  }
}
