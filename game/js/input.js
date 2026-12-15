/* input.js — mouse, touch and keyboard.
   Clicks on either picture are converted to scene coordinates (the canvas
   is drawn at 560x400 but displayed scaled) and handed to the game. The
   keyboard mirrors every button: H hint, Z zoom, M sound, P pause,
   R restart, 1–5 jump to a level. Nothing here decides game rules — it
   only translates gestures into game calls. */

import { SCENE_WIDTH, SCENE_HEIGHT } from './scenes-data.js';

export class InputHandler {
  constructor(callbacks) {
    this.cb = callbacks;
    this.zoomOn = false;
    this.lastPointer = { panel: null, x: 0, y: 0 };
    this.bound = false;
  }

  bind(leftCanvas, rightCanvas) {
    if (this.bound) return;
    this.bound = true;
    leftCanvas.addEventListener('pointerdown', (e) => this.onPointer(e, 'left', leftCanvas));
    rightCanvas.addEventListener('pointerdown', (e) => this.onPointer(e, 'right', rightCanvas));
    leftCanvas.addEventListener('pointermove', (e) => this.onMove(e, 'left', leftCanvas));
    rightCanvas.addEventListener('pointermove', (e) => this.onMove(e, 'right', rightCanvas));
    leftCanvas.addEventListener('pointerleave', () => this.onLeave('left'));
    rightCanvas.addEventListener('pointerleave', () => this.onLeave('right'));
    window.addEventListener('keydown', (e) => this.onKey(e));
    window.addEventListener('contextmenu', (e) => {
      if (e.target === leftCanvas || e.target === rightCanvas) e.preventDefault();
    });
  }

  /** Convert a pointer event to scene coordinates inside a canvas. */
  toSceneCoords(event, canvas) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * SCENE_WIDTH;
    const y = ((event.clientY - rect.top) / rect.height) * SCENE_HEIGHT;
    return { x, y, inside: x >= 0 && x <= SCENE_WIDTH && y >= 0 && y <= SCENE_HEIGHT };
  }

  onPointer(event, panel, canvas) {
    event.preventDefault();
    const { x, y, inside } = this.toSceneCoords(event, canvas);
    if (!inside) return;
    this.lastPointer = { panel, x, y };
    this.cb.onPanelClick(panel, x, y);
  }

  onMove(event, panel, canvas) {
    const { x, y, inside } = this.toSceneCoords(event, canvas);
    if (!inside) {
      this.cb.onPointerLeave(panel);
      return;
    }
    this.lastPointer = { panel, x, y };
    this.cb.onPointerMove(panel, x, y);
  }

  onLeave(panel) {
    this.cb.onPointerLeave(panel);
  }

  onKey(event) {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'h') {
      this.cb.onHintKey();
    } else if (key === 'z') {
      this.zoomOn = !this.zoomOn;
      this.cb.onZoomKey(this.zoomOn);
    } else if (key === 'm') {
      this.cb.onSoundKey();
    } else if (key === 'p' || key === 'escape') {
      this.cb.onPauseKey();
    } else if (key === 'r') {
      this.cb.onRestartKey();
    } else if (key >= '1' && key <= '5') {
      this.cb.onLevelKey(Number(key) - 1);
    } else if (key === 'enter') {
      this.cb.onEnterKey();
    }
  }

  setZoom(on) {
    this.zoomOn = on;
  }
}
