/* scene-garden.js — "Moon Garden", level 4.
   A still pond under a big moon: koi, lily pads, a little arched bridge,
   stone lanterns and fireflies. Ten differences. The water is the quietest
   part of the game — and the hardest to read. */

import { SeededRng } from './rng.js';

const W = 560;
const H = 400;

function moonlitSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 240);
  g.addColorStop(0, '#141a38');
  g.addColorStop(0.5, '#27355e');
  g.addColorStop(1, '#4a5a7a');
  return g;
}

function drawMoon(ctx, applied) {
  // Difference "moon": three craters on the left, two on the right.
  ctx.save();
  const glow = ctx.createRadialGradient(470, 52, 8, 470, 52, 90);
  glow.addColorStop(0, 'rgba(255, 244, 200, 0.5)');
  glow.addColorStop(1, 'rgba(255, 244, 200, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(380, -40, 180, 180);
  ctx.fillStyle = '#fdf3cf';
  ctx.beginPath();
  ctx.arc(470, 52, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d5ae';
  ctx.beginPath();
  ctx.arc(458, 44, 7, 0, Math.PI * 2);
  ctx.arc(482, 62, 5, 0, Math.PI * 2);
  if (!applied.has('moon')) {
    ctx.beginPath();
    ctx.arc(470, 38, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStars(ctx, rng) {
  ctx.save();
  for (let i = 0; i < 52; i += 1) {
    ctx.globalAlpha = rng.range(0.3, 0.95);
    ctx.fillStyle = '#ffeecf';
    ctx.beginPath();
    ctx.arc(rng.range(6, 554), rng.range(6, 150), rng.range(0.6, 1.7), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBlossomBranch(ctx, applied) {
  // Difference "blossom": a full cluster on the left, one flower fallen on the right.
  ctx.save();
  ctx.strokeStyle = '#4a3226';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.quadraticCurveTo(50, 58, 96, 74);
  ctx.quadraticCurveTo(130, 84, 150, 78);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, 62);
  ctx.quadraticCurveTo(80, 44, 104, 40);
  ctx.stroke();
  const flowers = [
    { x: 96, y: 74, s: 1.0 }, { x: 76, y: 64, s: 0.85 }, { x: 118, y: 66, s: 0.9 },
    { x: 104, y: 40, s: 0.8 }, { x: 134, y: 80, s: 0.85 }, { x: 58, y: 56, s: 0.75 },
  ];
  flowers.forEach((f, i) => {
    if (i === 0 && applied.has('blossom')) return;
    drawBlossom(ctx, f.x, f.y, f.s);
  });
  // Fallen petal on the grass when the blossom is gone.
  if (applied.has('blossom')) {
    ctx.fillStyle = '#f7b8c4';
    ctx.beginPath();
    ctx.ellipse(120, 210, 6, 3.4, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(134, 224, 5, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBlossom(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f7b8c4';
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 6, Math.sin(a) * 6, 5, 3.4, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHills(ctx) {
  ctx.fillStyle = '#1d2b4d';
  ctx.beginPath();
  ctx.moveTo(0, 190);
  ctx.quadraticCurveTo(120, 150, 260, 182);
  ctx.quadraticCurveTo(380, 206, 560, 170);
  ctx.lineTo(560, 240);
  ctx.lineTo(0, 240);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22335c';
  ctx.beginPath();
  ctx.moveTo(0, 210);
  ctx.quadraticCurveTo(160, 176, 320, 200);
  ctx.quadraticCurveTo(460, 220, 560, 196);
  ctx.lineTo(560, 250);
  ctx.lineTo(0, 250);
  ctx.closePath();
  ctx.fill();
}

function drawGrass(ctx, rng) {
  ctx.fillStyle = '#2f5238';
  ctx.fillRect(0, 230, W, 170);
  ctx.fillStyle = '#3a6b47';
  ctx.fillRect(0, 230, W, 10);
  // Grass tufts.
  ctx.strokeStyle = '#4a8a5c';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 40; i += 1) {
    const x = rng.range(6, 554);
    const y = rng.range(236, 392);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2, y - 6);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2, y - 7);
    ctx.stroke();
  }
}

function drawPond(ctx, rng) {
  ctx.save();
  const g = ctx.createRadialGradient(280, 310, 20, 280, 310, 200);
  g.addColorStop(0, '#2a4a6e');
  g.addColorStop(0.6, '#1d3450');
  g.addColorStop(1, '#14263e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(280, 312, 200, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  // Moon reflection.
  ctx.fillStyle = 'rgba(253, 243, 207, 0.35)';
  for (let i = 0; i < 8; i += 1) {
    const w = 26 - i * 2;
    ctx.fillRect(452 - w / 2, 268 + i * 9, w, 2.4);
  }
  // Ripples.
  ctx.strokeStyle = 'rgba(180, 210, 240, 0.35)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(200 + i * 36, 300 + (i % 2) * 18, 22 + i * 3, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawKoi(ctx, applied) {
  // Difference "koi": the orange koi swims away on the right.
  ctx.save();
  // White koi (always there).
  drawKoiFish(ctx, 330, 330, -0.2, '#f7ead0', '#e8a33d');
  if (!applied.has('koi')) {
    drawKoiFish(ctx, 180, 300, 0.35, '#ff9a3d', '#fff3cf');
  }
  ctx.restore();
}

function drawKoiFish(ctx, x, y, angle, body, belly) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-28, -8);
  ctx.lineTo(-28, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(6, 2, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.arc(12, -2, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLilyPads(ctx, applied) {
  // Difference "lily": the pad at (130, 262) drifts away on the right.
  ctx.save();
  const pads = [
    { x: 130, y: 262, r: 20, flower: true },
    { x: 210, y: 344, r: 16, flower: false },
    { x: 400, y: 296, r: 18, flower: false },
    { x: 250, y: 276, r: 12, flower: false },
  ];
  pads.forEach((p, i) => {
    if (i === 0 && applied.has('lily')) return;
    ctx.fillStyle = '#3f8f5f';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0.3, Math.PI * 2 - 0.3);
    ctx.lineTo(p.x, p.y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(p.x - 4, p.y - 4, p.r * 0.4, 0, Math.PI * 2);
    ctx.fill();
    if (p.flower) {
      ctx.fillStyle = '#f7b8c4';
      for (let k = 0; k < 5; k += 1) {
        const a = (k / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(p.x + Math.cos(a) * 5, p.y - 6 + Math.sin(a) * 4, 4, 2.6, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(p.x, p.y - 6, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.restore();
}

function drawBridge(ctx, applied) {
  // Difference "bridge": the middle plank is missing on the right.
  ctx.save();
  ctx.strokeStyle = '#6b4a35';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(196, 250);
  ctx.quadraticCurveTo(250, 176, 304, 250);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(196, 262);
  ctx.quadraticCurveTo(250, 188, 304, 262);
  ctx.stroke();
  // Planks.
  for (let i = 0; i < 7; i += 1) {
    if (i === 3 && applied.has('bridge')) continue;
    const t = i / 6;
    const x = 196 + t * 108;
    const y = 250 - Math.sin(t * Math.PI) * 52;
    ctx.fillStyle = i % 2 === 0 ? '#8a5f43' : '#7a5238';
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((t - 0.5) * -0.9);
    ctx.fillRect(-9, -4, 18, 8);
    ctx.restore();
  }
  // Rails.
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(196, 238);
  ctx.quadraticCurveTo(250, 164, 304, 238);
  ctx.stroke();
  ctx.restore();
}

function drawStoneLantern(ctx, applied) {
  // Difference "lantern-stone": the flame goes out on the right.
  ctx.save();
  ctx.translate(500, 170);
  ctx.fillStyle = '#6e6e78';
  ctx.fillRect(-10, 34, 20, 8);
  ctx.fillRect(-8, 22, 16, 12);
  ctx.fillRect(-12, 12, 24, 10);
  ctx.fillStyle = '#3a3a44';
  ctx.fillRect(-7, 0, 14, 12);
  if (applied.has('lantern-stone')) {
    ctx.fillStyle = '#2e2e38';
    ctx.fillRect(-5, 3, 10, 6);
  } else {
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-5, 3, 10, 6);
    const glow = ctx.createRadialGradient(0, 6, 1, 0, 6, 26);
    glow.addColorStop(0, 'rgba(255, 209, 102, 0.55)');
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-26, -20, 52, 52);
  }
  ctx.fillStyle = '#6e6e78';
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(0, -12);
  ctx.lineTo(12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a8a96';
  ctx.beginPath();
  ctx.arc(0, -12, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSteppingStones(ctx, applied) {
  // Difference "stone": the middle stepping stone is gone on the right.
  ctx.save();
  const stones = [
    { x: 268, y: 214, r: 12 }, { x: 300, y: 226, r: 13 }, { x: 334, y: 214, r: 12 },
  ];
  stones.forEach((s, i) => {
    if (i === 1 && applied.has('stone')) return;
    ctx.fillStyle = '#8a8a96';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.r, s.r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.ellipse(s.x - 3, s.y - 2, s.r * 0.5, s.r * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawFrog(ctx, applied) {
  // Difference "frog": the frog hops off on the right.
  if (applied.has('frog')) return;
  ctx.save();
  ctx.translate(356, 318);
  ctx.fillStyle = '#4a8a5c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-6, -8, 5, 0, Math.PI * 2);
  ctx.arc(6, -8, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.arc(-6, -9, 2, 0, Math.PI * 2);
  ctx.arc(6, -9, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f5238';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.quadraticCurveTo(0, 7, 4, 4);
  ctx.stroke();
  ctx.restore();
}

function drawReeds(ctx, applied) {
  // Difference "reed": the tallest reed bends over on the right.
  ctx.save();
  ctx.strokeStyle = '#3f8f5f';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  const reeds = [
    { x: 44, h: 44, bend: 0 }, { x: 60, h: 62, bend: applied.has('reed') ? 18 : 0 },
    { x: 76, h: 40, bend: 0 }, { x: 520, h: 48, bend: 0 }, { x: 536, h: 36, bend: 0 },
  ];
  reeds.forEach((r) => {
    ctx.beginPath();
    ctx.moveTo(r.x, 392);
    ctx.quadraticCurveTo(r.x + r.bend * 0.4, 392 - r.h * 0.6, r.x + r.bend, 392 - r.h);
    ctx.stroke();
  });
  // Seed heads.
  ctx.fillStyle = '#8a6a3f';
  ctx.beginPath();
  ctx.ellipse(60 + (applied.has('reed') ? 18 : 0), 392 - 62, 3, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFireflies(ctx, rng, applied) {
  // Difference "firefly": the bright one at (420, 92) dims on the right.
  ctx.save();
  for (let i = 0; i < 14; i += 1) {
    const x = rng.range(30, 530);
    const y = rng.range(120, 260);
    const a = rng.range(0.25, 0.8);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#d8f7a8';
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // The hero firefly.
  if (!applied.has('firefly')) {
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(420, 92, 1, 420, 92, 14);
    glow.addColorStop(0, 'rgba(216, 247, 168, 0.9)');
    glow.addColorStop(1, 'rgba(216, 247, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(404, 76, 32, 32);
    ctx.fillStyle = '#e8ffb8';
    ctx.beginPath();
    ctx.arc(420, 92, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draw the moon garden scene. `applied` holds changed difference ids. */
export function drawGarden(ctx, applied) {
  const rng = new SeededRng(4404);
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = moonlitSky(ctx);
  ctx.fillRect(0, 0, W, 250);
  drawStars(ctx, rng.fork(5));
  drawMoon(ctx, applied);
  drawBlossomBranch(ctx, applied);
  drawHills(ctx);
  drawGrass(ctx, rng.fork(9));
  drawPond(ctx, rng.fork(15));
  drawLilyPads(ctx, applied);
  drawKoi(ctx, applied);
  drawFrog(ctx, applied);
  drawBridge(ctx, applied);
  drawSteppingStones(ctx, applied);
  drawStoneLantern(ctx, applied);
  drawReeds(ctx, applied);
  drawFireflies(ctx, rng.fork(21), applied);
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(8, 8, 24, 0.4)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
