/* scenes-data.js — the five levels and every difference they hide.
   Coordinates are in scene space (560 x 400). Each difference names the
   spot a player must click, its radius, and the short label the found-strip
   shows once it is caught. The drawing code in each scene file implements
   the visual change for the same id, so data and picture can never drift
   apart: a difference exists here if and only if the right panel changes. */

export const SCENE_WIDTH = 560;
export const SCENE_HEIGHT = 400;

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Harbor at Dusk',
    sub: 'Level 1 of 5 · find 7 differences',
    tagline: 'The lighthouse keeper swears the two harbors match. They do not.',
    timeLimit: 150,
    parSeconds: 150,
    seed: 1101,
    hint: 'Start with the sky, then the boats, then the pier.',
    diffs: [
      { id: 'gull', name: 'Missing gull', x: 118, y: 62, r: 22, clue: 'One gull flew away' },
      { id: 'lantern-color', name: 'Lantern color', x: 468, y: 128, r: 20, clue: 'A lantern changed color' },
      { id: 'rope', name: 'Coiled rope', x: 96, y: 330, r: 22, clue: 'A rope coil vanished' },
      { id: 'window', name: 'Cottage window', x: 392, y: 210, r: 18, clue: 'A window went dark' },
      { id: 'fish', name: 'Jumping fish', x: 250, y: 318, r: 20, clue: 'A fish stopped jumping' },
      { id: 'crate', name: 'Extra crate', x: 300, y: 342, r: 20, clue: 'A crate was added' },
      { id: 'flag', name: 'Flag direction', x: 200, y: 96, r: 20, clue: 'A flag points the other way' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market Lane',
    sub: 'Level 2 of 5 · find 8 differences',
    tagline: 'Eight stalls, one cat, and eight little lies between the pictures.',
    timeLimit: 150,
    parSeconds: 150,
    seed: 2202,
    hint: 'The cat knows. Follow the cat, then check the signs.',
    diffs: [
      { id: 'cat-tail', name: 'Cat tail', x: 452, y: 330, r: 22, clue: 'The cat lost its tail curl' },
      { id: 'melon', name: 'Missing melon', x: 88, y: 268, r: 20, clue: 'A melon rolled away' },
      { id: 'sign-letter', name: 'Sign letter', x: 190, y: 118, r: 20, clue: 'A sign lost a letter' },
      { id: 'lantern-count', name: 'Paper lantern', x: 330, y: 66, r: 20, clue: 'A lantern went out' },
      { id: 'umbrella', name: 'Umbrella stripe', x: 268, y: 176, r: 22, clue: 'An umbrella lost a stripe' },
      { id: 'basket', name: 'Empty basket', x: 512, y: 262, r: 20, clue: 'A basket emptied itself' },
      { id: 'coin', name: 'Gold coin', x: 150, y: 318, r: 18, clue: 'A coin appeared on the stones' },
      { id: 'kite', name: 'Kite string', x: 70, y: 96, r: 22, clue: 'A kite string snapped' },
    ],
  },
  {
    id: 'library',
    name: 'The Old Library',
    sub: 'Level 3 of 5 · find 9 differences',
    tagline: 'Nine shelves of quiet. Somewhere in the quiet, nine small changes.',
    timeLimit: 150,
    parSeconds: 150,
    seed: 3303,
    hint: 'Books lie. Count the spines, then look at the desk.',
    diffs: [
      { id: 'globe', name: 'Globe tilt', x: 438, y: 238, r: 22, clue: 'The globe leans differently' },
      { id: 'candle', name: 'Candle flame', x: 150, y: 236, r: 18, clue: 'A candle went out' },
      { id: 'book-red', name: 'Red book', x: 96, y: 108, r: 18, clue: 'A red book changed color' },
      { id: 'clock', name: 'Clock hands', x: 280, y: 78, r: 22, clue: 'The clock shows another hour' },
      { id: 'spectacles', name: 'Spectacles', x: 330, y: 296, r: 18, clue: 'Spectacles moved on the desk' },
      { id: 'plant', name: 'Plant leaf', x: 512, y: 128, r: 20, clue: 'A leaf fell from the plant' },
      { id: 'rug', name: 'Rug pattern', x: 230, y: 352, r: 22, clue: 'The rug lost a diamond' },
      { id: 'ladder', name: 'Ladder rung', x: 366, y: 150, r: 20, clue: 'A ladder rung is missing' },
      { id: 'owl', name: 'Owl eyes', x: 52, y: 196, r: 18, clue: 'The owl blinked' },
    ],
  },
  {
    id: 'garden',
    name: 'Moon Garden',
    sub: 'Level 4 of 5 · find 10 differences',
    tagline: 'Koi, fireflies and still water — and ten ripples that should not be there.',
    timeLimit: 150,
    parSeconds: 150,
    seed: 4404,
    hint: 'The pond keeps count. Then count the fireflies.',
    diffs: [
      { id: 'koi', name: 'Orange koi', x: 180, y: 300, r: 22, clue: 'A koi swam away' },
      { id: 'firefly', name: 'Firefly', x: 420, y: 92, r: 18, clue: 'A firefly dimmed' },
      { id: 'stone', name: 'Garden stone', x: 300, y: 226, r: 20, clue: 'A stepping stone moved' },
      { id: 'blossom', name: 'Blossom branch', x: 96, y: 74, r: 22, clue: 'A blossom fell' },
      { id: 'bridge', name: 'Bridge plank', x: 250, y: 196, r: 20, clue: 'A bridge plank is missing' },
      { id: 'lantern-stone', name: 'Stone lantern', x: 500, y: 170, r: 20, clue: 'A stone lantern went dark' },
      { id: 'frog', name: 'Little frog', x: 356, y: 318, r: 18, clue: 'A frog hopped off' },
      { id: 'moon', name: 'Moon crater', x: 470, y: 52, r: 22, clue: 'The moon lost a crater' },
      { id: 'lily', name: 'Lily pad', x: 130, y: 262, r: 20, clue: 'A lily pad drifted' },
      { id: 'reed', name: 'Tall reed', x: 60, y: 210, r: 20, clue: 'A reed bent over' },
    ],
  },
  {
    id: 'attic',
    name: 'Clockwork Attic',
    sub: 'Level 5 of 5 · find 12 differences',
    tagline: 'The final room. Twelve gears turn — one of them lies. Find all twelve.',
    timeLimit: 150,
    parSeconds: 150,
    seed: 5505,
    hint: 'Gears, maps and the owl. The smallest changes win this room.',
    diffs: [
      { id: 'gear-tooth', name: 'Gear tooth', x: 120, y: 120, r: 20, clue: 'A gear lost a tooth' },
      { id: 'telescope', name: 'Telescope angle', x: 430, y: 110, r: 22, clue: 'The telescope moved' },
      { id: 'map-pin', name: 'Map pin', x: 280, y: 150, r: 18, clue: 'A map pin vanished' },
      { id: 'owl-attic', name: 'Owl feather', x: 508, y: 236, r: 20, clue: 'The owl lost a feather' },
      { id: 'watch', name: 'Pocket watch', x: 196, y: 300, r: 18, clue: 'A watch stopped ticking' },
      { id: 'key', name: 'Brass key', x: 330, y: 330, r: 18, clue: 'A brass key turned' },
      { id: 'cog-small', name: 'Small cog', x: 220, y: 210, r: 20, clue: 'A small cog is gone' },
      { id: 'star-chart', name: 'Star chart', x: 90, y: 230, r: 20, clue: 'A star fell off the chart' },
      { id: 'candle-attic', name: 'Candle wax', x: 380, y: 262, r: 18, clue: 'Wax dripped differently' },
      { id: 'rope-attic', name: 'Pulley rope', x: 470, y: 300, r: 20, clue: 'A pulley rope slackened' },
      { id: 'book-attic', name: 'Leather book', x: 150, y: 330, r: 20, clue: 'A book changed color' },
      { id: 'window-attic', name: 'Round window', x: 330, y: 70, r: 22, clue: 'The round window dimmed' },
    ],
  },
];

export function getLevel(index) {
  return LEVELS[index] || LEVELS[0];
}

export function totalDifferences() {
  return LEVELS.reduce((sum, level) => sum + level.diffs.length, 0);
}

/** Find a difference by id inside a level definition. */
export function findDiff(level, id) {
  return level.diffs.find((d) => d.id === id) || null;
}
