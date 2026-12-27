/** What is remembered between visits. Kept on the device only. */
export interface RoomProgress { places: string[]; toys: string[]; found: boolean[] }
interface Saved {
  version: 1;
  /** Every toy ever found, in the order she found them. */
  basket: string[];
  /** Rooms she has started but not finished. */
  rooms: Record<string, RoomProgress>;
  /** How many times each room has been finished. */
  finished: Record<string, number>;
  sound: boolean;
}

const KEY = 'matilda';
const fresh = (): Saved => ({ version: 1, basket: [], rooms: {}, finished: {}, sound: true });

function read(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Saved> | null;
    if (!s || s.version !== 1) return fresh();
    const texts = (a: unknown): string[] => (Array.isArray(a) ? a.filter((t): t is string => typeof t === 'string') : []);
    return { ...fresh(), basket: texts(s.basket), rooms: s.rooms && typeof s.rooms === 'object' ? s.rooms : {}, finished: s.finished && typeof s.finished === 'object' ? s.finished : {}, sound: s.sound !== false };
  } catch { return fresh(); }
}

class Save {
  private data = read();
  private write() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { /* The game still works, it just will not remember. */ } }

  get basket(): readonly string[] { return this.data.basket; }
  get sound() { return this.data.sound; }
  set sound(on: boolean) { this.data.sound = on; this.write(); }
  finished(room: string) { return this.data.finished[room] ?? 0; }
  progress(room: string): RoomProgress | null { return this.data.rooms[room] ?? null; }

  /** Saved the moment anything is found, so nothing is ever lost. */
  keep(room: string, progress: RoomProgress, toy?: string) {
    this.data.rooms[room] = progress;
    if (toy && !this.data.basket.includes(toy)) this.data.basket.push(toy);
    this.write();
  }
  finish(room: string) { delete this.data.rooms[room]; this.data.finished[room] = this.finished(room) + 1; this.write(); }
}

export const save = new Save();
