import type { Tune } from '../audio/sound';
import type { HelperId } from '../game/Helper';
import type { ReactionName } from '../reactions';
import type { HelpName } from '../reactions/helps';

/** Positions are room units: 1200 high, y grows downwards. [x, y] pairs inside an object are measured from its own `at`. */
export type XY = readonly [number, number];

/** Somewhere Matilda can stand. */
export interface SurfaceData {
  id: string; x1: number; x2: number; y: number;
  /** The surface moves with this object (x1 and x2 are then measured from it). */
  rides?: string;
}

export interface PartData {
  name: string;
  art: string;
  at: XY;
  /** The point in the drawing that sits on `at`, and that it turns around. */
  pivot: XY;
  hidden?: boolean;
  flip?: boolean;
  /** Drawn in front of Matilda while she is inside, like the front of a box. */
  front?: boolean;
}

export interface StandData {
  /** Where she stands, measured from the object. */
  dx: number;
  surface?: string;
  /** Which way she turns. Leave out to face the object. */
  face?: 1 | -1;
}

/** Settings for a reaction. Each reaction says which it uses. */
export type Args = Readonly<Record<string, number | string | boolean>>;

/** Something a helper can do with an object, and where they stand to do it. */
export interface HelpData { does: HelpName; dx: number }

export interface ObjectData {
  id: string;
  at: XY;
  layer: 'wall' | 'furniture' | 'things';
  parts: PartData[];
  /** Tap area: left, top, width, height, measured from `at`. Keep both sides at 140 or more. */
  tap: readonly [number, number, number, number];
  stand: StandData;
  reaction: ReactionName;
  args?: Args;
  /** What Isaac or Annabelle can do here when asked. A toy hidden here comes out when they do it. */
  help?: Partial<Record<HelperId, HelpData>>;
  /** Matilda cannot manage this alone, and thinks of this person when she tries. */
  needs?: HelperId;
}

export interface StepData {
  object: string;
  /** Only this person can do it. */
  helper?: HelperId;
  /** Leave out to use the object's normal reaction. */
  reaction?: ReactionName;
  args?: Args;
  stand?: StandData;
}

export interface HidingPlace {
  /** The object the toy comes out of. */
  object: string;
  /** Where the toy appears, measured from the object. */
  toyAt: XY;
  /** What has to be tapped, in order. One step means one tap. */
  steps: StepData[];
  /** After this many steps the toy peeks out here, as a clue. */
  peek?: { after: number; at: XY; turn?: number };
  /** What the final object does if it is tapped too early. */
  tooSoon?: ReactionName;
}

export interface RoomData {
  id: string;
  width: number;
  wallTile: { art: string; width: number };
  /** Which tune plays: a file in src/assets/sound/music. */
  tune: Tune;
  /** Soft shadows on the floor under furniture: middle x, y, and width. */
  shadows: (readonly [number, number, number])[];
  decor: { art: string; at: XY; pivot: XY }[];
  start: { x: number; surface: string };
  /** Where Isaac and Annabelle wait. */
  isaac: XY;
  annabelle: XY;
  surfaces: SurfaceData[];
  objects: ObjectData[];
  /** Object she sleeps in once every toy is found. */
  bed: string;
  toys: string[];
  /** One toy per group. Each time the room is played, one place is picked from every group. */
  hiding: HidingPlace[][];
}
