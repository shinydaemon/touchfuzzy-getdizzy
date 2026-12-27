import type { RoomProgress } from '../core/save';
import { shuffled } from '../core/script';
import type { HidingPlace, RoomData, StepData } from '../rooms/types';

export interface Hidden { place: HidingPlace; toy: string; done: number; found: boolean }

/** Keeps track of where the toys are and how far each puzzle has got. No graphics in here. */
export class Puzzles {
  readonly hidden: Hidden[];

  /** saved: carry on from last time. Toys she has stay found, and half-done puzzles start again. */
  constructor(room: RoomData, rand: () => number, saved: RoomProgress | null = null) {
    const old = saved && restore(room, saved);
    if (old) { this.hidden = old; return; }
    const toys = shuffled(room.toys, rand);
    this.hidden = room.hiding.map((group, i) => ({ place: group[Math.floor(rand() * group.length)], toy: toys[i], done: 0, found: false }));
  }

  /** The puzzle step Matilda would complete by herself if this object were tapped now. */
  next(object: string): { hidden: Hidden; step: StepData } | null {
    for (const hidden of this.hidden) {
      const step = hidden.found ? undefined : hidden.place.steps[hidden.done];
      if (step?.object === object && !step.helper) return { hidden, step };
    }
    return null;
  }

  /** An object that holds a toy, but whose turn has not come. */
  tooSoon(object: string): Hidden | null {
    return this.hidden.find((h) => !h.found && h.place.object === object && h.place.steps[h.done].object !== object) ?? null;
  }

  /** The toy still hidden in this object, if any. A helper can get it straight out. */
  hiddenIn(object: string): Hidden | null { return this.hidden.find((h) => !h.found && h.place.object === object) ?? null; }

  /** Whether she is part of the way through something. */
  get halfway() { return this.hidden.some((h) => !h.found && h.done > 0); }

  /** The best thing to point at: a puzzle she has started, or else whichever is nearest. */
  clue(distance: (object: string) => number): { hidden: Hidden; step: StepData } | null {
    const open = this.hidden.filter((h) => !h.found).map((hidden) => ({ hidden, step: hidden.place.steps[hidden.done] }));
    const rank = (c: { hidden: Hidden; step: StepData }) => distance(c.step.object) - (c.hidden.done ? 1e6 : 0);
    return open.length ? open.reduce((a, b) => (rank(b) < rank(a) ? b : a)) : null;
  }

  solve(h: Hidden) { h.done = h.place.steps.length; h.found = true; }

  advance(h: Hidden): 'found' | 'peek' | 'more' {
    h.done++;
    if (h.done >= h.place.steps.length) { h.found = true; return 'found'; }
    return h.place.peek?.after === h.done ? 'peek' : 'more';
  }

  get progress(): RoomProgress { return { places: this.hidden.map((h) => h.place.object), toys: this.hidden.map((h) => h.toy), found: this.hidden.map((h) => h.found) }; }

  get foundCount() { return this.hidden.filter((h) => h.found).length; }
  get complete() { return this.hidden.every((h) => h.found); }
}

/** Null if the room has changed since it was saved, or there is nothing left to do in it. */
function restore(room: RoomData, saved: RoomProgress): Hidden[] | null {
  try {
    if ([...saved.toys].sort().join() !== [...room.toys].sort().join()) return null;
    const hidden = room.hiding.map((group, i): Hidden => {
      const place = group.find((g) => g.object === saved.places[i]);
      if (!place) throw new Error('moved');
      const found = saved.found[i] === true;
      return { place, toy: saved.toys[i], done: found ? place.steps.length : 0, found };
    });
    return hidden.some((h) => !h.found) ? hidden : null;
  } catch { return null; }
}
