/* stats.js — run statistics: accuracy, streaks, per-level times.
   The game shows the player honest numbers (accuracy, misses, best combo)
   and feeds them back into scoring, so a careful hunter outscores a
   click-spammer. Nothing here leaves the browser. */

export class RunStats {
  constructor() {
    this.reset();
  }

  reset() {
    this.clicks = 0;
    this.hits = 0;
    this.misses = 0;
    this.hintsUsed = 0;
    this.bestCombo = 0;
    this.currentCombo = 0;
    this.found = 0;
    this.levelsCleared = 0;
    this.score = 0;
    this.startedAt = Date.now();
    this.levelTimes = [];
    this.levelStartedAt = Date.now();
    this.perfectLevels = 0;
  }

  startLevel() {
    this.levelStartedAt = Date.now();
  }

  finishLevel(missesInLevel) {
    const seconds = (Date.now() - this.levelStartedAt) / 1000;
    this.levelTimes.push(seconds);
    if (missesInLevel === 0) this.perfectLevels += 1;
    this.levelsCleared += 1;
  }

  registerHit(points) {
    this.clicks += 1;
    this.hits += 1;
    this.found += 1;
    this.currentCombo += 1;
    if (this.currentCombo > this.bestCombo) this.bestCombo = this.currentCombo;
    this.score += points;
  }

  registerMiss() {
    this.clicks += 1;
    this.misses += 1;
    this.currentCombo = 0;
  }

  registerHint(cost) {
    this.hintsUsed += 1;
    this.score = Math.max(0, this.score - cost);
  }

  addTimeBonus(points) {
    this.score += points;
  }

  accuracy() {
    if (this.clicks === 0) return 100;
    return Math.round((this.hits / this.clicks) * 100);
  }

  accuracyLine() {
    return 'Accuracy ' + this.accuracy() + '% · ' + this.misses +
      (this.misses === 1 ? ' miss' : ' misses');
  }

  comboMultiplier() {
    if (this.currentCombo >= 8) return 3;
    if (this.currentCombo >= 5) return 2.5;
    if (this.currentCombo >= 3) return 2;
    if (this.currentCombo >= 2) return 1.5;
    return 1;
  }

  /** Points for one find, before the time bonus. */
  pointsForFind() {
    return Math.round(100 * this.comboMultiplier());
  }

  /** Stars for a finished level: 3 for fast and flawless, 2 for solid, 1 for done. */
  starsForLevel(secondsLeft, parSeconds, missesInLevel) {
    if (missesInLevel === 0 && secondsLeft >= parSeconds * 0.35) return 3;
    if (missesInLevel <= 1 && secondsLeft >= parSeconds * 0.15) return 2;
    return 1;
  }

  summary() {
    return {
      score: this.score,
      found: this.found,
      clicks: this.clicks,
      hits: this.hits,
      misses: this.misses,
      hintsUsed: this.hintsUsed,
      bestCombo: this.bestCombo,
      levelsCleared: this.levelsCleared,
      accuracy: this.accuracy(),
      perfectLevels: this.perfectLevels,
      levelTimes: this.levelTimes.slice(),
    };
  }
}

/** Format a star rating as ★★★ / ☆ characters for the overlay. */
export function starsText(stars) {
  let out = '';
  for (let i = 0; i < 3; i += 1) out += i < stars ? '★' : '☆';
  return out;
}

/** A short encouraging line matched to the player's accuracy. */
export function accuracyPraise(accuracy, misses) {
  if (misses === 0) return 'Flawless eyes — not a single wasted click.';
  if (accuracy >= 90) return 'Eagle-eyed. Almost every click found something.';
  if (accuracy >= 70) return 'Sharp hunting. A few wild clicks, but the trail held.';
  if (accuracy >= 50) return 'Half the clicks landed. Slow down and study the scene.';
  return 'The lanterns forgive wild clicks — but the clock does not.';
}
