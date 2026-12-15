/* levels.js — level flow and the clock.
   One LevelRunner owns the current level: its countdown, its misses, its
   score math. Finding a difference is worth 100 × combo; a miss costs 3
   seconds and breaks the combo; finishing a level banks a time bonus of
   5 points per second left. The runner never touches the DOM directly —
   it reports through callbacks the game wires to the HUD and sounds. */

import { LEVELS, getLevel } from './scenes-data.js';
import { DifferenceSet } from './differences.js';
import { RunStats } from './stats.js';
import { HINT_COST } from './hints.js';

export const MISS_TIME_PENALTY = 3;
export const FIND_BASE_POINTS = 100;
export const TIME_BONUS_PER_SECOND = 5;

export class LevelRunner {
  constructor(callbacks) {
    this.cb = callbacks;
    this.stats = new RunStats();
    this.levelIndex = 0;
    this.diffSet = null;
    this.timeLeft = 0;
    this.running = false;
    this.paused = false;
    this.lastTickAt = 0;
    this.missesThisLevel = 0;
    this.lastWholeSecond = -1;
  }

  get level() {
    return getLevel(this.levelIndex);
  }

  get totalLevels() {
    return LEVELS.length;
  }

  startLevel(index) {
    this.levelIndex = index;
    this.diffSet = new DifferenceSet(this.level);
    this.timeLeft = this.level.timeLimit;
    this.missesThisLevel = 0;
    this.running = true;
    this.paused = false;
    this.lastTickAt = performance.now();
    this.lastWholeSecond = Math.ceil(this.timeLeft);
    this.stats.startLevel();
    this.cb.onLevelStart(this.level, index);
  }

  startRun() {
    this.stats.reset();
    this.startLevel(0);
  }

  pause() {
    if (!this.running || this.paused) return;
    this.paused = true;
    this.cb.onPause(true);
  }

  resume() {
    if (!this.running || !this.paused) return;
    this.paused = false;
    this.lastTickAt = performance.now();
    this.cb.onPause(false);
  }

  togglePause() {
    if (this.paused) this.resume();
    else this.pause();
  }

  /** Advance the clock by real elapsed time. Called every animation frame. */
  tick(now) {
    if (!this.running || this.paused) return;
    const dt = Math.min(0.25, (now - this.lastTickAt) / 1000);
    this.lastTickAt = now;
    this.timeLeft -= dt;
    const whole = Math.ceil(this.timeLeft);
    if (whole !== this.lastWholeSecond) {
      this.lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) this.cb.onTickSecond(whole);
    }
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.running = false;
      this.cb.onTimeout(this.level, this.levelIndex);
    }
  }

  /** A click landed on an unfound difference. */
  registerFind(def) {
    if (!this.running || this.paused) return null;
    const points = this.stats.pointsForFind();
    this.stats.registerHit(points);
    this.diffSet.markFound(def.id);
    const remaining = this.diffSet.remaining;
    this.cb.onFind(def, points, this.stats.currentCombo, remaining);
    if (this.diffSet.complete) {
      this.completeLevel();
    }
    return points;
  }

  /** A click landed on nothing. */
  registerMiss() {
    if (!this.running || this.paused) return;
    this.stats.registerMiss();
    this.missesThisLevel += 1;
    this.timeLeft = Math.max(0, this.timeLeft - MISS_TIME_PENALTY);
    this.cb.onMiss(this.timeLeft);
    if (this.timeLeft <= 0) {
      this.running = false;
      this.cb.onTimeout(this.level, this.levelIndex);
    }
  }

  registerHint(cost) {
    this.stats.registerHint(cost);
    this.cb.onHint(cost);
  }

  completeLevel() {
    this.running = false;
    const timeBonus = Math.round(this.timeLeft) * TIME_BONUS_PER_SECOND;
    this.stats.addTimeBonus(timeBonus);
    const stars = this.stats.starsForLevel(this.timeLeft, this.level.parSeconds, this.missesThisLevel);
    this.stats.finishLevel(this.missesThisLevel);
    this.cb.onLevelComplete(this.level, this.levelIndex, {
      timeBonus,
      stars,
      misses: this.missesThisLevel,
      secondsLeft: Math.round(this.timeLeft),
      totalScore: this.stats.score,
    });
  }

  hasNextLevel() {
    return this.levelIndex + 1 < this.totalLevels;
  }

  nextLevel() {
    this.startLevel(this.levelIndex + 1);
  }

  retryLevel() {
    this.startLevel(this.levelIndex);
  }

  /** The whole run is over: all five levels cleared. */
  finishRun() {
    return this.stats.summary();
  }
}

/** Points text for a find, e.g. "+200" or "+300 ×3 combo". */
export function findPointsText(points, combo) {
  if (combo >= 2) return '+' + points + '  ·  combo ×' + combo;
  return '+' + points;
}
