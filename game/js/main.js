/* main.js — Lantern Lane bootstrap and game wiring.
   This is the only module that knows about all the others: it builds the
   renderer, the level runner, the hint system, the screens and the input
   handler, then runs the animation loop. Game rules live in levels.js,
   pictures live in the scene files, and this file only connects them. */

import { Renderer } from './renderer.js';
import { Hud } from './hud.js';
import { LevelRunner, findPointsText } from './levels.js';
import { HintSystem, HINT_COST } from './hints.js';
import { Screens } from './screens.js';
import { InputHandler } from './input.js';
import { Tutorial } from './tutorial.js';
import { sounds } from './audio.js';
import { save, recordRun, setSoundOn, unlockLevel } from './storage.js';
import { LEVELS, getLevel } from './scenes-data.js';
import { shotFromUrl, applyShot } from './shots.js';

const leftCanvas = document.getElementById('panel-left');
const rightCanvas = document.getElementById('panel-right');

class Game {
  constructor() {
    this.renderer = new Renderer(leftCanvas, rightCanvas);
    this.hud = new Hud();
    this.hints = new HintSystem();
    this.tutorial = new Tutorial((msg, ms) => this.hud.showToast(msg, ms));
    this.mode = 'title';
    this.zoomOn = false;
    this.soundOn = save.soundOn;
    this.runRecorded = false;
    this.firstLevelSeen = false;
    this.pendingComplete = null;

    this.runner = new LevelRunner({
      onLevelStart: (level, index) => this.onLevelStart(level, index),
      onFind: (def, points, combo, remaining) => this.onFind(def, points, combo, remaining),
      onMiss: (timeLeft) => this.onMiss(timeLeft),
      onHint: () => this.onHintUsed(),
      onTickSecond: (whole) => this.onTickSecond(whole),
      onPause: (paused) => this.onPauseChanged(paused),
      onLevelComplete: (level, index, result) => this.onLevelComplete(level, index, result),
      onTimeout: (level, index) => this.onTimeout(level, index),
    });

    this.screens = new Screens({
      onAction: (action, level) => this.onOverlayAction(action, level),
    });

    this.input = new InputHandler({
      onPanelClick: (panel, x, y) => this.onPanelClick(panel, x, y),
      onPointerMove: (panel, x, y) => this.onPointerMove(panel, x, y),
      onPointerLeave: (panel) => this.onPointerLeave(panel),
      onHintKey: () => this.useHint(),
      onZoomKey: (on) => this.setZoom(on),
      onSoundKey: () => this.toggleSound(),
      onPauseKey: () => this.onPauseKey(),
      onRestartKey: () => this.onRestartKey(),
      onLevelKey: (index) => this.onLevelKey(index),
      onEnterKey: () => this.onEnterKey(),
    });
  }

  start() {
    this.input.bind(leftCanvas, rightCanvas);
    this.bindButtons();
    this.hud.setBest(save.bestScore);
    this.hud.setSoundLabel(this.soundOn);
    sounds.setEnabled(this.soundOn);
    this.screens.showTitle();
    this.mode = 'title';
    // First render: a quiet harbor behind the title card.
    this.renderer.buildLevel(getLevel(0));
    this.hud.setLevel(getLevel(0), 0, LEVELS.length, 0);
    this.hud.setCounts(0, getLevel(0).diffs.length);
    this.hud.setFoundList([], getLevel(0).diffs.length);
    this.hud.setTimer(getLevel(0).timeLimit, getLevel(0).timeLimit);
    // Screenshot staging (?shot=cover|play|garden|win) — see shots.js.
    const shot = shotFromUrl();
    if (shot) {
      applyShot(this, shot);
    }
    window.requestAnimationFrame((now) => this.frame(now));
  }

  bindButtons() {
    document.getElementById('btn-hint').addEventListener('click', () => this.useHint());
    document.getElementById('btn-zoom').addEventListener('click', () => this.setZoom(!this.zoomOn));
    document.getElementById('btn-sound').addEventListener('click', () => this.toggleSound());
    document.getElementById('btn-pause').addEventListener('click', () => this.onPauseKey());
    document.getElementById('btn-restart').addEventListener('click', () => this.onRestartKey());
  }

  /* ---------- animation loop ---------- */

  frame(now) {
    const dt = Math.min(0.1, (now - (this.lastFrameAt || now)) / 1000);
    this.lastFrameAt = now;
    if (this.mode === 'playing') {
      this.runner.tick(now);
      this.hud.setTimer(this.runner.timeLeft, this.runner.level.timeLimit);
      if (this.tutorial.active) {
        const elapsed = this.runner.level.timeLimit - this.runner.timeLeft;
        this.tutorial.tick(Math.floor(elapsed));
      }
    }
    this.renderer.update(dt);
    // Hint pulse expiry.
    const hintTarget = this.hints.currentTarget();
    if (hintTarget) this.renderer.setHint(hintTarget);
    else if (this.renderer.hintDef) this.renderer.clearHint();
    this.renderer.draw(now);
    window.requestAnimationFrame((t) => this.frame(t));
  }

  /* ---------- level lifecycle ---------- */

  onLevelStart(level, index) {
    this.mode = 'playing';
    this.runRecorded = false;
    this.renderer.buildLevel(level);
    this.hints.reset(index);
    this.hud.setLevel(level, index, LEVELS.length, this.clearedCount());
    this.hud.setCounts(0, level.diffs.length);
    this.hud.setFoundList([], level.diffs.length);
    this.hud.setHintLabel(this.hints.label());
    this.hud.setScore(this.runner.stats.score);
    this.hud.setCombo(1, 0);
    this.hud.setAccuracy(this.runner.stats.accuracyLine());
    this.hud.setTimer(level.timeLimit, level.timeLimit);
    this.hud.setPanelHints('Click a difference on either picture', 'Differences hide in the details');
    this.screens.hide();
    sounds.playPageTurn();
    if (index === 0 && !this.firstLevelSeen) {
      this.firstLevelSeen = true;
      this.tutorial.start();
    } else {
      this.tutorial.stop();
    }
  }

  clearedCount() {
    return this.runner.stats.levelsCleared;
  }

  onFind(def, points, combo, remaining) {
    this.renderer.addMarker(def);
    if (this.hints.activeDef && this.hints.activeDef.id === def.id) {
      this.hints.clear();
      this.renderer.clearHint();
    }
    const mult = this.runner.stats.comboMultiplier();
    this.hud.setScore(this.runner.stats.score);
    this.hud.setCombo(mult, combo);
    this.hud.setCounts(this.runner.diffSet.foundCount, this.runner.diffSet.total);
    this.hud.setFoundList(this.runner.diffSet.foundList(), this.runner.diffSet.total);
    this.hud.setAccuracy(this.runner.stats.accuracyLine());
    sounds.playFound(combo);
    if (combo >= 3) this.hud.showComboPop('COMBO ×' + combo + '!');
    this.hud.showToast('✓ ' + def.name + ' — ' + findPointsText(points, combo) +
      (remaining > 0 ? ' · ' + remaining + ' to go' : ''), 2200);
    this.hud.setPanelHints('Nice catch — ' + def.clue, 'Keep looking…');
  }

  onMiss(timeLeft) {
    this.renderer.addMiss(this.lastPanel || 'left', this.lastX || 0, this.lastY || 0);
    this.hud.shakePanel(this.lastPanel || 'left');
    this.hud.setCombo(1, 0);
    this.hud.setAccuracy(this.runner.stats.accuracyLine());
    sounds.playMiss();
    this.hud.showToast('Not a difference — 3 seconds lost', 1800);
  }

  onHintUsed() {
    this.hud.setScore(this.runner.stats.score);
    this.hud.setHintLabel(this.hints.label());
  }

  onTickSecond(whole) {
    sounds.playTick();
  }

  onPauseChanged(paused) {
    if (paused) {
      this.mode = 'paused';
      const level = this.runner.level;
      this.screens.showPause(level, this.runner.diffSet.foundCount, this.runner.diffSet.total, this.runner.stats.score);
    } else {
      this.mode = 'playing';
      this.screens.hide();
    }
  }

  onLevelComplete(level, index, result) {
    this.mode = 'complete';
    this.renderer.celebrate();
    sounds.playLevelComplete();
    unlockLevel(index + 1);
    const summary = this.runner.stats.summary();
    this.hud.setBest(Math.max(save.bestScore, summary.score));
    this.pendingComplete = { level, index, result, summary };
    window.setTimeout(() => {
      if (this.mode !== 'complete') return;
      this.screens.showLevelComplete(level, index, result, summary);
    }, 900);
  }

  onTimeout(level, index) {
    this.mode = 'timeout';
    sounds.playTimeout();
    this.recordRunOnce();
    this.screens.showTimeout(level, index, this.runner.diffSet.foundCount, this.runner.diffSet.total);
  }

  recordRunOnce() {
    if (this.runRecorded) return;
    this.runRecorded = true;
    recordRun(this.runner.stats.summary());
    this.hud.setBest(save.bestScore);
  }

  /* ---------- player input ---------- */

  onPanelClick(panel, x, y) {
    if (this.mode !== 'playing') return;
    this.lastPanel = panel;
    this.lastX = x;
    this.lastY = y;
    const hit = this.runner.diffSet.hitTest(x, y);
    if (hit) this.runner.registerFind(hit);
    else this.runner.registerMiss();
  }

  onPointerMove(panel, x, y) {
    if (!this.zoomOn || this.mode !== 'playing') {
      if (this.renderer.zoom) this.renderer.clearZoom();
      return;
    }
    this.renderer.setZoom({ panel, x, y });
  }

  onPointerLeave(panel) {
    if (this.renderer.zoom && this.renderer.zoom.panel === panel) {
      this.renderer.clearZoom();
    }
  }

  useHint() {
    if (this.mode !== 'playing') return;
    const res = this.hints.use(this.runner.diffSet);
    if (!res.ok) {
      const msg = res.reason === 'no-hints' ? 'Out of hints for this level'
        : res.reason === 'cooldown' ? 'Hint recharging…'
        : 'Nothing left to hint at';
      this.hud.showToast(msg, 1800);
      return;
    }
    this.runner.registerHint(HINT_COST);
    sounds.playHint();
    this.renderer.setHint(res.target);
    this.hud.showToast('Hint: look near the ' + res.target.name.toLowerCase() + '…', 3000);
  }

  setZoom(on) {
    this.zoomOn = on;
    this.input.setZoom(on);
    this.hud.setZoomLabel(on);
    document.getElementById('btn-zoom').classList.toggle('active', on);
    if (!on) this.renderer.clearZoom();
    else this.hud.showToast('Magnifier on — hover a picture to zoom in', 2000);
  }

  toggleSound() {
    this.soundOn = !this.soundOn;
    sounds.setEnabled(this.soundOn);
    setSoundOn(this.soundOn);
    this.hud.setSoundLabel(this.soundOn);
    if (this.soundOn) sounds.playClick();
  }

  onPauseKey() {
    if (this.mode === 'playing') this.runner.pause();
    else if (this.mode === 'paused') this.runner.resume();
  }

  onRestartKey() {
    if (this.mode === 'playing' || this.mode === 'paused') {
      this.runner.retryLevel();
    }
  }

  onLevelKey(index) {
    if (this.mode !== 'title' && this.mode !== 'playing') return;
    if (index + 1 > save.unlocked) {
      this.hud.showToast('Level ' + (index + 1) + ' is still locked — clear level ' + index + ' first', 2400);
      return;
    }
    this.startAtLevel(index);
  }

  onEnterKey() {
    if (this.mode === 'title') this.startAtLevel(0);
    else if (this.mode === 'complete' && this.pendingComplete) {
      const { index } = this.pendingComplete;
      if (index + 1 < LEVELS.length) this.runner.nextLevel();
      else this.showVictory();
    }
  }

  startAtLevel(index) {
    this.runner.stats.reset();
    this.runner.startLevel(index);
  }

  showVictory() {
    const summary = this.runner.finishRun();
    const isNewBest = summary.score >= save.bestScore && summary.score > 0;
    this.recordRunOnce();
    this.mode = 'victory';
    this.renderer.celebrate();
    sounds.playVictory();
    if (isNewBest) sounds.playBest();
    this.screens.showVictory(summary, isNewBest);
  }

  /* ---------- overlay actions ---------- */

  onOverlayAction(action, level) {
    sounds.playClick();
    switch (action) {
      case 'play':
        this.startAtLevel(0);
        break;
      case 'play-level':
        if (level !== null && level + 1 <= save.unlocked) this.startAtLevel(level);
        break;
      case 'how':
        this.screens.showHowScoring();
        break;
      case 'title':
        this.mode = 'title';
        this.runner.running = false;
        this.screens.showTitle();
        break;
      case 'resume':
        this.runner.resume();
        break;
      case 'restart-level':
      case 'retry-level':
      case 'replay-level':
        this.runner.retryLevel();
        break;
      case 'next-level':
        this.runner.nextLevel();
        break;
      case 'victory':
        this.showVictory();
        break;
      default:
        break;
    }
  }

  /* ---------- screenshot staging (shots.js) ---------- */

  stageLevel(index) {
    this.runner.stats.reset();
    this.runner.startLevel(index);
    this.runner.paused = true;
    this.mode = 'playing';
    this.screens.hide();
  }

  stageFound(id) {
    const def = this.runner.diffSet.level.diffs.find((d) => d.id === id);
    if (!def) return;
    this.runner.diffSet.markFound(id, Date.now() - 60000);
    const marker = this.renderer.markers.find((m) => m.def.id === id);
    if (!marker) {
      this.renderer.markers.push({ def, born: performance.now() - 1000 });
    }
    this.runner.stats.hits += 1;
    this.runner.stats.clicks += 1;
    this.runner.stats.found += 1;
    this.hud.setCounts(this.runner.diffSet.foundCount, this.runner.diffSet.total);
    this.hud.setFoundList(this.runner.diffSet.foundList(), this.runner.diffSet.total);
  }

  stageHint(id) {
    const def = this.runner.diffSet.level.diffs.find((d) => d.id === id);
    if (!def) return;
    this.hints.activeDef = def;
    this.hints.activeUntil = performance.now() + 600000;
    this.renderer.setHint(def);
  }

  stageScore(score, combo) {
    this.runner.stats.score = score;
    this.runner.stats.currentCombo = combo;
    this.runner.stats.bestCombo = Math.max(this.runner.stats.bestCombo, combo);
    this.hud.setScore(score);
    this.hud.setCombo(combo >= 3 ? 2 : combo >= 2 ? 1.5 : 1, combo);
  }

  stageTimer(seconds) {
    this.runner.timeLeft = seconds;
    this.hud.setTimer(seconds, this.runner.level.timeLimit);
  }

  stageLevelComplete() {
    const level = this.runner.level;
    const index = this.runner.levelIndex;
    const result = {
      timeBonus: Math.round(this.runner.timeLeft) * 5,
      stars: 3,
      misses: 0,
      secondsLeft: Math.round(this.runner.timeLeft),
      totalScore: this.runner.stats.score,
    };
    const summary = this.runner.stats.summary();
    summary.accuracy = 92;
    this.mode = 'complete';
    this.renderer.celebrate();
    this.screens.showLevelComplete(level, index, result, summary);
  }
}

const game = new Game();
game.start();
