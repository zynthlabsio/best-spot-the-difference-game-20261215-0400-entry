/* storage.js — best scores, unlocked levels and run history in localStorage.
   Everything is namespaced under one key so the game never touches any other
   site data, and every read is guarded: a corrupt or private-mode store
   simply behaves as if nothing was ever saved. */

const KEY = 'lantern-lane-spot-the-difference-v1';

function safeParse(text) {
  try {
    const data = JSON.parse(text);
    if (data && typeof data === 'object') return data;
  } catch (err) {
    // Corrupt save: start clean rather than crash.
  }
  return null;
}

function readStore() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultStore();
    const parsed = safeParse(raw);
    if (!parsed) return defaultStore();
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestLevel: typeof parsed.bestLevel === 'number' ? parsed.bestLevel : 0,
      unlocked: typeof parsed.unlocked === 'number' ? parsed.unlocked : 1,
      totalFound: typeof parsed.totalFound === 'number' ? parsed.totalFound : 0,
      totalPlayed: typeof parsed.totalPlayed === 'number' ? parsed.totalPlayed : 0,
      soundOn: parsed.soundOn !== false,
      runs: Array.isArray(parsed.runs) ? parsed.runs.slice(0, 20) : [],
    };
  } catch (err) {
    return defaultStore();
  }
}

function defaultStore() {
  return {
    bestScore: 0,
    bestLevel: 0,
    unlocked: 1,
    totalFound: 0,
    totalPlayed: 0,
    soundOn: true,
    runs: [],
  };
}

function writeStore(store) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(store));
    return true;
  } catch (err) {
    return false;
  }
}

/** The player's saved progress, loaded once at boot. */
export const save = readStore();

export function recordRun(result) {
  const store = readStore();
  store.totalPlayed += 1;
  store.totalFound += result.found || 0;
  if (result.score > store.bestScore) store.bestScore = result.score;
  if (result.levelsCleared > store.bestLevel) store.bestLevel = result.levelsCleared;
  if (result.levelsCleared + 1 > store.unlocked) {
    store.unlocked = Math.min(5, result.levelsCleared + 1);
  }
  store.runs.unshift({
    score: result.score,
    found: result.found || 0,
    levelsCleared: result.levelsCleared || 0,
    accuracy: result.accuracy || 0,
    at: new Date().toISOString(),
  });
  store.runs = store.runs.slice(0, 20);
  writeStore(store);
  Object.assign(save, store);
  return store;
}

export function unlockLevel(levelIndex) {
  const store = readStore();
  if (levelIndex + 1 > store.unlocked) {
    store.unlocked = Math.min(5, levelIndex + 1);
    writeStore(store);
    Object.assign(save, store);
  }
  return store.unlocked;
}

export function setSoundOn(on) {
  const store = readStore();
  store.soundOn = on;
  writeStore(store);
  Object.assign(save, store);
}

export function clearSave() {
  try {
    window.localStorage.removeItem(KEY);
  } catch (err) {
    // Nothing to clear.
  }
  Object.assign(save, defaultStore());
}

/** A one-line summary of the player's history for the title screen. */
export function historyLine() {
  if (save.totalPlayed === 0) return 'First lantern walk — welcome, detective.';
  const best = save.bestScore.toLocaleString('en-US');
  return save.totalPlayed + (save.totalPlayed === 1 ? ' walk' : ' walks') +
    ' so far · best ' + best + ' pts · ' + save.totalFound + ' differences found';
}
