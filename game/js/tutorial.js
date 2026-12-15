/* tutorial.js — first-time coach marks.
   On the player's very first level, three short tips appear in sequence
   over the first half-minute: where to look, what a miss costs, and what
   the hint does. After that the coach retires — a returning player never
   sees a tip again. The tips are toasts; they never block a click. */

export class Tutorial {
  constructor(showToast) {
    this.showToast = showToast;
    this.tips = [
      { at: 2, text: '👀 Study both pictures — the differences are small but fair.' },
      { at: 12, text: 'A wrong click costs 3 seconds. Look twice, click once.' },
      { at: 22, text: 'Stuck? Press H for a hint — it points at the hardest one left.' },
    ];
    this.active = false;
    this.shown = new Set();
    this.levelSeconds = 0;
  }

  start() {
    this.active = true;
    this.shown = new Set();
    this.levelSeconds = 0;
  }

  stop() {
    this.active = false;
  }

  /** Called once a second while level 1 is running. */
  tick(secondsIntoLevel) {
    if (!this.active) return;
    this.levelSeconds = secondsIntoLevel;
    for (const tip of this.tips) {
      if (secondsIntoLevel >= tip.at && !this.shown.has(tip.at)) {
        this.shown.add(tip.at);
        this.showToast(tip.text, 4200);
      }
    }
    if (secondsIntoLevel > 30) this.active = false;
  }
}
