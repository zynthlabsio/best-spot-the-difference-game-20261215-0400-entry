/* screens.js — title, pause, level-complete, timeout and victory overlays.
   Overlays are plain DOM inside #overlay-card so they stay readable and
   clickable; the game canvas keeps running behind them (paused) for the
   level-clear embers. Every screen is built from data, never from a
   template string with game state baked in. */

import { LEVELS } from './scenes-data.js';
import { formatScore, formatTime } from './rng.js';
import { starsText, accuracyPraise } from './stats.js';
import { save, historyLine } from './storage.js';

export class Screens {
  constructor(callbacks) {
    this.cb = callbacks;
    this.overlay = document.getElementById('overlay');
    this.card = document.getElementById('overlay-card');
  }

  show() {
    this.overlay.classList.remove('hidden');
  }

  hide() {
    this.overlay.classList.add('hidden');
  }

  get visible() {
    return !this.overlay.classList.contains('hidden');
  }

  setContent(html) {
    this.card.innerHTML = html;
    this.wireButtons();
  }

  wireButtons() {
    const buttons = this.card.querySelectorAll('[data-action]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        const level = btn.getAttribute('data-level');
        this.cb.onAction(action, level === null ? null : Number(level));
      });
    });
  }

  showTitle() {
    const levels = LEVELS.map((level, i) => {
      const locked = i + 1 > save.unlocked;
      const done = i < save.bestLevel;
      const cls = 'level-pick' + (locked ? ' locked' : '') + (done ? ' done' : '');
      const label = locked ? '🔒 locked' : done ? '✓ cleared' : 'play';
      return '<button type="button" class="' + cls + '" data-action="play-level" data-level="' + i + '"' +
        (locked ? ' disabled' : '') + '><b>Level ' + (i + 1) + '</b>' + level.name +
        '<br>' + level.diffs.length + ' differences · ' + label + '</button>';
    }).join('');
    this.setContent(
      '<h2>Lantern <span class="accent">Lane</span></h2>' +
      '<p class="subtitle">Two pictures hang side by side in the lantern light. ' +
      'They look identical — they are not. Find every difference before the ' +
      'lanterns burn down.</p>' +
      '<div class="level-select">' + levels + '</div>' +
      '<div class="howto">' +
      '<b>How to play:</b> click a difference on either picture to mark it. ' +
      'A right click costs <b>3 seconds</b> and breaks your combo; a clean streak ' +
      'multiplies your points up to ×3. Press <span class="key">H</span> for a hint ' +
      '(−50 pts, 3 per level), <span class="key">Z</span> for the magnifier, ' +
      '<span class="key">P</span> to pause. Clear all five rooms to light the lane.' +
      '</div>' +
      '<div class="overlay-actions">' +
      '<button type="button" class="overlay-btn" data-action="play">▶&nbsp; Start the hunt</button>' +
      '<button type="button" class="overlay-btn ghost" data-action="how">How scoring works</button>' +
      '</div>' +
      '<p class="small-note">' + historyLine() + '<br>Best score: ' +
      formatScore(save.bestScore) + ' pts · Sound ' + (save.soundOn ? 'on' : 'off') +
      ' (M to toggle)</p>',
    );
    this.show();
  }

  showHowScoring() {
    this.setContent(
      '<h2>How <span class="accent">scoring</span> works</h2>' +
      '<p class="subtitle">Careful eyes beat fast fingers.</p>' +
      '<div class="howto">' +
      '· Each difference is worth <b>100 points</b>.<br>' +
      '· Finds in a row build a combo: ×1.5 at 2, ×2 at 3, ×2.5 at 5, ×3 at 8.<br>' +
      '· A wrong click costs <b>3 seconds</b> and resets the combo to ×1.<br>' +
      '· A hint costs <b>50 points</b> and pulses the hardest remaining difference.<br>' +
      '· Finishing a level banks <b>5 points per second</b> left on the clock.<br>' +
      '· Stars: 3 for fast and flawless, 2 for solid, 1 for simply done.<br>' +
      '· Your best score and unlocked levels are saved on this device.' +
      '</div>' +
      '<div class="overlay-actions">' +
      '<button type="button" class="overlay-btn" data-action="title">Back</button>' +
      '<button type="button" class="overlay-btn ghost" data-action="play">Start the hunt</button>' +
      '</div>',
    );
    this.show();
  }

  showPause(level, found, total, score) {
    this.setContent(
      '<h2>Paused</h2>' +
      '<p class="subtitle">' + level.name + ' — ' + found + ' of ' + total +
      ' differences found, ' + formatScore(score) + ' points so far.<br>' +
      'The lanterns wait. Take a breath.</p>' +
      '<div class="overlay-actions">' +
      '<button type="button" class="overlay-btn" data-action="resume">Resume</button>' +
      '<button type="button" class="overlay-btn ghost" data-action="restart-level">Restart level</button>' +
      '<button type="button" class="overlay-btn ghost" data-action="title">Quit to title</button>' +
      '</div>' +
      '<p class="small-note">Hint: ' + level.hint + '</p>',
    );
    this.show();
  }

  showLevelComplete(level, index, result, summary) {
    const hasNext = index + 1 < LEVELS.length;
    this.setContent(
      '<h2>Level <span class="accent">clear!</span></h2>' +
      '<div class="stars">' + starsText(result.stars) + '</div>' +
      '<p class="subtitle">' + level.name + ' — every difference found.</p>' +
      '<div class="big-stat">' +
      '<div class="stat"><span class="stat-label">TIME BONUS</span><span class="stat-value">+' + formatScore(result.timeBonus) + '</span></div>' +
      '<div class="stat"><span class="stat-label">TIME LEFT</span><span class="stat-value">' + formatTime(result.secondsLeft) + '</span></div>' +
      '<div class="stat"><span class="stat-label">MISSES</span><span class="stat-value">' + result.misses + '</span></div>' +
      '<div class="stat"><span class="stat-label">SCORE</span><span class="stat-value">' + formatScore(summary.score) + '</span></div>' +
      '</div>' +
      '<p class="small-note">' + accuracyPraise(summary.accuracy, summary.misses) + '</p>' +
      '<div class="overlay-actions">' +
      (hasNext
        ? '<button type="button" class="overlay-btn" data-action="next-level">Next level ▶</button>'
        : '<button type="button" class="overlay-btn" data-action="victory">See the results ▶</button>') +
      '<button type="button" class="overlay-btn ghost" data-action="replay-level">Replay this level</button>' +
      '<button type="button" class="overlay-btn ghost" data-action="title">Title screen</button>' +
      '</div>',
    );
    this.show();
  }

  showTimeout(level, index, found, total) {
    this.setContent(
      '<h2>The lanterns <span class="accent">burned out</span></h2>' +
      '<p class="subtitle">Time ran out in ' + level.name + ' with ' + found + ' of ' + total +
      ' differences found. ' + (total - found) + (total - found === 1 ? ' difference' : ' differences') +
      ' still hiding in the dark.</p>' +
      '<div class="overlay-actions">' +
      '<button type="button" class="overlay-btn" data-action="retry-level">Try again</button>' +
      '<button type="button" class="overlay-btn ghost" data-action="title">Title screen</button>' +
      '</div>' +
      '<p class="small-note">Hint: ' + level.hint + '</p>',
    );
    this.show();
  }

  showVictory(summary, isNewBest) {
    this.setContent(
      '<h2>The lane is <span class="accent">lit!</span></h2>' +
      '<div class="stars">' + starsText(3) + '</div>' +
      '<p class="subtitle">All five rooms cleared — every difference in Lantern Lane found. ' +
      'The keeper hangs your name by the gate.</p>' +
      '<div class="big-stat">' +
      '<div class="stat"><span class="stat-label">FINAL SCORE</span><span class="stat-value">' + formatScore(summary.score) + '</span></div>' +
      '<div class="stat"><span class="stat-label">FOUND</span><span class="stat-value">' + summary.found + '</span></div>' +
      '<div class="stat"><span class="stat-label">ACCURACY</span><span class="stat-value">' + summary.accuracy + '%</span></div>' +
      '<div class="stat"><span class="stat-label">BEST COMBO</span><span class="stat-value">×' + summary.bestCombo + '</span></div>' +
      '</div>' +
      '<p class="small-note">' + (isNewBest ? '★ New best score! ' : '') +
      accuracyPraise(summary.accuracy, summary.misses) +
      ' · ' + summary.perfectLevels + ' flawless ' + (summary.perfectLevels === 1 ? 'level' : 'levels') +
      ' · ' + summary.hintsUsed + ' hints used.</p>' +
      '<div class="overlay-actions">' +
      '<button type="button" class="overlay-btn" data-action="play">Play again</button>' +
      '<button type="button" class="overlay-btn ghost" data-action="title">Title screen</button>' +
      '</div>',
    );
    this.show();
  }
}
