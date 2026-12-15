// scenes.js — the six picture pairs. Each level is a hand-placed list of
// elements over a painted backdrop; the game picks some elements and
// changes them on the right panel. Later levels pack more, smaller things
// into the frame and ask for more differences, so the hunt gets harder
// by design, not by shrinking the click target.

const el = (kind, x, y, s = 1, c = 0, d = 0, flip = false) => ({ kind, x, y, s, c, d, flip });

export const PANEL_W = 560;
export const PANEL_H = 420;

export const LEVELS = [
  {
    name: 'Harbor Dawn',
    sub: 'Boats, gulls and one sleepy lighthouse',
    diffs: 5, seconds: 120, palette: 0,
    sky: ['#ffe3b3', '#ffd1dc'], far: '#e8a2b4', ground: '#2a9d8f', groundY: 300,
    elements: [
      el('sun', 78, 72, 1.15, 2, 1),
      el('cloud', 210, 58, 1, 0, 0), el('cloud', 420, 44, 0.8, 0, 0), el('cloud', 505, 96, 0.65, 0, 3),
      el('bird', 300, 96, 0.8, 5, 0), el('bird', 356, 72, 0.65, 7, 1, true), el('bird', 150, 128, 0.6, 4, 0),
      el('lighthouse', 492, 218, 1.25, 0, 1),
      el('house', 96, 252, 1.05, 0, 1), el('house', 188, 262, 0.9, 5, 0),
      el('pine', 42, 268, 1.05, 3, 0), el('pine', 262, 258, 0.85, 4, 0),
      el('boat', 150, 348, 1.15, 5, 1), el('boat', 330, 366, 0.95, 0, 2, true), el('boat', 452, 340, 0.75, 6, 0),
      el('wave', 70, 392, 1, 5, 1), el('wave', 250, 398, 1.1, 4, 0), el('wave', 410, 394, 0.9, 5, 0), el('wave', 520, 386, 0.8, 4, 1),
      el('barrel', 292, 292, 0.8, 1, 1), el('cat', 372, 296, 0.8, 1, 2),
      el('lamp', 330, 262, 0.95, 4, 1),
    ],
  },
  {
    name: 'Lantern Market',
    sub: 'Stalls, steam and strings of light',
    diffs: 6, seconds: 130, palette: 1,
    sky: ['#3d348b', '#7678ed'], far: '#2c2560', ground: '#5a4a72', groundY: 318,
    elements: [
      el('moon', 500, 60, 1, 5, 0),
      el('star', 80, 52, 0.7, 2, 0), el('star', 190, 38, 0.55, 2, 0), el('star', 330, 64, 0.65, 2, 0), el('star', 430, 110, 0.5, 2, 0),
      el('lantern', 70, 128, 0.95, 0, 1), el('lantern', 160, 104, 0.8, 1, 2), el('lantern', 252, 130, 0.95, 4, 1),
      el('lantern', 348, 102, 0.8, 6, 0), el('lantern', 442, 128, 0.95, 2, 2),
      el('stall', 104, 268, 1.25, 0, 1), el('stall', 280, 278, 1.35, 2, 0), el('stall', 456, 268, 1.25, 3, 1),
      el('barrel', 196, 316, 0.85, 5, 1), el('barrel', 382, 320, 0.8, 6, 0),
      el('cat', 210, 352, 0.85, 1, 1, true), el('cat', 492, 356, 0.75, 5, 0),
      el('lamp', 28, 300, 1, 3, 1), el('lamp', 532, 300, 1, 3, 1),
      el('teapot', 322, 352, 0.85, 2, 2), el('gift', 66, 362, 0.8, 0, 0),
      el('bird', 130, 180, 0.65, 6, 0), el('sign', 520, 196, 0.85, 1, 1),
    ],
  },
  {
    name: 'Rain Garden',
    sub: 'Puddles, petals and one brave kite',
    diffs: 7, seconds: 140, palette: 2,
    sky: ['#bde0fe', '#e0fbfc'], far: '#95b8a2', ground: '#7fb069', groundY: 306,
    elements: [
      el('cloud', 96, 64, 1.1, 0, 1), el('cloud', 300, 48, 0.95, 0, 1), el('cloud', 478, 76, 1, 0, 3),
      el('kite', 404, 140, 1, 0, 0), el('bird', 196, 118, 0.7, 3, 1),
      el('roundTree', 72, 238, 1.3, 4, 1), el('roundTree', 492, 232, 1.2, 6, 2), el('pine', 168, 252, 1, 4, 0),
      el('house', 292, 256, 1.1, 5, 1),
      el('umbrella', 150, 330, 1.05, 0, 1), el('umbrella', 428, 338, 0.95, 3, 0, true),
      el('flower', 56, 356, 0.95, 0, 1), el('flower', 116, 380, 0.8, 1, 0), el('flower', 238, 366, 0.9, 5, 1),
      el('flower', 340, 384, 0.8, 0, 0), el('flower', 512, 372, 0.9, 1, 1), el('flower', 452, 396, 0.7, 5, 0),
      el('mushroom', 206, 330, 0.9, 0, 0), el('mushroom', 372, 322, 0.75, 5, 0),
      el('cat', 292, 352, 0.85, 7, 2), el('balloon', 238, 150, 0.9, 0, 1),
      el('sign', 30, 300, 0.8, 6, 0),
    ],
  },
  {
    name: 'Night Festival',
    sub: 'The wheel turns, the stars keep score',
    diffs: 8, seconds: 150, palette: 0,
    sky: ['#1d3557', '#457b9d'], far: '#16283f', ground: '#2b3a55', groundY: 330,
    elements: [
      el('moon', 66, 62, 1.05, 2, 0),
      el('star', 170, 44, 0.6, 2, 0), el('star', 268, 72, 0.75, 2, 0), el('star', 470, 48, 0.65, 2, 0), el('star', 520, 118, 0.55, 2, 0),
      el('ferris', 392, 196, 1.55, 7, 0),
      el('lantern', 60, 168, 0.85, 0, 2), el('lantern', 140, 140, 0.75, 2, 1), el('lantern', 214, 172, 0.85, 5, 0),
      el('stall', 96, 300, 1.15, 7, 1), el('stall', 252, 308, 1.05, 4, 0),
      el('balloon', 178, 238, 0.85, 7, 2), el('balloon', 512, 252, 0.8, 0, 1),
      el('lamp', 30, 322, 0.95, 5, 1), el('lamp', 530, 322, 0.95, 5, 1),
      el('cat', 330, 362, 0.8, 2, 1), el('gift', 160, 368, 0.8, 6, 0), el('pumpkin', 452, 366, 0.85, 1, 1),
      el('bird', 300, 120, 0.6, 5, 0, true), el('barrel', 44, 372, 0.75, 1, 0),
      el('sign', 486, 318, 0.8, 1, 1),
    ],
  },
  {
    name: 'Snowy Station',
    sub: 'Last train, first snow, warm windows',
    diffs: 9, seconds: 165, palette: 1,
    sky: ['#a8c5e0', '#eaf4fb'], far: '#7d9bb8', ground: '#eef6fb', groundY: 322,
    elements: [
      el('cloud', 110, 56, 1, 0, 3), el('cloud', 330, 42, 0.9, 0, 3), el('cloud', 492, 72, 0.8, 0, 0),
      el('pine', 52, 226, 1.2, 2, 2), el('pine', 128, 244, 0.95, 2, 2), el('pine', 508, 232, 1.15, 2, 2), el('pine', 448, 254, 0.85, 3, 0),
      el('house', 230, 238, 1.05, 0, 1), el('clockTower', 338, 228, 1.05, 3, 1),
      el('train', 180, 336, 1.5, 0, 1), el('train', 408, 344, 1.15, 3, 0, true),
      el('snowman', 66, 344, 1, 0, 0), el('snowman', 512, 356, 0.85, 6, 0, true),
      el('lamp', 286, 316, 0.95, 3, 1), el('lamp', 24, 330, 0.85, 3, 1),
      el('cat', 322, 378, 0.75, 5, 1), el('gift', 110, 388, 0.75, 0, 0), el('barrel', 462, 390, 0.7, 5, 1),
      el('bird', 270, 108, 0.65, 3, 0), el('star', 430, 130, 0.55, 1, 0),
      el('sign', 392, 292, 0.8, 1, 0),
    ],
  },
  {
    name: 'Clocktower Square',
    sub: 'Everything at once, at golden hour',
    diffs: 10, seconds: 180, palette: 2,
    sky: ['#ffb4a2', '#ffe5d9'], far: '#c98a7d', ground: '#8a7a68', groundY: 326,
    elements: [
      el('sun', 508, 66, 1, 1, 1),
      el('cloud', 120, 52, 0.9, 0, 0), el('cloud', 330, 40, 0.8, 0, 0),
      el('clockTower', 280, 208, 1.5, 3, 1),
      el('house', 92, 258, 1.05, 0, 1), el('house', 468, 258, 1.05, 5, 0), el('house', 176, 276, 0.85, 1, 0), el('house', 392, 276, 0.85, 6, 1),
      el('roundTree', 36, 282, 1, 4, 1), el('roundTree', 528, 282, 1, 6, 2), el('pine', 228, 282, 0.85, 4, 0),
      el('stall', 118, 348, 1.05, 0, 1), el('stall', 448, 348, 1.05, 3, 0),
      el('lantern', 196, 150, 0.75, 0, 1), el('lantern', 368, 150, 0.75, 1, 2),
      el('balloon', 84, 150, 0.85, 0, 1), el('kite', 452, 138, 0.9, 5, 0),
      el('cat', 280, 366, 0.85, 7, 2), el('lamp', 210, 340, 0.9, 3, 1), el('lamp', 356, 340, 0.9, 3, 1),
      el('flower', 52, 392, 0.75, 0, 1), el('flower', 512, 392, 0.75, 1, 0),
      el('bird', 160, 104, 0.65, 3, 1), el('barrel', 322, 392, 0.7, 7, 1),
    ],
  },
];

// How an element can change on the right panel. Each returns the changed
// copy, or null when that change does not suit the element. Every change
// is big enough to see once you look at the spot, small enough to walk
// past — and every change must be *visible*: a difference nobody can see
// is not hard, it is broken. The detail table below is the contract with
// paint.js: for each kind it lists the detail numbers that paint
// differently, so a detail change always lands on a different picture.
const DETAIL_VARIANTS = {
  // Only d=1 paints the extra (cheeks, bow, face, dots, fruit, grin…).
  sun: [0, 1], bird: [0, 1], flower: [0, 1], umbrella: [0, 1],
  barrel: [0, 1], pumpkin: [0, 1], wave: [0, 1], sign: [0, 1],
  // Only d=2 paints differently (star gone, arm gone, cabin gone…).
  moon: [0, 2], kite: [0, 2], mushroom: [0, 2], snowman: [0, 2],
  star: [0, 2], ferris: [0, 2], gift: [0, 2],
  // Cloud: plain, raining, or grey.
  cloud: [0, 1, 3],
  // Three genuinely different paintings each.
  pine: [0, 1, 2], roundTree: [0, 1, 2], house: [0, 1, 2],
  lighthouse: [0, 1, 2], boat: [0, 1, 2], lantern: [0, 1, 2],
  stall: [0, 1, 2], cat: [0, 1, 2], lamp: [0, 1, 2],
  balloon: [0, 1, 2], train: [0, 1, 2], clockTower: [0, 1, 2],
  teapot: [0, 1, 2],
};

function nextDetail(element, rng) {
  const variants = DETAIL_VARIANTS[element.kind] || [0, 1];
  const others = variants.filter((d) => d !== element.d);
  return others[Math.floor(rng() * others.length)];
}

export const MUTATIONS = [
  // Jump at least two palette steps so the new colour never reads as a
  // neighbouring shade of the old one.
  { id: 'recolour', label: 'changed colour', apply: (e, rng, pal) => ({ ...e, c: (e.c + 2 + Math.floor(rng() * (pal.length - 4))) % pal.length }) },
  { id: 'detail', label: 'detail appeared or vanished', apply: (e, rng) => ({ ...e, d: nextDetail(e, rng) }) },
  { id: 'shrink', label: 'shrank', apply: (e) => ({ ...e, s: +(e.s * 0.62).toFixed(3) }) },
  { id: 'grow', label: 'grew', apply: (e) => ({ ...e, s: +(e.s * 1.4).toFixed(3) }) },
  { id: 'flip', label: 'turned around', apply: (e) => ({ ...e, flip: !e.flip }) },
  { id: 'vanish', label: 'vanished', apply: () => null },
  { id: 'shift', label: 'moved', apply: (e, rng) => ({ ...e, x: e.x + (rng() < 0.5 ? -30 : 30), y: e.y + (rng() < 0.5 ? -14 : 14) }) },
];

// Kinds where flipping reads clearly; a flipped cloud or wave is invisible.
const FLIPPABLE = new Set(['bird', 'boat', 'cat', 'kite', 'sign', 'train', 'snowman', 'teapot', 'umbrella']);
// Kinds painted in fixed colours, where a recolour would change nothing.
const FIXED_COLOUR = new Set(['sun', 'moon', 'cloud']);

export function mutationFits(mutation, element) {
  if (mutation.id === 'flip') return FLIPPABLE.has(element.kind);
  if (mutation.id === 'detail') return element.kind in DETAIL_VARIANTS;
  if (mutation.id === 'recolour') return !FIXED_COLOUR.has(element.kind);
  if (mutation.id === 'vanish') return element.s <= 1.05; // a vanished tower is too easy
  if (mutation.id === 'grow') return element.s <= 1.15;
  if (mutation.id === 'shrink') return element.s >= 0.6;
  return true;
}

// Deal one scene: pick which elements change, apply one fitting mutation
// each, and record a generous hit circle. Elements too close to an
// already-picked change are skipped so two differences never share one
// ring; if a crowded scene cannot reach its promised count at full
// spacing, the spacing relaxes rather than the count quietly shrinking.
export function dealDifferences(level, levelIndex, seed, palette) {
  const rng = mulberry32(seed * 100003 + levelIndex * 977);
  for (const spacing of [92, 80, 68, 0]) {
    const order = level.elements.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { // Fisher–Yates
      const j = Math.floor(rng() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const picked = [];
    for (const i of order) {
      if (picked.length >= level.diffs) break;
      const e = level.elements[i];
      if (picked.some((p) => Math.hypot(p.ox - e.x, p.oy - e.y) < spacing)) continue;
      const fits = MUTATIONS.filter((m) => mutationFits(m, e));
      const mutation = fits[Math.floor(rng() * fits.length)];
      const changed = mutation.apply(e, rng, palette);
      // A moved element is hunted between its two homes, so the ring and
      // the hit circle sit at the midpoint and reach both.
      const cx = changed ? (e.x + changed.x) / 2 : e.x;
      const cy = changed ? (e.y + changed.y) / 2 : e.y;
      const reach = changed ? Math.hypot(changed.x - e.x, changed.y - e.y) / 2 : 0;
      picked.push({
        index: i, ox: e.x, oy: e.y, x: cx, y: cy,
        r: Math.min(46, Math.max(30, 32 * e.s)) + reach,
        kind: e.kind, label: mutation.label, mutation: mutation.id,
        changed, found: false, foundOrder: 0, bornAt: 0,
      });
    }
    if (picked.length >= level.diffs || spacing === 0) return picked;
  }
  return [];
}

// Small seeded random so a level replays identically for screenshots and
// a "shuffle" run is still a fair, reproducible deal.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
