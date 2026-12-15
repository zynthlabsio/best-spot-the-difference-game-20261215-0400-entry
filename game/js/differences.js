/* differences.js — the difference registry and hit testing.
   A level's differences live in scenes-data.js; this module turns them into
   runtime state: which are found, which marker to draw, and whether a click
   lands on one. Hit testing uses the generous radius each difference
   declares, so a click on the feature itself always counts — the game tests
   eyes, not pixel-perfect aim. */

import { distance } from './rng.js';

export class DifferenceSet {
  constructor(level) {
    this.level = level;
    this.found = new Set();
    this.markedAt = new Map();
    this.hintPulse = null;
  }

  get total() {
    return this.level.diffs.length;
  }

  get foundCount() {
    return this.found.size;
  }

  get remaining() {
    return this.total - this.found.size;
  }

  get complete() {
    return this.found.size >= this.total;
  }

  isFound(id) {
    return this.found.has(id);
  }

  /** All difference ids, for the right panel to render changed. */
  appliedIds() {
    return new Set(this.level.diffs.map((d) => d.id));
  }

  /** Mark a difference found now; returns the definition or null. */
  markFound(id, when) {
    const def = this.level.diffs.find((d) => d.id === id);
    if (!def || this.found.has(id)) return null;
    this.found.add(id);
    this.markedAt.set(id, when || Date.now());
    return def;
  }

  /** The nearest unfound difference within its radius of (x, y), or null. */
  hitTest(x, y) {
    let best = null;
    let bestDist = Infinity;
    for (const def of this.level.diffs) {
      if (this.found.has(def.id)) continue;
      const d = distance(x, y, def.x, def.y);
      if (d <= def.r && d < bestDist) {
        best = def;
        bestDist = d;
      }
    }
    return best;
  }

  /** The nearest unfound difference to a point, regardless of radius. */
  nearestUnfound(x, y) {
    let best = null;
    let bestDist = Infinity;
    for (const def of this.level.diffs) {
      if (this.found.has(def.id)) continue;
      const d = distance(x, y, def.x, def.y);
      if (d < bestDist) {
        best = def;
        bestDist = d;
      }
    }
    return best;
  }

  /** The unfound difference farthest from every found one — the hint target. */
  hintTarget() {
    const unfound = this.level.diffs.filter((d) => !this.found.has(d.id));
    if (unfound.length === 0) return null;
    if (this.found.size === 0) return unfound[Math.floor(unfound.length / 2)];
    let best = null;
    let bestScore = -Infinity;
    for (const def of unfound) {
      let minDist = Infinity;
      for (const id of this.found) {
        const f = this.level.diffs.find((d) => d.id === id);
        minDist = Math.min(minDist, distance(def.x, def.y, f.x, f.y));
      }
      if (minDist > bestScore) {
        bestScore = minDist;
        best = def;
      }
    }
    return best;
  }

  foundList() {
    return this.level.diffs.filter((d) => this.found.has(d.id));
  }

  remainingList() {
    return this.level.diffs.filter((d) => !this.found.has(d.id));
  }
}

/* ---------- markers: the satisfying ring on every find ---------- */

/** Draw a found marker: gold ring + check + soft glow. `progress` 0..1 animates in. */
export function drawFoundMarker(ctx, def, progress, now) {
  const t = Math.min(1, Math.max(0, progress));
  const scale = 0.6 + 0.4 * t;
  const r = def.r * scale;
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.75 * t;
  // Glow.
  const glow = ctx.createRadialGradient(def.x, def.y, 2, def.x, def.y, r + 12);
  glow.addColorStop(0, 'rgba(255, 209, 102, 0.5)');
  glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(def.x - r - 12, def.y - r - 12, (r + 12) * 2, (r + 12) * 2);
  // Ring.
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(def.x, def.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(36, 26, 51, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(def.x, def.y, r + 3.5, 0, Math.PI * 2);
  ctx.stroke();
  // Check mark.
  const c = r * 0.45;
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(def.x - c, def.y);
  ctx.lineTo(def.x - c * 0.25, def.y + c * 0.8);
  ctx.lineTo(def.x + c * 1.1, def.y - c * 0.8);
  ctx.stroke();
  ctx.restore();
}

/** Draw a pulsing hint ring around a difference the player has not found. */
export function drawHintPulse(ctx, def, now) {
  const phase = (now % 1200) / 1200;
  const r = def.r + 4 + Math.sin(phase * Math.PI * 2) * 5;
  ctx.save();
  ctx.globalAlpha = 0.55 + 0.35 * Math.sin(phase * Math.PI * 2);
  ctx.strokeStyle = '#4fd1c5';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(def.x, def.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#4fd1c5';
  ctx.font = 'bold 11px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOOK HERE', def.x, def.y - r - 8);
  ctx.restore();
}

/** Draw a red X where a wrong click landed, fading with `progress` 0..1. */
export function drawMissMark(ctx, x, y, progress) {
  const t = Math.min(1, Math.max(0, progress));
  const s = 10 * (1 - t * 0.4);
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.strokeStyle = '#ff6b81';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s);
  ctx.lineTo(x - s, y + s);
  ctx.stroke();
  ctx.restore();
}

/** Draw the magnifier lens: a zoomed circle of the scene around the cursor. */
export function drawMagnifier(ctx, sourceCanvas, cx, cy, radius, zoom) {
  const r = radius;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  const sw = (r * 2) / zoom;
  const sh = (r * 2) / zoom;
  ctx.drawImage(sourceCanvas, cx - sw / 2, cy - sh / 2, sw, sh, cx - r, cy - r, r * 2, r * 2);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.restore();
}
