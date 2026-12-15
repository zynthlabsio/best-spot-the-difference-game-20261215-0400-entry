/* hud.js — everything outside the two pictures: score, combo, timer,
   found-strip, level dots, toasts and combo pops. The HUD is DOM so its
   text stays crisp at any zoom; the canvases stay purely pictorial. */

import { formatScore, formatTime } from './rng.js';

export class Hud {
  constructor() {
    this.scoreValue = document.getElementById('score-value');
    this.comboValue = document.getElementById('combo-value');
    this.bestValue = document.getElementById('best-value');
    this.levelName = document.getElementById('level-name');
    this.levelSub = document.getElementById('level-sub');
    this.levelDots = document.getElementById('level-dots');
    this.timerText = document.getElementById('timer-text');
    this.timerFill = document.getElementById('timer-fill');
    this.foundCount = document.getElementById('found-count');
    this.totalCount = document.getElementById('total-count');
    this.remainingCount = document.getElementById('remaining-count');
    this.foundList = document.getElementById('found-list');
    this.hintSub = document.getElementById('hint-sub');
    this.zoomSub = document.getElementById('zoom-sub');
    this.soundSub = document.getElementById('sound-sub');
    this.accuracyLine = document.getElementById('accuracy-line');
    this.toast = document.getElementById('toast');
    this.comboPop = document.getElementById('combo-pop');
    this.leftHint = document.getElementById('left-hint');
    this.rightHint = document.getElementById('right-hint');
    this.toastTimer = null;
    this.popTimer = null;
    this.lastScore = 0;
  }

  setScore(score) {
    this.scoreValue.textContent = formatScore(score);
    if (score > this.lastScore) {
      this.scoreValue.parentElement.classList.remove('bump');
      void this.scoreValue.parentElement.offsetWidth;
      this.scoreValue.parentElement.classList.add('bump');
    }
    this.lastScore = score;
  }

  setBest(best) {
    this.bestValue.textContent = formatScore(best);
  }

  setCombo(multiplier, streak) {
    this.comboValue.textContent = '×' + multiplier;
    this.comboValue.parentElement.style.opacity = streak >= 2 ? '1' : '0.75';
  }

  setLevel(level, index, totalLevels, cleared) {
    this.levelName.textContent = level.name;
    this.levelSub.textContent = level.sub;
    this.levelDots.innerHTML = '';
    for (let i = 0; i < totalLevels; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'level-dot' + (i < cleared ? ' done' : i === index ? ' now' : '');
      dot.title = 'Level ' + (i + 1);
      this.levelDots.appendChild(dot);
    }
  }

  setTimer(secondsLeft, totalSeconds) {
    this.timerText.textContent = formatTime(secondsLeft);
    const frac = Math.max(0, Math.min(1, secondsLeft / totalSeconds));
    this.timerFill.style.width = (frac * 100).toFixed(1) + '%';
    this.timerFill.classList.toggle('low', secondsLeft <= 30 && secondsLeft > 10);
    this.timerFill.classList.toggle('critical', secondsLeft <= 10);
    this.timerText.style.color = secondsLeft <= 10 ? '#ff6b81' : '';
  }

  setCounts(found, total) {
    this.foundCount.textContent = String(found);
    this.totalCount.textContent = String(total);
    this.remainingCount.textContent = String(total - found);
  }

  /** Rebuild the found strip: named chips for finds, dashed slots for the rest. */
  setFoundList(foundDefs, total) {
    this.foundList.innerHTML = '';
    for (const def of foundDefs) {
      const li = document.createElement('li');
      li.textContent = '✓ ' + def.name;
      this.foundList.appendChild(li);
    }
    const remaining = total - foundDefs.length;
    for (let i = 0; i < remaining; i += 1) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = '?';
      this.foundList.appendChild(li);
    }
  }

  setHintLabel(text) {
    this.hintSub.textContent = text;
  }

  setZoomLabel(on) {
    this.zoomSub.textContent = on ? 'magnifier on' : 'magnifier off';
  }

  setSoundLabel(on) {
    this.soundSub.textContent = on ? 'on' : 'muted';
  }

  setAccuracy(text) {
    this.accuracyLine.textContent = text;
  }

  setPanelHints(left, right) {
    this.leftHint.textContent = left;
    this.rightHint.textContent = right;
  }

  showToast(message, ms) {
    this.toast.textContent = message;
    this.toast.classList.add('show');
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toast.classList.remove('show');
    }, ms || 2600);
  }

  hideToast() {
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toast.classList.remove('show');
  }

  showComboPop(text) {
    this.comboPop.textContent = text;
    this.comboPop.classList.add('show');
    if (this.popTimer) window.clearTimeout(this.popTimer);
    this.popTimer = window.setTimeout(() => {
      this.comboPop.classList.remove('show');
    }, 750);
  }

  /** Flash a panel's border red on a miss. */
  shakePanel(panel) {
    const el = panel === 'left'
      ? document.getElementById('panel-left-wrap')
      : document.getElementById('panel-right-wrap');
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }
}
