/* hints.js — the hint system.
   Three hints per level. A hint costs 50 points and pulses a teal ring
   around the hardest remaining difference for six seconds. Hints never
   mark a difference found — the player still has to click it — and the
   hint target is always the unfound difference farthest from the ones
   already found, so a hint genuinely helps instead of pointing at the
   obvious one next door. */

export const HINTS_PER_LEVEL = 3;
export const HINT_COST = 50;
export const HINT_DURATION_MS = 6000;
export const HINT_COOLDOWN_MS = 2500;

export class HintSystem {
  constructor() {
    this.reset(0);
  }

  reset(levelIndex) {
    this.levelIndex = levelIndex;
    this.remaining = HINTS_PER_LEVEL;
    this.activeUntil = 0;
    this.activeDef = null;
    this.cooldownUntil = 0;
    this.usedThisLevel = 0;
  }

  get canUse() {
    const now = performance.now();
    return this.remaining > 0 && now >= this.cooldownUntil;
  }

  get isActive() {
    return this.activeDef !== null && performance.now() < this.activeUntil;
  }

  /** Spend a hint. Returns the targeted difference, or null if unavailable. */
  use(differenceSet) {
    const now = performance.now();
    if (this.remaining <= 0) return { ok: false, reason: 'no-hints' };
    if (now < this.cooldownUntil) return { ok: false, reason: 'cooldown' };
    const target = differenceSet.hintTarget();
    if (!target) return { ok: false, reason: 'nothing-left' };
    this.remaining -= 1;
    this.usedThisLevel += 1;
    this.activeDef = target;
    this.activeUntil = now + HINT_DURATION_MS;
    this.cooldownUntil = now + HINT_COOLDOWN_MS;
    return { ok: true, target, remaining: this.remaining };
  }

  /** Clear the pulse early, e.g. when the hinted difference is found. */
  clear() {
    this.activeDef = null;
    this.activeUntil = 0;
  }

  /** The difference currently pulsing, or null once expired. */
  currentTarget() {
    if (!this.activeDef) return null;
    if (performance.now() >= this.activeUntil) {
      this.activeDef = null;
      return null;
    }
    return this.activeDef;
  }

  label() {
    if (this.remaining <= 0) return 'no hints left';
    return this.remaining + (this.remaining === 1 ? ' left' : ' left') + ' · −' + HINT_COST + ' pts';
  }
}
