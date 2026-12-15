/* scene-attic.js — "Clockwork Attic", level 5.
   The lanternkeeper's workshop under the eaves: gears on the wall, a brass
   telescope, maps, an owl on the beam and a desk of small brass things.
   Twelve differences — the densest room in the game, and the last. */

import { SeededRng } from './rng.js';

const W = 560;
const H = 400;

function atticGradient(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2e2447');
  g.addColorStop(0.55, '#4a3527');
  g.addColorStop(1, '#33241a');
  return g;
}

function drawBeams(ctx) {
  ctx.save();
  ctx.fillStyle = '#4a3226';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(120, 0);
  ctx.lineTo(0, 150);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(560, 0);
  ctx.lineTo(440, 0);
  ctx.lineTo(560, 150);
  ctx.closePath();
  ctx.fill();
  // Cross beams.
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(0, 148, W, 10);
  ctx.fillRect(120, 0, 10, 150);
  ctx.fillRect(430, 0, 10, 150);
  // Beam bolts.
  ctx.fillStyle = '#2e2018';
  for (let x = 20; x < W; x += 60) {
    ctx.beginPath();
    ctx.arc(x, 153, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRoundWindow(ctx, applied) {
  // Difference "window-attic": bright moonlight on the left, dim on the right.
  ctx.save();
  ctx.translate(330, 70);
  ctx.fillStyle = '#2e2447';
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = applied.has('window-attic') ? '#3a4a6e' : '#8fb8e8';
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = applied.has('window-attic') ? '#5a6a8e' : '#fdf3cf';
  ctx.beginPath();
  ctx.arc(10, -8, 12, 0, Math.PI * 2);
  ctx.fill();
  // Panes.
  ctx.strokeStyle = '#2e2447';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(0, 34);
  ctx.stroke();
  ctx.restore();
}

function drawGear(ctx, cx, cy, radius, teeth, rotation, color, missingTooth) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < teeth; i += 1) {
    if (i === missingTooth) continue;
    const a = (i / teeth) * Math.PI * 2;
    const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
    const r1 = radius;
    const r2 = radius + 9;
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
    ctx.lineTo(Math.cos(a2) * r2, Math.sin(a2) * r2);
    ctx.lineTo(Math.cos(a2) * r1, Math.sin(a2) * r1);
  }
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Spokes.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.25, Math.sin(a) * radius * 0.25);
    ctx.lineTo(Math.cos(a) * radius * 0.9, Math.sin(a) * radius * 0.9);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGears(ctx, applied) {
  // Difference "gear-tooth": the big gear loses one tooth on the right.
  // Difference "cog-small": the small cog vanishes on the right.
  drawGear(ctx, 120, 120, 46, 12, 0.2, '#c98a2e', applied.has('gear-tooth') ? 3 : -1);
  drawGear(ctx, 178, 168, 26, 9, -0.4, '#8a6a3f', -1);
  if (!applied.has('cog-small')) {
    drawGear(ctx, 220, 210, 18, 8, 0.5, '#b85c38', -1);
  }
  // A chain between the big gear and the middle one.
  ctx.save();
  ctx.strokeStyle = 'rgba(247, 234, 208, 0.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(158, 148);
  ctx.lineTo(168, 158);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawTelescope(ctx, applied) {
  // Difference "telescope": it points up-left on the left, down-right on the right.
  ctx.save();
  ctx.translate(430, 110);
  // Tripod.
  ctx.strokeStyle = '#6b4a35';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 60);
  ctx.lineTo(-22, 110);
  ctx.moveTo(0, 60);
  ctx.lineTo(22, 110);
  ctx.moveTo(0, 60);
  ctx.lineTo(0, 112);
  ctx.stroke();
  // Tube.
  ctx.save();
  ctx.rotate(applied.has('telescope') ? 0.55 : -0.5);
  ctx.fillStyle = '#c98a2e';
  ctx.beginPath();
  ctx.ellipse(0, -30, 12, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a3f';
  ctx.beginPath();
  ctx.ellipse(0, -66, 14, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a4a6e';
  ctx.beginPath();
  ctx.ellipse(0, -68, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33d';
  ctx.fillRect(-12, 6, 24, 6);
  ctx.restore();
  ctx.restore();
}

function drawMap(ctx, applied) {
  // Difference "map-pin": a red pin marks the harbor on the left, gone on the right.
  ctx.save();
  ctx.translate(280, 150);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#e8d5ae';
  ctx.fillRect(-52, -38, 104, 76);
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 2;
  ctx.strokeRect(-52, -38, 104, 76);
  // Coastline.
  ctx.strokeStyle = '#3f6ea5';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-46, 20);
  ctx.quadraticCurveTo(-20, -10, 6, 6);
  ctx.quadraticCurveTo(26, 18, 46, -6);
  ctx.stroke();
  // Compass rose.
  ctx.strokeStyle = '#c65b4e';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(30, -28);
  ctx.lineTo(30, -12);
  ctx.moveTo(24, -20);
  ctx.lineTo(36, -20);
  ctx.stroke();
  ctx.fillStyle = '#241a33';
  ctx.font = 'bold 9px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN LANE', 0, -24);
  ctx.font = '8px Trebuchet MS, sans-serif';
  ctx.fillText('chart of the bay', 0, 30);
  // Pin.
  if (!applied.has('map-pin')) {
    ctx.fillStyle = '#e84855';
    ctx.beginPath();
    ctx.arc(-14, 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a2e35';
    ctx.beginPath();
    ctx.arc(-14, 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawOwlAttic(ctx, applied) {
  // Difference "owl-attic": a chest feather is missing on the right.
  ctx.save();
  ctx.translate(508, 236);
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(-24, 16, 48, 6);
  ctx.fillStyle = '#9a7a55';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ear tufts.
  ctx.beginPath();
  ctx.moveTo(-10, -12);
  ctx.lineTo(-7, -21);
  ctx.lineTo(-3, -13);
  ctx.closePath();
  ctx.moveTo(10, -12);
  ctx.lineTo(7, -21);
  ctx.lineTo(3, -13);
  ctx.closePath();
  ctx.fill();
  // Belly.
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.ellipse(0, 6, 8, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // The feather that may be missing.
  if (!applied.has('owl-attic')) {
    ctx.fillStyle = '#e8d5ae';
    ctx.beginPath();
    ctx.ellipse(-3, 4, 3, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Eyes.
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(-5, -4, 3, 0, Math.PI * 2);
  ctx.arc(5, -4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.arc(-5, -4, 1.5, 0, Math.PI * 2);
  ctx.arc(5, -4, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStarChart(ctx, applied) {
  // Difference "star-chart": seven stars on the left, six on the right.
  ctx.save();
  ctx.translate(90, 230);
  ctx.fillStyle = '#1d2b4d';
  ctx.fillRect(-34, -26, 68, 52);
  ctx.strokeStyle = '#c98a2e';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-34, -26, 68, 52);
  const stars = [
    { x: -22, y: -14 }, { x: -6, y: -18 }, { x: 12, y: -12 },
    { x: 22, y: 2 }, { x: 4, y: 8 }, { x: -14, y: 12 }, { x: -24, y: 4 },
  ];
  ctx.strokeStyle = 'rgba(247, 234, 208, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(stars[0].x, stars[0].y);
  for (let i = 1; i < stars.length; i += 1) ctx.lineTo(stars[i].x, stars[i].y);
  ctx.stroke();
  stars.forEach((s, i) => {
    if (i === 3 && applied.has('star-chart')) return;
    ctx.fillStyle = '#ffeecf';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawDeskItems(ctx, applied) {
  ctx.save();
  // Workbench.
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(96, 300, 368, 12);
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(110, 312, 12, 58);
  ctx.fillRect(438, 312, 12, 58);
  // Difference "book-attic": the leather book is red on the left, green on the right.
  ctx.fillStyle = applied.has('book-attic') ? '#4a7c59' : '#7a2e35';
  ctx.fillRect(132, 272, 36, 28);
  ctx.fillStyle = 'rgba(247, 234, 208, 0.4)';
  ctx.fillRect(136, 276, 28, 2);
  ctx.fillRect(136, 292, 28, 2);
  // Difference "watch": the pocket watch shows 10:10 on the left, 2:40 on the right.
  drawPocketWatch(ctx, 196, 300, applied.has('watch'));
  // Difference "key": the brass key lies flat on the left, turned on the right.
  drawBrassKey(ctx, 330, 330, applied.has('key'));
  // Difference "candle-attic": a long wax drip on the left, short on the right.
  drawAtticCandle(ctx, 380, 262, applied.has('candle-attic'));
  // Difference "rope-attic": the pulley rope hangs slack on the right.
  drawPulley(ctx, 470, 300, applied.has('rope-attic'));
  ctx.restore();
}

function drawPocketWatch(ctx, x, y, changed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#c98a2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.quadraticCurveTo(8, -22, 0, -24);
  ctx.quadraticCurveTo(-8, -22, 0, -12);
  ctx.stroke();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  const hourA = changed ? (2.66 / 12) * Math.PI * 2 - Math.PI / 2 : (10.16 / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = changed ? (40 / 60) * Math.PI * 2 - Math.PI / 2 : (10 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#241a33';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(hourA) * 5, Math.sin(hourA) * 5);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(minA) * 8, Math.sin(minA) * 8);
  ctx.stroke();
  ctx.restore();
}

function drawBrassKey(ctx, x, y, turned) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turned ? 1.1 : 0.15);
  ctx.strokeStyle = '#c98a2e';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(14, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-16, 0, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(10, 7);
  ctx.moveTo(14, 0);
  ctx.lineTo(14, 5);
  ctx.stroke();
  ctx.restore();
}

function drawAtticCandle(ctx, x, y, shortDrip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c98a2e';
  ctx.beginPath();
  ctx.ellipse(0, 38, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.fillRect(-4, 4, 8, 34);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.ellipse(4, shortDrip ? 16 : 30, 2.2, shortDrip ? 5 : 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb63d';
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.quadraticCurveTo(5, -2, 0, 4);
  ctx.quadraticCurveTo(-5, -2, 0, -10);
  ctx.fill();
  const glow = ctx.createRadialGradient(0, -2, 2, 0, -2, 34);
  glow.addColorStop(0, 'rgba(255, 182, 61, 0.4)');
  glow.addColorStop(1, 'rgba(255, 182, 61, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-34, -36, 68, 68);
  ctx.restore();
}

function drawPulley(ctx, x, y, slack) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a6a3f';
  ctx.beginPath();
  ctx.arc(0, -24, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4128';
  ctx.beginPath();
  ctx.arc(0, -24, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -33);
  ctx.lineTo(0, -52);
  ctx.stroke();
  ctx.beginPath();
  if (slack) {
    ctx.moveTo(-9, -24);
    ctx.quadraticCurveTo(-4, 8, 6, 4);
    ctx.quadraticCurveTo(12, 2, 8, -18);
  } else {
    ctx.moveTo(-9, -24);
    ctx.lineTo(-9, 10);
    ctx.moveTo(9, -24);
    ctx.lineTo(9, 10);
  }
  ctx.stroke();
  if (!slack) {
    ctx.fillStyle = '#8a6a3f';
    ctx.fillRect(-16, 10, 14, 10);
  } else {
    ctx.fillStyle = '#8a6a3f';
    ctx.fillRect(-2, 4, 14, 10);
  }
  ctx.restore();
}

function drawFloorTools(ctx, rng) {
  ctx.save();
  // Spare gears leaning on the floor.
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(52, 372, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(74, 378, 11, 0, Math.PI * 2);
  ctx.stroke();
  // A coil of rope.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(530, 380 - i * 2, 14 - i * 2, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw the clockwork attic scene. `applied` holds changed difference ids. */
export function drawAttic(ctx, applied) {
  const rng = new SeededRng(5505);
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = atticGradient(ctx);
  ctx.fillRect(0, 0, W, H);
  drawBeams(ctx);
  drawRoundWindow(ctx, applied);
  drawGears(ctx, applied);
  drawTelescope(ctx, applied);
  drawMap(ctx, applied);
  drawOwlAttic(ctx, applied);
  drawStarChart(ctx, applied);
  drawDeskItems(ctx, applied);
  drawFloorTools(ctx, rng);
  // Dust motes in the moonbeam.
  ctx.save();
  for (let i = 0; i < 16; i += 1) {
    ctx.globalAlpha = rng.range(0.15, 0.45);
    ctx.fillStyle = '#ffeecf';
    ctx.beginPath();
    ctx.arc(rng.range(280, 420), rng.range(90, 280), rng.range(0.8, 1.7), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(10, 6, 20, 0.4)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
