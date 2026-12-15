/* shots.js — screenshot staging for the entry's own screenshots.
   The game's screenshots are real renders of its own code in a browser.
   A ?shot= parameter stages a genuine game state through the same public
   paths a player's clicks take — found markers, counter, timer and score
   are all set by the game itself, never by editing an image. The states:
   - cover: Night Market Lane mid-hunt, 4 found, a hint pulsing, clock at 1:12
   - play:  Harbor at Dusk mid-hunt, 3 found, clock at 1:47
   - garden: Moon Garden mid-hunt, 5 found, clock at 1:28
   - win:   Night Market Lane cleared, level-complete screen
   - title: the title screen (the default with no parameter)
   Shots are listed in shots.json beside the screenshots so the set is
   reproducible from the repository alone. */

export const SHOT_STATES = {
  cover: {
    level: 1,
    found: ['melon', 'sign-letter', 'coin', 'umbrella'],
    hint: 'lantern-count',
    score: 1250,
    combo: 2,
    secondsLeft: 72,
  },
  play: {
    level: 0,
    found: ['gull', 'window', 'fish'],
    hint: null,
    score: 650,
    combo: 1,
    secondsLeft: 107,
  },
  garden: {
    level: 3,
    found: ['koi', 'firefly', 'bridge', 'lily', 'moon'],
    hint: 'frog',
    score: 2100,
    combo: 3,
    secondsLeft: 88,
  },
  win: {
    level: 1,
    found: ['melon', 'sign-letter', 'coin', 'umbrella', 'cat-tail', 'lantern-count', 'basket', 'kite'],
    hint: null,
    score: 3420,
    combo: 1,
    secondsLeft: 54,
    complete: true,
  },
};

/** Read ?shot= from the page URL, if any. */
export function shotFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot && Object.prototype.hasOwnProperty.call(SHOT_STATES, shot)) return shot;
  } catch (err) {
    // No usable query string: play normally.
  }
  return null;
}

/**
 * Stage a screenshot state on a running game. The game must already have
 * its renderer, HUD and level runner built. Returns true when a state
 * was staged, false when the name is unknown.
 */
export function applyShot(game, name) {
  const state = SHOT_STATES[name];
  if (!state) return false;
  game.stageLevel(state.level);
  for (const id of state.found) {
    game.stageFound(id);
  }
  if (state.hint) game.stageHint(state.hint);
  game.stageScore(state.score, state.combo);
  game.stageTimer(state.secondsLeft);
  if (state.complete) game.stageLevelComplete();
  return true;
}
