/* scene-market.js — "Night Market Lane", level 2.
   A lantern-lit market alley: fruit stall, umbrella stall, basket stall, a
   cat on the cobbles and a kite caught on the rooftops. Eight differences
   hide among the goods. Same contract as the harbor: drawScene(ctx, applied)
   where `applied` holds the ids the right panel must change. */

import { SeededRng } from './rng.js';

const W = 560;
const H = 400;

function nightGradient(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 260);
  g.addColorStop(0, '#1d1533');
  g.addColorStop(0.55, '#3a2a5e');
  g.addColorStop(1, '#7a4a63');
  return g;
}

function drawRooftops(ctx) {
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.lineTo(0, 110);
  ctx.lineTo(70, 96);
  ctx.lineTo(140, 118);
  ctx.lineTo(140, 150);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(400, 150);
  ctx.lineTo(400, 100);
  ctx.lineTo(470, 88);
  ctx.lineTo(540, 104);
  ctx.lineTo(560, 100);
  ctx.lineTo(560, 150);
  ctx.closePath();
  ctx.fill();
  // Roof tiles.
  ctx.strokeStyle = 'rgba(247, 234, 208, 0.14)';
  ctx.lineWidth = 1.4;
  for (let x = 10; x < 136; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 112);
    ctx.lineTo(x + 6, 122);
    ctx.stroke();
  }
  for (let x = 412; x < 552; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 102);
    ctx.lineTo(x + 6, 112);
    ctx.stroke();
  }
  // Windows on the rooftops.
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(52, 122, 12, 14);
  ctx.fillRect(478, 116, 12, 14);
  ctx.fillStyle = '#2e2447';
  ctx.fillRect(92, 124, 12, 14);
}

function drawKite(ctx, applied) {
  // Difference "kite": the string snaps on the right — kite, no string.
  ctx.save();
  ctx.translate(70, 96);
  ctx.rotate(0.5);
  ctx.fillStyle = '#ff6b81';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(12, 0);
  ctx.lineTo(0, 14);
  ctx.lineTo(-12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(12, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (!applied.has('kite')) {
    ctx.save();
    ctx.strokeStyle = 'rgba(247, 234, 208, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(70, 106);
    ctx.quadraticCurveTo(84, 150, 96, 196);
    ctx.stroke();
    // Little bows on the string.
    ctx.fillStyle = '#4fd1c5';
    ctx.fillRect(82, 146, 6, 4);
    ctx.fillRect(90, 176, 6, 4);
    ctx.restore();
  }
}

function drawStringLights(ctx, rng, applied) {
  // Difference "lantern-count": the lantern at (330, 66) is dark on the right.
  ctx.save();
  ctx.strokeStyle = 'rgba(20, 12, 8, 0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.quadraticCurveTo(280, 92, 560, 36);
  ctx.stroke();
  const bulbs = [];
  for (let i = 0; i < 11; i += 1) {
    const t = i / 10;
    const x = t * 560;
    const y = 40 + Math.sin(t * Math.PI) * 26 - 6;
    bulbs.push({ x, y, hue: rng.pick(['#ffb63d', '#ff6b81', '#4fd1c5', '#ffd166']) });
  }
  bulbs.forEach((b, i) => {
    const isTarget = i === 6; // x ~ 330, y ~ 66
    const lit = !(isTarget && applied.has('lantern-count'));
    ctx.fillStyle = lit ? b.hue : '#3a2f5e';
    ctx.beginPath();
    ctx.arc(b.x, b.y + 8, 6, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      const glow = ctx.createRadialGradient(b.x, b.y + 8, 1, b.x, b.y + 8, 16);
      glow.addColorStop(0, b.hue);
      glow.addColorStop(1, 'rgba(255, 182, 61, 0)');
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = glow;
      ctx.fillRect(b.x - 16, b.y - 8, 32, 32);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = 'rgba(20, 12, 8, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x, b.y + 3);
    ctx.stroke();
  });
  ctx.restore();
}

function drawCobbles(ctx, rng) {
  ctx.save();
  ctx.fillStyle = '#4a3a55';
  ctx.fillRect(0, 300, W, 100);
  ctx.fillStyle = '#5d4a68';
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 12; col += 1) {
      const x = col * 48 + (row % 2) * 24 - 12;
      const y = 306 + row * 23;
      ctx.beginPath();
      ctx.ellipse(x + 20, y + 9, 20, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(20, 12, 8, 0.35)';
  ctx.lineWidth = 1;
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 306 + row * 23);
    ctx.lineTo(W, 306 + row * 23);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFruitStall(ctx, applied) {
  // Difference "melon": one melon rolls away on the right.
  ctx.save();
  // Awning.
  ctx.fillStyle = '#c65b4e';
  ctx.beginPath();
  ctx.moveTo(40, 168);
  ctx.lineTo(180, 168);
  ctx.lineTo(168, 196);
  ctx.lineTo(52, 196);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7ead0';
  for (let x = 52; x < 172; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 168);
    ctx.lineTo(x + 12, 168);
    ctx.lineTo(x + 6, 196);
    ctx.closePath();
    ctx.fill();
  }
  // Counter.
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(48, 250, 124, 52);
  ctx.fillStyle = '#8a5f43';
  ctx.fillRect(48, 250, 124, 8);
  // Fruit piles.
  drawFruitPile(ctx, 76, 248, '#ff7a3d', 5);   // oranges
  drawFruitPile(ctx, 118, 248, '#a3c14a', 5);  // limes
  drawFruitPile(ctx, 152, 248, '#e84855', 4);  // apples
  // Melon on the counter edge.
  if (!applied.has('melon')) {
    ctx.fillStyle = '#4a7c59';
    ctx.beginPath();
    ctx.ellipse(88, 268, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2f5238';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(88, 268, 10, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Price sign.
  ctx.fillStyle = '#f7ead0';
  ctx.fillRect(120, 208, 44, 26);
  ctx.fillStyle = '#241a33';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('3 for 5', 142, 226);
  ctx.restore();
}

function drawFruitPile(ctx, cx, cy, color, count) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i += 1) {
    const dx = (i % 3) * 9 - 9;
    const dy = Math.floor(i / 3) * -8;
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(cx - 10, cy - 8, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawSignBoard(ctx, applied) {
  // Difference "sign-letter": TEH becomes TH on the right.
  ctx.save();
  ctx.strokeStyle = '#241a33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(190, 96);
  ctx.lineTo(190, 112);
  ctx.stroke();
  ctx.fillStyle = '#3a2f5e';
  ctx.fillRect(150, 112, 80, 34);
  ctx.strokeStyle = '#ffb63d';
  ctx.lineWidth = 2;
  ctx.strokeRect(150, 112, 80, 34);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 19px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(applied.has('sign-letter') ? 'T H' : 'T E H', 190, 136);
  ctx.font = '10px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#f7ead0';
  ctx.fillText('LANTERN LANE', 190, 143 + 2);
  ctx.restore();
}

function drawUmbrellaStall(ctx, applied) {
  // Difference "umbrella": one stripe fewer on the right.
  ctx.save();
  // Umbrella canopy.
  const stripes = applied.has('umbrella') ? 4 : 5;
  ctx.beginPath();
  ctx.moveTo(196, 196);
  ctx.quadraticCurveTo(268, 138, 340, 196);
  ctx.closePath();
  ctx.fillStyle = '#e84855';
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#ffd166' : '#e84855';
    ctx.beginPath();
    ctx.moveTo(196 + i * 29, 196);
    ctx.lineTo(210 + i * 29, 158);
    ctx.lineTo(224 + i * 29, 196);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#7a2e35';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(196, 196);
  ctx.quadraticCurveTo(268, 138, 340, 196);
  ctx.stroke();
  // Pole.
  ctx.fillStyle = '#4a3226';
  ctx.fillRect(266, 168, 4, 132);
  // Table with jars.
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(216, 272, 104, 30);
  ctx.fillStyle = '#8a5f43';
  ctx.fillRect(216, 272, 104, 7);
  drawJar(ctx, 232, 266, '#ffb63d');
  drawJar(ctx, 258, 266, '#ff6b81');
  drawJar(ctx, 284, 266, '#4fd1c5');
  drawJar(ctx, 308, 266, '#a78bfa');
  ctx.restore();
}

function drawJar(ctx, x, y, color) {
  ctx.fillStyle = 'rgba(247, 234, 208, 0.85)';
  ctx.beginPath();
  ctx.ellipse(x, y, 9, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 7, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(x - 5, y - 13, 10, 4);
}

function drawBasketStall(ctx, applied) {
  // Difference "basket": the basket empties on the right.
  ctx.save();
  ctx.fillStyle = '#7a5a38';
  ctx.beginPath();
  ctx.moveTo(452, 220);
  ctx.lineTo(540, 220);
  ctx.lineTo(528, 300);
  ctx.lineTo(464, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a3f';
  ctx.fillRect(452, 220, 88, 10);
  // Baskets of bread.
  drawBasket(ctx, 478, 240, '#e8b04b', !applied.has('basket'));
  drawBasket(ctx, 514, 246, '#c98a4b', true);
  // Hanging dried peppers.
  ctx.strokeStyle = '#2e2447';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(452, 206);
  ctx.lineTo(452, 232);
  ctx.stroke();
  ctx.fillStyle = '#e84855';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(452, 214 + i * 6, 3.4, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBasket(ctx, x, y, color, full) {
  ctx.fillStyle = '#a8763e';
  ctx.beginPath();
  ctx.ellipse(x, y, 16, 8, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#8a5f43';
  ctx.fillRect(x - 16, y - 2, 32, 4);
  if (full) {
    ctx.fillStyle = color;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x - 9 + i * 9, y - 6, 6, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCat(ctx, applied) {
  // Difference "cat-tail": the curled tail goes limp on the right.
  ctx.save();
  ctx.translate(452, 330);
  // Body.
  ctx.fillStyle = '#3a2f5e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + ears.
  ctx.beginPath();
  ctx.arc(18, -12, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, -20);
  ctx.lineTo(13, -30);
  ctx.lineTo(17, -20);
  ctx.closePath();
  ctx.moveTo(20, -21);
  ctx.lineTo(25, -30);
  ctx.lineTo(28, -20);
  ctx.closePath();
  ctx.fill();
  // Eyes.
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(15, -13, 2, 0, Math.PI * 2);
  ctx.arc(22, -13, 2, 0, Math.PI * 2);
  ctx.fill();
  // Tail.
  ctx.strokeStyle = '#3a2f5e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (applied.has('cat-tail')) {
    ctx.moveTo(-20, 2);
    ctx.quadraticCurveTo(-32, 6, -34, 14);
  } else {
    ctx.moveTo(-20, 2);
    ctx.quadraticCurveTo(-34, -2, -30, -18);
    ctx.quadraticCurveTo(-28, -24, -22, -20);
  }
  ctx.stroke();
  // Whiskers.
  ctx.strokeStyle = 'rgba(247, 234, 208, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(26, -10);
  ctx.lineTo(34, -12);
  ctx.moveTo(26, -8);
  ctx.lineTo(34, -6);
  ctx.stroke();
  ctx.restore();
}

function drawCoin(ctx, applied) {
  // Difference "coin": a gold coin appears on the cobbles on the right.
  if (!applied.has('coin')) return;
  ctx.save();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(150, 318, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98a2e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(150, 318, 4.4, 0, Math.PI * 2);
  ctx.stroke();
  const glow = ctx.createRadialGradient(150, 318, 1, 150, 318, 16);
  glow.addColorStop(0, 'rgba(255, 209, 102, 0.5)');
  glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(132, 300, 36, 36);
  ctx.restore();
}

function drawFireflies(ctx, rng) {
  ctx.save();
  for (let i = 0; i < 12; i += 1) {
    const x = rng.range(20, 540);
    const y = rng.range(150, 280);
    ctx.globalAlpha = rng.range(0.3, 0.9);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draw the night market scene. `applied` holds changed difference ids. */
export function drawMarket(ctx, applied) {
  const rng = new SeededRng(2202);
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = nightGradient(ctx);
  ctx.fillRect(0, 0, W, 320);
  // Stars.
  for (let i = 0; i < 40; i += 1) {
    ctx.globalAlpha = rng.range(0.3, 0.9);
    ctx.fillStyle = '#ffeecf';
    ctx.beginPath();
    ctx.arc(rng.range(6, 554), rng.range(6, 90), rng.range(0.6, 1.6), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawRooftops(ctx);
  drawKite(ctx, applied);
  drawStringLights(ctx, rng.fork(31), applied);
  drawCobbles(ctx, rng.fork(47));
  drawFruitStall(ctx, applied);
  drawSignBoard(ctx, applied);
  drawUmbrellaStall(ctx, applied);
  drawBasketStall(ctx, applied);
  drawCat(ctx, applied);
  drawCoin(ctx, applied);
  drawFireflies(ctx, rng.fork(59));
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(10, 6, 20, 0.35)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
