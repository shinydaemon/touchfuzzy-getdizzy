import type { Matilda } from '../characters/Matilda';
import type { Isaac } from '../characters/Isaac';
import type { Mover } from '../player/Mover';
import type { Effects } from '../game/Effects';
import type { RoomObject } from '../rooms/RoomObject';
import type { Args } from '../rooms/types';
import type { Script } from '../core/script';

export interface ReactionContext {
  obj: RoomObject;
  args: Args;
  m: Matilda;
  mover: Mover;
  isaac: Isaac;
  fx: Effects;
  /** Another object in the room. */
  object(id: string): RoomObject;
  /**
   * Call once, at the moment the object really gets knocked, opened or splashed.
   * This is what moves a puzzle on and lets a toy out, so it still counts if she is then called away.
   */
  hit(): void;
}

/**
 * A reaction is Matilda's half of the joke. It can be cut short by a new tap.
 * Anything the object does goes in obj.act(...), which always runs to its end and puts things back.
 */
export type Reaction = (c: ReactionContext) => Script;

export const num = (c: ReactionContext, key: string, fallback: number): number => {
  const v = c.args[key];
  return typeof v === 'number' ? v : fallback;
};
