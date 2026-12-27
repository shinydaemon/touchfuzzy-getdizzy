/** What the player wants, with no idea of how it was asked for. Taps make these now, a gamepad or buttons could later. */
export type Intent = { kind: 'goTo'; x: number; y: number } | { kind: 'use'; object: string };
