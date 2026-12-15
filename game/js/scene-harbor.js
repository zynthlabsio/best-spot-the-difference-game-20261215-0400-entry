/* scene-harbor.js — "Harbor at Dusk", level 1.
   A small fishing harbor at the blue hour: lighthouse, cottage, pier, boats
   and gulls. The scene is drawn from one seeded pass, so the left and right
   panels agree everywhere except the seven differences this level hides.
   Each difference is a named branch: when its id is in `applied`, the right
   panel draws the changed version instead of the original. */

import { SeededRng, clamp } from './rng.js';

const W = 560;
const H = 400;

/* ---------- small drawing helpers (shared vocabulary of the scene) ---------- */

function skyGradient(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 240);
  g.addColorStop(0, '#2b2350');
  g.addColorStop(0.45, '#57427a');
  g.addColorStop(0.8, '#c96f4a');
  g.addColorStop(1, '#f2a65e');
  return g;
}

function seaGradient(ctx) {
  const g = ctx.createLinearGradient(0, 235, 0, H);
  g.addColorStop(0, '#e08a52');
  g.addColorStop(0.25, '#7a5a78');
  g.addColorStop(0.6, '#33456e');
  g.addColorStop(1, '#1d2b4d');
  return g;
}

function drawStars(ctx, rng) {
  ctx.save();
  for (let i = 0; i < 46; i += 1) {
    const x = rng.range(6, W - 6);
    const y = rng.range(6, 120);
    const r = rng.range(0.6, 1.8);
    const a = rng.range(0.35, 0.95);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffeecf';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSun(ctx) {
  const g = ctx.createRadialGradient(430, 196, 4, 430, 196, 70);
  g.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  g.addColorStop(0.35, 'rgba(255, 170, 90, 0.55)');
  g.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(350, 116, 160, 160);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(430, 196, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(430, 196, 18, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.arc(18, -6, 20, 0, Math.PI * 2);
  ctx.arc(40, 0, 15, 0, Math.PI * 2);
  ctx.arc(20, 6, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGull(ctx, x, y, size, flap) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.strokeStyle = '#2b2350';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.quadraticCurveTo(-4, -6 - flap, 0, 0);
  ctx.quadraticCurveTo(4, -6 - flap, 10, 0);
  ctx.stroke();
  ctx.restore();
}

function drawGulls(ctx, applied) {
  // Difference "gull": the right panel loses the middle gull.
  const gulls = [
    { x: 78, y: 48, s: 1.0, f: 2 },
    { x: 118, y: 62, s: 0.9, f: -1 },
    { x: 160, y: 44, s: 0.8, f: 3 },
  ];
  gulls.forEach((g, i) => {
    if (i === 1 && applied.has('gull')) return;
    drawGull(ctx, g.x, g.y, g.s, g.f);
  });
}

function drawDistantHeadland(ctx) {
  ctx.fillStyle = '#3a2f5e';
  ctx.beginPath();
  ctx.moveTo(0, 232);
  ctx.quadraticCurveTo(60, 196, 130, 224);
  ctx.quadraticCurveTo(180, 244, 230, 232);
  ctx.lineTo(230, 240);
  ctx.lineTo(0, 240);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e2450';
  ctx.beginPath();
  ctx.moveTo(330, 232);
  ctx.quadraticCurveTo(400, 200, 470, 226);
  ctx.quadraticCurveTo(520, 242, 560, 230);
  ctx.lineTo(560, 240);
  ctx.lineTo(330, 240);
  ctx.closePath();
  ctx.fill();
}

function drawWaves(ctx, rng) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.35)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 7; row += 1) {
    const y = 258 + row * 19;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 14) {
      const wob = Math.sin((x + row * 47) * 0.03) * 2.2;
      if (x === 0) ctx.moveTo(x, y + wob);
      else ctx.lineTo(x, y + wob);
    }
    ctx.stroke();
  }
  ctx.restore();
  // Sun glitter on the water.
  ctx.save();
  for (let i = 0; i < 26; i += 1) {
    const x = 400 + rng.range(-46, 46);
    const y = rng.range(246, 330);
    ctx.globalAlpha = rng.range(0.15, 0.6);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(x, y, rng.range(6, 22), 1.6);
  }
  ctx.restore();
}

function drawLighthouse(ctx, applied) {
  // Difference "lantern-color": amber lamp becomes teal on the right.
  const lampColor = applied.has('lantern-color') ? '#4fd1c5' : '#ffb63d';
  const glowColor = applied.has('lantern-color')
    ? 'rgba(79, 209, 197, 0.5)' : 'rgba(255, 182, 61, 0.55)';
  ctx.save();
  // Light beam sweeping the water.
  ctx.fillStyle = glowColor;
  ctx.beginPath();
  ctx.moveTo(468, 128);
  ctx.lineTo(330, 250);
  ctx.lineTo(330, 296);
  ctx.lineTo(468, 140);
  ctx.closePath();
  ctx.fill();
  // Tower.
  ctx.fillStyle = '#f3e3c2';
  ctx.beginPath();
  ctx.moveTo(452, 262);
  ctx.lineTo(458, 138);
  ctx.lineTo(478, 138);
  ctx.lineTo(484, 262);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = '#c65b4e';
  ctx.fillRect(455, 178, 26, 16);
  ctx.fillRect(453, 222, 30, 16);
  // Gallery + lamp room.
  ctx.fillStyle = '#3a2f5e';
  ctx.fillRect(448, 132, 40, 8);
  ctx.fillStyle = '#241a33';
  ctx.fillRect(454, 108, 28, 26);
  ctx.fillStyle = lampColor;
  ctx.fillRect(458, 112, 20, 18);
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.moveTo(450, 108);
  ctx.lineTo(468, 94);
  ctx.lineTo(486, 108);
  ctx.closePath();
  ctx.fill();
  // Halo.
  const halo = ctx.createRadialGradient(468, 121, 2, 468, 121, 34);
  halo.addColorStop(0, glowColor);
  halo.addColorStop(1, 'rgba(255, 182, 61, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(430, 83, 76, 76);
  ctx.restore();
}

function drawCottage(ctx, applied) {
  // Difference "window": the lit window goes dark on the right.
  ctx.save();
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(368, 208, 56, 44);
  ctx.fillStyle = '#8a5f43';
  ctx.beginPath();
  ctx.moveTo(362, 210);
  ctx.lineTo(396, 182);
  ctx.lineTo(430, 210);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a3226';
  ctx.fillRect(364, 206, 64, 5);
  // Door.
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(410, 226, 12, 26);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(419, 239, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Window.
  ctx.fillStyle = '#241a33';
  ctx.fillRect(376, 216, 18, 16);
  ctx.fillStyle = applied.has('window') ? '#2e2447' : '#ffd166';
  ctx.fillRect(378, 218, 14, 12);
  ctx.strokeStyle = '#241a33';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(385, 218);
  ctx.lineTo(385, 230);
  ctx.moveTo(378, 224);
  ctx.lineTo(392, 224);
  ctx.stroke();
  // Chimney + smoke.
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(414, 186, 9, 18);
  ctx.fillStyle = 'rgba(247, 234, 208, 0.5)';
  ctx.beginPath();
  ctx.arc(420, 178, 5, 0, Math.PI * 2);
  ctx.arc(424, 168, 7, 0, Math.PI * 2);
  ctx.arc(420, 156, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBoat(ctx, applied) {
  // Difference "flag": the mast flag flips direction on the right.
  ctx.save();
  // Hull.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(150, 296);
  ctx.lineTo(252, 296);
  ctx.lineTo(236, 316);
  ctx.lineTo(168, 316);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a85a44';
  ctx.fillRect(150, 296, 102, 5);
  // Mast + sail.
  ctx.fillStyle = '#4a3226';
  ctx.fillRect(199, 210, 4, 88);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.moveTo(204, 216);
  ctx.lineTo(204, 288);
  ctx.lineTo(246, 288);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(36, 26, 51, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(204, 240);
  ctx.lineTo(228, 240);
  ctx.moveTo(204, 264);
  ctx.lineTo(236, 264);
  ctx.stroke();
  // Flag.
  ctx.fillStyle = '#ff6b81';
  ctx.beginPath();
  if (applied.has('flag')) {
    ctx.moveTo(199, 210);
    ctx.lineTo(183, 215);
    ctx.lineTo(199, 221);
  } else {
    ctx.moveTo(203, 210);
    ctx.lineTo(221, 215);
    ctx.lineTo(203, 221);
  }
  ctx.closePath();
  ctx.fill();
  // Reflection.
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(158, 320);
  ctx.lineTo(244, 320);
  ctx.lineTo(232, 336);
  ctx.lineTo(172, 336);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawPier(ctx, applied) {
  ctx.save();
  // Planks.
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(40, 322, 480, 12);
  ctx.fillStyle = '#7a5a38';
  for (let x = 44; x < 516; x += 26) {
    ctx.fillRect(x, 322, 20, 12);
  }
  ctx.strokeStyle = 'rgba(20, 12, 8, 0.6)';
  ctx.lineWidth = 1;
  for (let x = 44; x < 516; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x + 20, 322);
    ctx.lineTo(x + 20, 334);
    ctx.stroke();
  }
  // Posts.
  ctx.fillStyle = '#4a3226';
  ctx.fillRect(56, 334, 10, 44);
  ctx.fillRect(280, 334, 10, 44);
  ctx.fillRect(500, 334, 10, 44);
  // Difference "rope": the coil on the pier disappears on the right.
  if (!applied.has('rope')) {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(96, 330 - i * 2, 16 - i * 3, 6 - i, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(110, 330);
    ctx.quadraticCurveTo(126, 322, 134, 330);
    ctx.stroke();
  }
  // Difference "crate": one extra crate appears on the right.
  drawCrate(ctx, 268, 306, 1.0);
  drawCrate(ctx, 292, 322, 0.85);
  if (applied.has('crate')) drawCrate(ctx, 316, 322, 0.85);
  // Lantern on a post.
  ctx.fillStyle = '#241a33';
  ctx.fillRect(498, 296, 4, 28);
  ctx.fillStyle = '#ffb63d';
  ctx.beginPath();
  ctx.arc(500, 292, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a33';
  ctx.fillRect(496, 282, 8, 4);
  const glow = ctx.createRadialGradient(500, 292, 2, 500, 292, 22);
  glow.addColorStop(0, 'rgba(255, 182, 61, 0.5)');
  glow.addColorStop(1, 'rgba(255, 182, 61, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(476, 268, 48, 48);
  ctx.restore();
}

function drawCrate(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#8a6a3f';
  ctx.fillRect(-14, -14, 28, 28);
  ctx.strokeStyle = '#5d4128';
  ctx.lineWidth = 2;
  ctx.strokeRect(-14, -14, 28, 28);
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.lineTo(14, 14);
  ctx.moveTo(14, -14);
  ctx.lineTo(-14, 14);
  ctx.stroke();
  ctx.restore();
}

function drawFish(ctx, applied) {
  // Difference "fish": the jumping fish is gone on the right.
  if (applied.has('fish')) return;
  ctx.save();
  ctx.translate(250, 312);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#b8c7e0';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, 0);
  ctx.lineTo(20, -6);
  ctx.lineTo(20, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.arc(-8, -2, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Splash rings.
  ctx.strokeStyle = 'rgba(247, 234, 208, 0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(4, 14, 16, 4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(4, 18, 22, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawForegroundReeds(ctx, rng) {
  ctx.save();
  for (let i = 0; i < 9; i += 1) {
    const x = rng.range(8, 60);
    const h = rng.range(24, 52);
    ctx.strokeStyle = '#2f6b4f';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + 4, H - h * 0.6, x + rng.range(-6, 6), H - h);
    ctx.stroke();
  }
  for (let i = 0; i < 6; i += 1) {
    const x = rng.range(520, 556);
    const h = rng.range(20, 44);
    ctx.strokeStyle = '#2f6b4f';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x - 4, H - h * 0.6, x + rng.range(-6, 6), H - h);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBuoy(ctx) {
  ctx.save();
  ctx.fillStyle = '#ff7a3d';
  ctx.beginPath();
  ctx.arc(352, 268, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.fillRect(343, 265, 18, 5);
  ctx.fillStyle = '#241a33';
  ctx.fillRect(350, 254, 4, 10);
  ctx.restore();
}

/** Draw the harbor scene. `applied` is a Set of difference ids to change. */
export function drawHarbor(ctx, applied) {
  const rng = new SeededRng(1101);
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  // Sky.
  ctx.fillStyle = skyGradient(ctx);
  ctx.fillRect(0, 0, W, 240);
  drawStars(ctx, rng.fork(11));
  drawSun(ctx);
  drawCloud(ctx, 90, 96, 1.0, 'rgba(247, 234, 208, 0.28)');
  drawCloud(ctx, 300, 70, 0.8, 'rgba(247, 234, 208, 0.22)');
  drawCloud(ctx, 470, 60, 0.6, 'rgba(247, 234, 208, 0.18)');
  drawGulls(ctx, applied);
  drawDistantHeadland(ctx);
  // Sea.
  ctx.fillStyle = seaGradient(ctx);
  ctx.fillRect(0, 236, W, H - 236);
  drawWaves(ctx, rng.fork(23));
  drawBuoy(ctx);
  drawBoat(ctx, applied);
  drawFish(ctx, applied);
  // Land on the right: lighthouse rock + cottage ground.
  ctx.fillStyle = '#4a3a5e';
  ctx.beginPath();
  ctx.moveTo(430, 262);
  ctx.lineTo(560, 262);
  ctx.lineTo(560, 400);
  ctx.lineTo(430, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2f4e';
  ctx.beginPath();
  ctx.moveTo(340, 252);
  ctx.lineTo(440, 252);
  ctx.lineTo(440, 400);
  ctx.lineTo(340, 400);
  ctx.closePath();
  ctx.fill();
  drawLighthouse(ctx, applied);
  drawCottage(ctx, applied);
  drawPier(ctx, applied);
  drawForegroundReeds(ctx, rng.fork(37));
  // Vignette to hold the frame together.
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(10, 6, 20, 0.35)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
