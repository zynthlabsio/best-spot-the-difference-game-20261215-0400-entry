/* renderer.js — draws both picture panels every frame.
   The left panel is the original scene; the right panel is the same scene
   with every difference applied. Found markers, hint pulses, miss marks,
   particles and the magnifier are layered on top. A static offscreen render
   of each scene is cached per level so the animation loop only repaints
   overlays, not the whole painting, sixty times a second. */

import { drawHarbor } from './scene-harbor.js';
import { drawMarket } from './scene-market.js';
import { drawLibrary } from './scene-library.js';
import { drawGarden } from './scene-garden.js';
import { drawAttic } from './scene-attic.js';
import { SCENE_WIDTH, SCENE_HEIGHT } from './scenes-data.js';
import { drawFoundMarker, drawHintPulse, drawMissMark, drawMagnifier } from './differences.js';
import { ParticleLayer } from './particles.js';
import { easeOutBack } from './rng.js';

const SCENE_DRAWERS = {
  harbor: drawHarbor,
  market: drawMarket,
  library: drawLibrary,
  garden: drawGarden,
  attic: drawAttic,
};

export class Renderer {
  constructor(leftCanvas, rightCanvas) {
    this.left = leftCanvas;
    this.right = rightCanvas;
    this.leftCtx = leftCanvas.getContext('2d');
    this.rightCtx = rightCanvas.getContext('2d');
    this.width = SCENE_WIDTH;
    this.height = SCENE_HEIGHT;
    this.leftStatic = null;
    this.rightStatic = null;
    this.leftParticles = new ParticleLayer();
    this.rightParticles = new ParticleLayer();
    this.markers = [];
    this.misses = [];
    this.hintDef = null;
    this.zoom = null;
    this.levelId = null;
    this.time = 0;
  }

  /** Render a level's two static scenes into offscreen canvases. */
  buildLevel(level) {
    this.levelId = level.id;
    const drawer = SCENE_DRAWERS[level.id];
    this.leftStatic = document.createElement('canvas');
    this.leftStatic.width = this.width;
    this.leftStatic.height = this.height;
    drawer(this.leftStatic.getContext('2d'), new Set());
    this.rightStatic = document.createElement('canvas');
    this.rightStatic.width = this.width;
    this.rightStatic.height = this.height;
    const applied = new Set(level.diffs.map((d) => d.id));
    drawer(this.rightStatic.getContext('2d'), applied);
    this.leftParticles.clear();
    this.rightParticles.clear();
    this.markers = [];
    this.misses = [];
    this.hintDef = null;
    this.zoom = null;
  }

  /** Register a found marker on both panels. */
  addMarker(def) {
    this.markers.push({ def, born: performance.now() });
    this.leftParticles.burst(def.x, def.y, 14, '#ffd166');
    this.rightParticles.burst(def.x, def.y, 14, '#ffd166');
    this.leftParticles.ring(def.x, def.y, '#ffd166');
    this.rightParticles.ring(def.x, def.y, '#ffd166');
  }

  /** Register a miss mark on the panel that was clicked. */
  addMiss(panel, x, y) {
    this.misses.push({ panel, x, y, born: performance.now() });
    if (panel === 'left') this.leftParticles.missCross(x, y);
    else this.rightParticles.missCross(x, y);
  }

  setHint(def) {
    this.hintDef = def;
  }

  clearHint() {
    this.hintDef = null;
  }

  setZoom(zoom) {
    this.zoom = zoom;
  }

  clearZoom() {
    this.zoom = null;
  }

  /** Level-clear embers rising from both panels. */
  celebrate() {
    this.leftParticles.embers(this.width / 2, this.height - 30, 40);
    this.rightParticles.embers(this.width / 2, this.height - 30, 40);
  }

  update(dt) {
    this.time += dt;
    this.leftParticles.update(dt);
    this.rightParticles.update(dt);
    const now = performance.now();
    this.misses = this.misses.filter((m) => now - m.born < 700);
  }

  draw(now) {
    this.drawPanel(this.leftCtx, this.leftStatic, this.leftParticles, 'left', now);
    this.drawPanel(this.rightCtx, this.rightStatic, this.rightParticles, 'right', now);
  }

  drawPanel(ctx, staticCanvas, particles, side, now) {
    ctx.save();
    ctx.clearRect(0, 0, this.width, this.height);
    if (staticCanvas) ctx.drawImage(staticCanvas, 0, 0);
    // Found markers on this panel.
    for (const marker of this.markers) {
      const age = (now - marker.born) / 450;
      const progress = easeOutBack(Math.min(1, age));
      drawFoundMarker(ctx, marker.def, progress, now);
    }
    // Hint pulse on this panel.
    if (this.hintDef) drawHintPulse(ctx, this.hintDef, now);
    // Miss marks on this panel.
    for (const miss of this.misses) {
      if (miss.panel !== side) continue;
      const age = (now - miss.born) / 700;
      drawMissMark(ctx, miss.x, miss.y, age);
    }
    particles.draw(ctx);
    // Magnifier, drawn last so it sits above everything.
    if (this.zoom && this.zoom.panel === side && staticCanvas) {
      drawMagnifier(ctx, staticCanvas, this.zoom.x, this.zoom.y, 56, 2.2);
    }
    ctx.restore();
  }
}
