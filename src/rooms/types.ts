import type { ReactionName } from '../reactions';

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
}

export interface StepData {
  object: string;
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
  /** This one is Isaac's job. */
  isaac?: boolean;
}

export interface RoomData {
  id: string;
  width: number;
  wallTile: { art: string; width: number };
  decor: { art: string; at: XY; pivot: XY }[];
  start: { x: number; surface: string };
  isaac: XY;
  surfaces: SurfaceData[];
  objects: ObjectData[];
  /** Object she sleeps in once every toy is found. */
  bed: string;
  toys: string[];
  /** One toy per group. Each time the room is played, one place is picked from every group. */
  hiding: HidingPlace[][];
}
