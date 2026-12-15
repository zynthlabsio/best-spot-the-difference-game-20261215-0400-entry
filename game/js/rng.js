/* rng.js — deterministic seeded random numbers.
   Every scene is drawn from a fixed seed, so the two picture panels always
   agree except for the differences the level deliberately changes. The same
   seed replays the same sky, the same waves, the same crowd of details. */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A small stateful RNG with the helpers scene painters actually reach for. */
export class SeededRng {
  constructor(seed) {
    this.seed = seed >>> 0;
    this.next = mulberry32(this.seed);
  }

  /** Float in [0, 1). */
  float() {
    return this.next();
  }

  /** Float in [min, max). */
  range(min, max) {
    return min + this.next() * (max - min);
  }

  /** Integer in [min, max] inclusive. */
  int(min, max) {
    return Math.floor(this.range(min, max + 1));
  }

  /** True with probability p (0..1). */
  chance(p) {
    return this.next() < p;
  }

  /** Pick one element from an array. */
  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }

  /** Pick n distinct elements from an array, in random order. */
  pickMany(list, n) {
    const copy = list.slice();
    const out = [];
    while (copy.length > 0 && out.length < n) {
      const i = Math.floor(this.next() * copy.length);
      out.push(copy.splice(i, 1)[0]);
    }
    return out;
  }

  /** Shuffle a copy of an array (Fisher-Yates). */
  shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(this.next() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  /** Gaussian-ish value in [-1, 1] from three averaged uniforms. */
  bell() {
    return (this.next() + this.next() + this.next()) / 1.5 - 1;
  }

  /** A fresh child RNG seeded from this one, for one self-contained detail. */
  fork(salt) {
    return new SeededRng((this.seed ^ Math.imul(salt + 1, 2654435761)) >>> 0);
  }
}

/** Hash a short string into a stable 32-bit seed (FNV-1a). */
export function seedFromString(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Clamp a number into [min, max]. */
export function clamp(value, min, max) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/** Linear interpolation between a and b. */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Ease-out cubic, for marker and pop animations. */
export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/** Ease-out elastic, for the found-ring snap. */
export function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/** Distance between two points. */
export function distance(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Format seconds as M:SS. */
export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return m + ':' + (rest < 10 ? '0' : '') + rest;
}

/** Format a score with thousands separators. */
export function formatScore(score) {
  return String(Math.max(0, Math.round(score))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
