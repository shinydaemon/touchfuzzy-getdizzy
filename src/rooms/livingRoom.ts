import type { RoomData } from './types';

const a = (name: string) => `living_room/${name}`;

export const livingRoom: RoomData = {
  id: 'living_room',
  width: 5680,
  wallTile: { art: a('wall_tile'), width: 1040 },
  tune: 'living_room',
  shadows: [[230, 962, 300], [1810, 952, 900], [2290, 956, 230], [2530, 950, 460], [4070, 950, 620], [4465, 1012, 380], [4815, 954, 520], [5130, 950, 300], [5410, 1048, 600]],
  decor: [
    { art: a('mirror'), at: [230, 130], pivot: [95, 0] },
    { art: a('bunting'), at: [2330, 60], pivot: [380, 0] },
    { art: a('shelf'), at: [3800, 310], pivot: [210, 178] },
    { art: a('paw_picture'), at: [5130, 170], pivot: [95, 0] },
    { art: a('bunting'), at: [5400, 70], pivot: [380, 0] },
    { art: a('rug'), at: [1810, 1030], pivot: [650, 106] },
    { art: a('rug'), at: [4040, 1030], pivot: [650, 106] },
    { art: a('sofa'), at: [1810, 955], pivot: [420, 398] },
    { art: a('side_table'), at: [2530, 955], pivot: [210, 260] },
    { art: a('tv_cabinet'), at: [4070, 955], pivot: [270, 214] },
    { art: a('bookcase'), at: [4815, 955], pivot: [220, 562] },
    { art: a('fish_stand'), at: [5130, 955], pivot: [130, 240] },
    { art: a('sunbeam'), at: [800, 110], pivot: [380, 0] },
  ],
  start: { x: 1660, surface: 'floor' },
  isaac: [2810, 985],
  annabelle: [1290, 992],
  bed: 'bed',
  surfaces: [
    { id: 'floor', x1: 130, x2: 5550, y: 1030 },
    { id: 'sill', x1: 560, x2: 1040, y: 598 },
    { id: 'seat', x1: 1550, x2: 2070, y: 790 },
    { id: 'sofaTop', x1: 1560, x2: 2060, y: 586 },
    { id: 'table', x1: 2410, x2: 2650, y: 714 },
    { id: 'pouffe', x1: -40, x2: 40, y: 896, rides: 'pouffe' },
    { id: 'tvTop', x1: 3950, x2: 4190, y: 468 },
  ],
  objects: [
    {
      id: 'plant', at: [230, 960], layer: 'furniture', reaction: 'rustle', stand: { dx: 200 }, tap: [-190, -560, 380, 560],
      parts: [
        { name: 'leaves', art: a('plant_leaves'), at: [0, -120], pivot: [200, 470] },
        { name: 'pot', art: a('plant_pot'), at: [0, 0], pivot: [110, 178] },
      ],
    },
    {
      id: 'window', at: [800, 600], layer: 'wall', reaction: 'birdTease', stand: { dx: -150, surface: 'sill', face: 1 }, tap: [-240, -480, 480, 470],
      parts: [
        { name: 'glass', art: a('window'), at: [0, 0], pivot: [320, 524] },
        { name: 'bird', art: a('bird'), at: [130, -112], pivot: [55, 80] },
        { name: 'wing', art: a('bird_wing'), at: [130, -146], pivot: [48, 12] },
        { name: 'bars', art: a('window_bars'), at: [0, 0], pivot: [320, 524] },
        { name: 'rail', art: a('curtain_rail'), at: [0, -530], pivot: [430, 22] },
      ],
    },
    {
      id: 'curtainLeft', at: [450, 74], layer: 'furniture', reaction: 'climb', stand: { dx: 30, face: 1 }, tap: [-90, 0, 180, 850],
      parts: [{ name: 'cloth', art: a('curtain'), at: [0, 0], pivot: [90, 10] }],
    },
    {
      id: 'curtainRight', at: [1150, 74], layer: 'furniture', reaction: 'climb', args: { swing: true }, stand: { dx: 30, face: 1 }, tap: [-90, 0, 180, 850],
      parts: [{ name: 'cloth', art: a('curtain'), at: [0, 0], pivot: [90, 10] }],
    },
    {
      id: 'yarn', at: [800, 985], layer: 'things', reaction: 'yarnRoll', args: { reach: 420 }, stand: { dx: -170 }, tap: [-140, -210, 280, 220],
      help: { annabelle: { does: 'rollYarn', dx: -190 } },
      parts: [
        { name: 'ball', art: a('yarn_ball'), at: [0, -140], pivot: [55, 55] },
        { name: 'basket', art: a('yarn_basket'), at: [0, 0], pivot: [130, 198] },
      ],
    },
    {
      id: 'picture', at: [1810, 180], layer: 'wall', reaction: 'pictureTilt', stand: { dx: -190, surface: 'sofaTop', face: 1 }, tap: [-150, -10, 300, 260],
      help: { isaac: { does: 'straighten', dx: -150 } },
      parts: [{ name: 'frame', art: a('picture'), at: [0, 0], pivot: [150, 8] }],
    },
    {
      id: 'cushionLeft', at: [1610, 775], layer: 'things', reaction: 'boing', stand: { dx: 130, surface: 'seat' }, tap: [-95, -160, 190, 180],
      parts: [{ name: 'cushion', art: a('cushion_mustard'), at: [0, 0], pivot: [95, 146] }],
    },
    {
      id: 'blanket', at: [1805, 800], layer: 'things', reaction: 'tunnel', stand: { dx: -160, surface: 'seat', face: 1 }, tap: [-100, -110, 200, 240],
      parts: [
        { name: 'flat', art: a('blanket'), at: [0, 0], pivot: [160, 60] },
        { name: 'lump', art: a('blanket_lump'), at: [0, 0], pivot: [140, 158], hidden: true },
      ],
    },
    {
      id: 'cushionRight', at: [2010, 775], layer: 'things', reaction: 'feathers', stand: { dx: 0, surface: 'seat', face: -1 }, tap: [-95, -160, 190, 180],
      parts: [{ name: 'cushion', art: a('cushion_pink'), at: [0, 0], pivot: [95, 146] }],
    },
    {
      id: 'den', at: [2045, 938], layer: 'things', reaction: 'tooDeep', args: { sneeze: true }, stand: { dx: 190 }, tap: [-95, -110, 190, 150],
      help: { annabelle: { does: 'reachIn', dx: -200 } }, needs: 'annabelle',
      parts: [
        { name: 'hole', art: a('den'), at: [0, 0], pivot: [90, 104] },
        { name: 'eyes', art: a('hole_eyes'), at: [0, -42], pivot: [40, 20] },
        { name: 'neighbour', art: a('dust_bunny'), at: [0, 0], pivot: [60, 112], hidden: true },
      ],
    },
    {
      id: 'lamp', at: [2290, 955], layer: 'furniture', reaction: 'lampToggle', stand: { dx: -130 }, tap: [-120, -690, 240, 690],
      help: { isaac: { does: 'lampSwitch', dx: -250 } },
      parts: [
        { name: 'glow', art: a('lamp_glow'), at: [0, -560], pivot: [400, 400], hidden: true },
        { name: 'stand', art: a('lamp_stand'), at: [0, 0], pivot: [90, 546] },
        { name: 'cord', art: a('lamp_cord'), at: [-62, -510], pivot: [20, 6] },
        { name: 'shade', art: a('lamp_shade'), at: [0, -660], pivot: [130, 20] },
      ],
    },
    {
      id: 'vase', at: [2640, 706], layer: 'things', reaction: 'vaseFall', args: { floor: 1010 }, stand: { dx: -190, surface: 'table', face: 1 }, tap: [-150, -300, 240, 300],
      parts: [
        { name: 'flowers', art: a('flowers'), at: [0, -120], pivot: [100, 176] },
        { name: 'vase', art: a('vase'), at: [0, 0], pivot: [60, 160] },
      ],
    },
    {
      id: 'mouseHole', at: [3140, 862], layer: 'wall', reaction: 'tooDeep', stand: { dx: 170 }, tap: [-85, -150, 170, 170],
      help: { annabelle: { does: 'reachIn', dx: -190 } }, needs: 'annabelle',
      parts: [
        { name: 'hole', art: a('mouse_hole'), at: [0, 0], pivot: [75, 144] },
        { name: 'eyes', art: a('hole_eyes'), at: [0, -56], pivot: [40, 20] },
        { name: 'neighbour', art: a('house_mouse'), at: [0, 0], pivot: [59, 102], hidden: true },
      ],
    },
    {
      id: 'portrait', at: [3120, 110], layer: 'wall', reaction: 'portraitPose', stand: { dx: -190, face: 1 }, tap: [-200, 0, 400, 330],
      parts: [
        { name: 'back', art: a('portrait_back'), at: [0, 0], pivot: [200, 0] },
        { name: 'isaac', art: a('portrait_isaac'), at: [-84, 304], pivot: [75, 198] },
        { name: 'annabelle', art: a('portrait_annabelle'), at: [88, 304], pivot: [75, 198] },
        { name: 'matilda', art: a('portrait_matilda'), at: [0, 306], pivot: [75, 172] },
        { name: 'frame', art: a('portrait_front'), at: [0, 0], pivot: [200, 0] },
      ],
    },
    {
      id: 'clock', at: [3465, 330], layer: 'wall', reaction: 'cuckoo', args: { leap: 300, look: 'pouffe' }, stand: { dx: -30, face: 1 }, tap: [-125, -160, 250, 440],
      help: { isaac: { does: 'knockClock', dx: -150 } },
      parts: [
        { name: 'pendulum', art: a('clock_pendulum'), at: [0, 110], pivot: [30, 6] },
        { name: 'case', art: a('clock'), at: [0, 0], pivot: [120, 150] },
        { name: 'cuckoo', art: a('cuckoo'), at: [0, -42], pivot: [6, 44], hidden: true },
        { name: 'door', art: a('clock_door'), at: [-29, -42], pivot: [5, 37] },
      ],
    },
    {
      id: 'pouffe', at: [3695, 1010], layer: 'things', reaction: 'pouffeBounce', stand: { dx: 0, surface: 'pouffe' }, tap: [-130, -160, 260, 190],
      parts: [
        { name: 'pouffe', art: a('pouffe'), at: [0, 0], pivot: [130, 150] },
      ],
    },
    {
      id: 'tv', at: [4070, 756], layer: 'furniture', reaction: 'tvFish', stand: { dx: -200, face: 1 }, tap: [-210, -300, 420, 300],
      help: { isaac: { does: 'tvSwitch', dx: -330 } },
      parts: [
        { name: 'set', art: a('tv'), at: [0, 0], pivot: [210, 318] },
        { name: 'sea', art: a('tv_sea'), at: [0, -166], pivot: [180, 119], hidden: true },
        { name: 'fish', art: a('tv_fish'), at: [0, -166], pivot: [60, 40], hidden: true },
      ],
    },
    {
      id: 'box', at: [4465, 1015], layer: 'things', reaction: 'boxSit', stand: { dx: 0, face: 1 }, tap: [-165, -250, 330, 270],
      parts: [
        { name: 'back', art: a('box_back'), at: [0, -110], pivot: [170, 88] },
        { name: 'front', art: a('box_front'), at: [0, 0], pivot: [150, 166], front: true },
      ],
    },
    {
      id: 'books', at: [4815, 731], layer: 'things', reaction: 'booksDomino', args: { floor: 1000 }, stand: { dx: -150, face: 1 }, tap: [-215, -330, 430, 335],
      parts: [
        { name: 'b1', art: a('book_1'), at: [-130, 0], pivot: [46, 142] },
        { name: 'b2', art: a('book_2'), at: [-86, 0], pivot: [40, 126] },
        { name: 'b3', art: a('book_3'), at: [-32, 0], pivot: [52, 150] },
        { name: 'b4', art: a('book_4'), at: [10, 0], pivot: [42, 118] },
        { name: 'b5', art: a('book_5'), at: [58, 0], pivot: [48, 136] },
      ],
    },
    {
      id: 'hatbox', at: [4740, 408], layer: 'things', reaction: 'jumpMiss', stand: { dx: -60, face: 1 }, tap: [-120, -170, 240, 190],
      help: { isaac: { does: 'fetchDown', dx: -160 } }, needs: 'isaac',
      parts: [
        { name: 'box', art: a('hatbox'), at: [0, 0], pivot: [100, 134] },
        { name: 'lid', art: a('hatbox_lid'), at: [0, -92], pivot: [110, 50] },
      ],
    },
    {
      id: 'cupboard', at: [4815, 938], layer: 'things', reaction: 'cupboardStuck', stand: { dx: -230, face: 1 }, tap: [-215, -190, 430, 200],
      help: { isaac: { does: 'openDoors', dx: -250 } }, needs: 'isaac',
      parts: [
        { name: 'left', art: a('cupboard_door'), at: [-186, -88], pivot: [8, 100] },
        { name: 'right', art: a('cupboard_door'), at: [186, -88], pivot: [8, 100], flip: true },
      ],
    },
    {
      id: 'fishbowl', at: [5130, 730], layer: 'things', reaction: 'fishSplash', stand: { dx: -150, face: 1 }, tap: [-110, -200, 220, 330],
      help: { annabelle: { does: 'feedFish', dx: -210 } },
      parts: [
        { name: 'back', art: a('fishbowl_back'), at: [0, 0], pivot: [110, 188] },
        { name: 'fish', art: a('goldfish'), at: [-10, -74], pivot: [45, 30] },
        { name: 'glass', art: a('fishbowl_front'), at: [0, 0], pivot: [110, 188] },
      ],
    },
    {
      id: 'bed', at: [5410, 1035], layer: 'things', reaction: 'nap', stand: { dx: 0, face: -1 }, tap: [-250, -180, 500, 240],
      parts: [
        { name: 'back', art: a('bed_back'), at: [0, 0], pivot: [260, 150] },
        { name: 'front', art: a('bed_front'), at: [0, 0], pivot: [260, 56], front: true },
      ],
    },
  ],
  toys: ['mouse', 'fish', 'bell_ball', 'feather', 'spring'],
  hiding: [
    // one tap
    [
      { object: 'plant', toyAt: [0, -260], steps: [{ object: 'plant' }] },
      { object: 'yarn', toyAt: [0, -140], steps: [{ object: 'yarn' }] },
      { object: 'vase', toyAt: [0, -150], steps: [{ object: 'vase' }] },
      { object: 'books', toyAt: [30, -80], steps: [{ object: 'books' }] },
      { object: 'fishbowl', toyAt: [0, -170], steps: [{ object: 'fishbowl' }] },
    ],
    // two taps, with the toy peeking out after the first
    [
      { object: 'cushionLeft', toyAt: [0, -60], steps: [{ object: 'cushionLeft' }, { object: 'cushionLeft' }], peek: { after: 1, at: [70, -110], turn: 20 } },
      { object: 'box', toyAt: [0, -160], steps: [{ object: 'box' }, { object: 'box' }], peek: { after: 1, at: [96, -200], turn: 14 } },
      { object: 'blanket', toyAt: [0, -60], steps: [{ object: 'blanket' }, { object: 'blanket' }], peek: { after: 1, at: [70, -84], turn: 16 } },
    ],
    // three steps: the clock is too high until the pouffe is underneath it
    [
      {
        object: 'clock', toyAt: [0, -42], tooSoon: 'jumpMiss',
        steps: [
          { object: 'pouffe', reaction: 'pushTo', args: { x: 3465 }, stand: { dx: 170, face: -1 } },
          { object: 'clock', args: { leap: 90 }, stand: { dx: -10, surface: 'pouffe', face: 1 } },
          { object: 'clock', args: { leap: 90 }, stand: { dx: -10, surface: 'pouffe', face: 1 } },
        ],
        peek: { after: 2, at: [44, -62], turn: 12 },
      },
    ],
    // Isaac's job
    [
      { object: 'cupboard', toyAt: [0, -80], steps: [{ object: 'cupboard', helper: 'isaac' }] },
      { object: 'hatbox', toyAt: [0, -80], steps: [{ object: 'hatbox', helper: 'isaac' }] },
    ],
    // Annabelle's job
    [
      { object: 'den', toyAt: [-20, -30], steps: [{ object: 'den', helper: 'annabelle' }] },
      { object: 'mouseHole', toyAt: [-20, -40], steps: [{ object: 'mouseHole', helper: 'annabelle' }] },
    ],
  ],
};
