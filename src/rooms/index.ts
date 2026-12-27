import { livingRoom } from './livingRoom';
import type { RoomData, XY } from './types';

/** Every room in the game. */
export const rooms: RoomData[] = [livingRoom];
export const roomIds = rooms.map((r) => r.id);

/** What is tapped on the home screen to visit each room: its picture, where the middle of it is, and its tap area. */
export interface Doorway { room: string; art: string; at: XY; size: XY; open: boolean }
export const doorways: Doorway[] = [
  { room: 'living_room', art: 'home/room_living_room', at: [1060, 640], size: [400, 400] },
  { room: 'kitchen', art: 'home/room_kitchen', at: [1500, 640], size: [400, 400] },
  { room: 'garden', art: 'home/room_garden', at: [330, 656], size: [500, 440] },
].map((d) => ({ ...d, at: d.at as unknown as XY, size: d.size as unknown as XY, open: roomIds.includes(d.room) }));
