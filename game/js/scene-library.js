/* scene-library.js — "The Old Library", level 3.
   Floor-to-ceiling shelves, a ticking clock, a desk of brass and paper, and
   an owl who has seen it all. Nine differences. The room is lit by one
   candle and the clock's patience. */

import { SeededRng } from './rng.js';

const W = 560;
const H = 400;

const BOOK_COLORS = ['#c65b4e', '#4a7c59', '#3f6ea5', '#c98a2e', '#7a5a9e', '#2a9d8f', '#b85c38', '#5d7a4a'];

function wallGradient(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3a2f4e');
  g.addColorStop(0.6, '#4a3a55');
  g.addColorStop(1, '#33273f');
  return g;
}

function drawBookRow(ctx, x, y, width, rng, highlight) {
  let cx = x;
  while (cx < x + width - 8) {
    const bw = rng.range(9, 15);
    const bh = rng.range(34, 52);
    const color = rng.pick(BOOK_COLORS);
    ctx.fillStyle = color;
    ctx.fillRect(cx, y - bh, bw, bh);
    ctx.fillStyle = 'rgba(247, 234, 208, 0.35)';
    ctx.fillRect(cx + 1.5, y - bh + 5, bw - 3, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(cx + 1.5, y - 8, bw - 3, 2);
    if (highlight && cx > highlight.x - 4 && cx < highlight.x + 4) {
      ctx.fillStyle = highlight.color;
      ctx.fillRect(cx, y - bh, bw, bh);
      ctx.fillStyle = 'rgba(247, 234, 208, 0.5)';
      ctx.fillRect(cx + 1.5, y - bh + 5, bw - 3, 2);
    }
    if (rng.chance(0.08)) {
      // A leaning book.
      ctx.save();
      ctx.translate(cx + bw, y);
      ctx.rotate(0.16);
      ctx.fillStyle = rng.pick(BOOK_COLORS);
      ctx.fillRect(0, -bh, bw, bh);
      ctx.restore();
      cx += bw + 5;
    } else {
      cx += bw + 1;
    }
  }
}

function drawShelves(ctx, rng, applied) {
  // Left bookcase.
  ctx.save();
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(28, 40, 170, 220);
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(34, 46, 158, 208);
  const rows = [96, 150, 204];
  rows.forEach((y) => {
    ctx.fillStyle = '#5d4128';
    ctx.fillRect(34, y, 158, 6);
  });
  // Difference "book-red": the red spine at (96, 108) turns green on the right.
  const redRow = applied.has('book-red') ? { x: 96, color: '#4a7c59' } : { x: 96, color: '#c65b4e' };
  drawBookRow(ctx, 40, 90, 146, rng.fork(3), redRow);
  drawBookRow(ctx, 40, 144, 146, rng.fork(7), null);
  drawBookRow(ctx, 40, 198, 146, rng.fork(11), null);
  // Right bookcase.
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(362, 40, 170, 220);
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(368, 46, 158, 208);
  rows.forEach((y) => {
    ctx.fillStyle = '#5d4128';
    ctx.fillRect(368, y, 158, 6);
  });
  drawBookRow(ctx, 374, 90, 146, rng.fork(13), null);
  drawBookRow(ctx, 374, 144, 146, rng.fork(17), null);
  drawBookRow(ctx, 374, 198, 146, rng.fork(19), null);
  ctx.restore();
}

function drawOwl(ctx, applied) {
  // Difference "owl": open eyes on the left, closed (blinked) on the right.
  ctx.save();
  ctx.translate(52, 196);
  ctx.fillStyle = '#8a6a3f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ear tufts.
  ctx.beginPath();
  ctx.moveTo(-12, -14);
  ctx.lineTo(-9, -24);
  ctx.lineTo(-4, -15);
  ctx.closePath();
  ctx.moveTo(12, -14);
  ctx.lineTo(9, -24);
  ctx.lineTo(4, -15);
  ctx.closePath();
  ctx.fill();
  // Belly feathers.
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.ellipse(0, 7, 9, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eyes.
  if (applied.has('owl')) {
    ctx.strokeStyle = '#241a33';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-9, -4);
    ctx.quadraticCurveTo(-6, -1, -3, -4);
    ctx.moveTo(3, -4);
    ctx.quadraticCurveTo(6, -1, 9, -4);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffeecf';
    ctx.beginPath();
    ctx.arc(-6, -4, 4.4, 0, Math.PI * 2);
    ctx.arc(6, -4, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a33';
    ctx.beginPath();
    ctx.arc(-6, -4, 2, 0, Math.PI * 2);
    ctx.arc(6, -4, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Beak + feet.
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(-2, 1);
  ctx.lineTo(2, 1);
  ctx.lineTo(0, 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, 18);
  ctx.lineTo(-6, 22);
  ctx.moveTo(6, 18);
  ctx.lineTo(6, 22);
  ctx.stroke();
  ctx.restore();
}

function drawClock(ctx, applied) {
  // Difference "clock": 3:00 on the left, 4:30 on the right.
  ctx.save();
  ctx.translate(280, 78);
  ctx.fillStyle = '#2e2447';
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98a2e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.stroke();
  // Tick marks.
  ctx.strokeStyle = '#241a33';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 22, Math.sin(a) * 22);
    ctx.lineTo(Math.cos(a) * 25, Math.sin(a) * 25);
    ctx.stroke();
  }
  // Hands.
  const hourAngle = applied.has('clock') ? (4.5 / 12) * Math.PI * 2 - Math.PI / 2 : (3 / 12) * Math.PI * 2 - Math.PI / 2;
  const minAngle = applied.has('clock') ? (30 / 60) * Math.PI * 2 - Math.PI / 2 : -Math.PI / 2;
  ctx.strokeStyle = '#241a33';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(hourAngle) * 13, Math.sin(hourAngle) * 13);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(minAngle) * 20, Math.sin(minAngle) * 20);
  ctx.stroke();
  ctx.fillStyle = '#c65b4e';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLadder(ctx, applied) {
  // Difference "ladder": one rung missing on the right.
  ctx.save();
  ctx.translate(366, 120);
  ctx.rotate(0.22);
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(-10, 120);
  ctx.moveTo(10, 0);
  ctx.lineTo(10, 120);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i += 1) {
    if (i === 2 && applied.has('ladder')) continue;
    const y = 14 + i * 24;
    ctx.beginPath();
    ctx.moveTo(-10, y);
    ctx.lineTo(10, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPlant(ctx, applied) {
  // Difference "plant": one leaf falls on the right.
  ctx.save();
  ctx.translate(512, 128);
  ctx.fillStyle = '#b85c38';
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(12, 0);
  ctx.lineTo(8, 22);
  ctx.lineTo(-8, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f6b4f';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const leaves = [
    { a: -1.1, len: 26 }, { a: -0.6, len: 32 }, { a: -0.15, len: 30 },
    { a: 0.3, len: 32 }, { a: 0.8, len: 26 }, { a: 1.2, len: 22 },
  ];
  leaves.forEach((leaf, i) => {
    if (i === 4 && applied.has('plant')) return;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(
      Math.cos(leaf.a - Math.PI / 2) * leaf.len * 0.6,
      -leaf.len * 0.7,
      Math.cos(leaf.a - Math.PI / 2) * leaf.len,
      -leaf.len,
    );
    ctx.stroke();
  });
  // Fallen leaf on the shelf below.
  if (applied.has('plant')) {
    ctx.fillStyle = '#3f8f5f';
    ctx.save();
    ctx.translate(24, 34);
    ctx.rotate(0.7);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawDesk(ctx, applied) {
  ctx.save();
  // Desk top + legs.
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(110, 282, 340, 14);
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(122, 296, 10, 66);
  ctx.fillRect(428, 296, 10, 66);
  ctx.fillStyle = '#8a5f43';
  ctx.fillRect(110, 282, 340, 4);
  // Stack of books.
  drawDeskBook(ctx, 196, 282, 52, 10, '#3f6ea5');
  drawDeskBook(ctx, 200, 272, 46, 9, '#c65b4e');
  drawDeskBook(ctx, 204, 263, 40, 9, '#4a7c59');
  // Ink pot + quill.
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.arc(268, 274, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1226';
  ctx.beginPath();
  ctx.arc(268, 272, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f7ead0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(268, 274);
  ctx.quadraticCurveTo(286, 252, 300, 238);
  ctx.stroke();
  // Difference "spectacles": on the desk on the left, on the book on the right.
  drawSpectacles(ctx, applied.has('spectacles') ? 224 : 330, applied.has('spectacles') ? 254 : 296);
  // Papers.
  ctx.fillStyle = '#f7ead0';
  ctx.save();
  ctx.translate(360, 278);
  ctx.rotate(-0.06);
  ctx.fillRect(0, 0, 34, 4);
  ctx.restore();
  ctx.save();
  ctx.translate(362, 270);
  ctx.rotate(0.08);
  ctx.fillStyle = '#efe0c0';
  ctx.fillRect(0, 0, 30, 4);
  ctx.restore();
  ctx.restore();
}

function drawDeskBook(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = 'rgba(247, 234, 208, 0.4)';
  ctx.fillRect(x + 3, y - h + 2, w - 6, 2);
}

function drawSpectacles(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#c98a2e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-8, 0, 6, 0, Math.PI * 2);
  ctx.arc(8, 0, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.lineTo(2, 0);
  ctx.moveTo(-14, -1);
  ctx.lineTo(-20, -4);
  ctx.moveTo(14, -1);
  ctx.lineTo(20, -4);
  ctx.stroke();
  ctx.restore();
}

function drawCandle(ctx, applied) {
  // Difference "candle": lit on the left, out (with a smoke wisp) on the right.
  ctx.save();
  ctx.translate(150, 236);
  ctx.fillStyle = '#c98a2e';
  ctx.beginPath();
  ctx.ellipse(0, 46, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.fillRect(-5, 10, 10, 36);
  ctx.fillStyle = '#e8d5ae';
  ctx.fillRect(-5, 10, 4, 36);
  // Drips.
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.ellipse(5, 18, 2.4, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (applied.has('candle')) {
    ctx.strokeStyle = 'rgba(200, 200, 210, 0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(4, -2, 0, -12);
    ctx.quadraticCurveTo(-3, -20, 2, -28);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffb63d';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.quadraticCurveTo(6, -2, 0, 6);
    ctx.quadraticCurveTo(-6, -2, 0, -12);
    ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.quadraticCurveTo(3, -1, 0, 4);
    ctx.quadraticCurveTo(-3, -1, 0, -6);
    ctx.fill();
    const glow = ctx.createRadialGradient(0, -2, 2, 0, -2, 42);
    glow.addColorStop(0, 'rgba(255, 182, 61, 0.4)');
    glow.addColorStop(1, 'rgba(255, 182, 61, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-42, -44, 84, 84);
  }
  ctx.restore();
}

function drawGlobe(ctx, applied) {
  // Difference "globe": upright on the left, tilted on the right.
  ctx.save();
  ctx.translate(438, 238);
  ctx.fillStyle = '#8a6a3f';
  ctx.beginPath();
  ctx.ellipse(0, 44, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-2, 18, 4, 26);
  ctx.save();
  ctx.rotate(applied.has('globe') ? 0.42 : 0.12);
  ctx.fillStyle = '#3f6ea5';
  ctx.beginPath();
  ctx.arc(0, -6, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a7c59';
  ctx.beginPath();
  ctx.ellipse(-6, -12, 8, 6, 0.4, 0, Math.PI * 2);
  ctx.ellipse(8, 2, 7, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(247, 234, 208, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, -6, 22, 0.4, 1.4);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawRug(ctx, applied) {
  // Difference "rug": four diamonds on the left, three on the right.
  ctx.save();
  ctx.fillStyle = '#7a2e35';
  ctx.beginPath();
  ctx.moveTo(170, 336);
  ctx.lineTo(290, 336);
  ctx.lineTo(306, 372);
  ctx.lineTo(154, 372);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(176, 340);
  ctx.lineTo(286, 340);
  ctx.lineTo(300, 368);
  ctx.lineTo(160, 368);
  ctx.closePath();
  ctx.stroke();
  const diamonds = [196, 222, 248, 274];
  diamonds.forEach((x, i) => {
    if (i === 2 && applied.has('rug')) return;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(x, 344);
    ctx.lineTo(x + 7, 354);
    ctx.lineTo(x, 364);
    ctx.lineTo(x - 7, 354);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();
}

function drawFloor(ctx) {
  ctx.fillStyle = '#4a3527';
  ctx.fillRect(0, 362, W, 38);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1.4;
  for (let x = 0; x < W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 362);
    ctx.lineTo(x, 400);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 380);
  ctx.lineTo(W, 380);
  ctx.stroke();
}

function drawDustMotes(ctx, rng) {
  ctx.save();
  for (let i = 0; i < 18; i += 1) {
    ctx.globalAlpha = rng.range(0.15, 0.5);
    ctx.fillStyle = '#ffeecf';
    ctx.beginPath();
    ctx.arc(rng.range(30, 530), rng.range(50, 330), rng.range(0.8, 1.8), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draw the old library scene. `applied` holds changed difference ids. */
export function drawLibrary(ctx, applied) {
  const rng = new SeededRng(3303);
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = wallGradient(ctx);
  ctx.fillRect(0, 0, W, H);
  // Wainscot line.
  ctx.fillStyle = '#2e2447';
  ctx.fillRect(0, 262, W, 6);
  drawShelves(ctx, rng, applied);
  drawOwl(ctx, applied);
  drawClock(ctx, applied);
  drawLadder(ctx, applied);
  drawPlant(ctx, applied);
  drawFloor(ctx);
  drawRug(ctx, applied);
  drawDesk(ctx, applied);
  drawCandle(ctx, applied);
  drawGlobe(ctx, applied);
  drawDustMotes(ctx, rng.fork(41));
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(10, 6, 20, 0.4)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
