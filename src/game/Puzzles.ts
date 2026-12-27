import { shuffled } from '../core/script';
import type { HidingPlace, RoomData, StepData } from '../rooms/types';

export interface Hidden { place: HidingPlace; toy: string; done: number; found: boolean }

/** Keeps track of where the toys are and how far each puzzle has got. No graphics in here. */
export class Puzzles {
  readonly hidden: Hidden[];

  constructor(room: RoomData, rand: () => number) {
    const toys = shuffled(room.toys, rand);
    this.hidden = room.hiding.map((group, i) => ({ place: group[Math.floor(rand() * group.length)], toy: toys[i], done: 0, found: false }));
  }

  /** The puzzle step this object would complete if tapped now. */
  next(object: string): { hidden: Hidden; step: StepData } | null {
    for (const hidden of this.hidden) {
      const step = hidden.found ? undefined : hidden.place.steps[hidden.done];
      if (step?.object === object) return { hidden, step };
    }
    return null;
  }

  /** An object that holds a toy, but whose turn has not come. */
  tooSoon(object: string): Hidden | null {
    return this.hidden.find((h) => !h.found && h.place.object === object && h.place.steps[h.done].object !== object) ?? null;
  }

  advance(h: Hidden): 'found' | 'peek' | 'more' {
    h.done++;
    if (h.done >= h.place.steps.length) { h.found = true; return 'found'; }
    return h.place.peek?.after === h.done ? 'peek' : 'more';
  }

  get foundCount() { return this.hidden.filter((h) => h.found).length; }
  get complete() { return this.hidden.every((h) => h.found); }
}
