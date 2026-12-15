/* particles.js — sparkles, rings and confetti on a single overlay canvas.
   Particles are drawn above both picture panels (one full-stage layer would
   need DOM juggling, so each panel owns a particle list and the renderer
   draws them after the scene). They are purely cosmetic: no gameplay logic
   reads them. */

import { easeOutCubic } from './rng.js';

export class Particle {
  constructor(opts) {
    this.x = opts.x;
    this.y = opts.y;
    this.vx = opts.vx || 0;
    this.vy = opts.vy || 0;
    this.life = opts.life || 0.8;
    this.age = 0;
    this.size = opts.size || 3;
    this.color = opts.color || '#ffd166';
    this.kind = opts.kind || 'spark';
    this.rotation = opts.rotation || 0;
    this.spin = opts.spin || 0;
    this.gravity = opts.gravity || 0;
  }

  update(dt) {
    this.age += dt;
    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotation += this.spin * dt;
  }

  get done() {
    return this.age >= this.life;
  }

  get alpha() {
    const t = this.age / this.life;
    return t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
  }
}

export class ParticleLayer {
  constructor() {
    this.particles = [];
    this.rings = [];
  }

  clear() {
    this.particles.length = 0;
    this.rings.length = 0;
  }

  /** A burst of golden sparks at a found difference. */
  burst(x, y, count, color) {
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.6;
      const speed = 40 + Math.random() * 90;
      this.particles.push(new Particle({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        life: 0.6 + Math.random() * 0.5,
        size: 2 + Math.random() * 3.5,
        color: color || '#ffd166',
        kind: 'spark',
        gravity: 160,
      }));
    }
  }

  /** Soft rising embers, used when a level is cleared. */
  embers(x, y, count) {
    for (let i = 0; i < count; i += 1) {
      this.particles.push(new Particle({
        x: x + (Math.random() - 0.5) * 260,
        y: y + Math.random() * 40,
        vx: (Math.random() - 0.5) * 14,
        vy: -28 - Math.random() * 42,
        life: 1.4 + Math.random() * 1.2,
        size: 2 + Math.random() * 3,
        color: Math.random() < 0.5 ? '#ffb63d' : '#ff7a3d',
        kind: 'ember',
      }));
    }
  }

  /** Confetti for the victory screen. */
  confetti(width, height, count) {
    const colors = ['#ffd166', '#4fd1c5', '#ff6b81', '#f4c95d', '#a78bfa'];
    for (let i = 0; i < count; i += 1) {
      this.particles.push(new Particle({
        x: Math.random() * width,
        y: -10 - Math.random() * 60,
        vx: (Math.random() - 0.5) * 30,
        vy: 60 + Math.random() * 90,
        life: 2.2 + Math.random() * 1.4,
        size: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        kind: 'confetti',
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 8,
        gravity: 30,
      }));
    }
  }

  /** An expanding ring drawn around a found difference. */
  ring(x, y, color) {
    this.rings.push({
      x, y,
      age: 0,
      life: 0.7,
      maxRadius: 34,
      color: color || '#ffd166',
    });
  }

  /** A red X flash for a wrong click. */
  missCross(x, y) {
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2;
      this.particles.push(new Particle({
        x, y,
        vx: Math.cos(angle) * 55,
        vy: Math.sin(angle) * 55,
        life: 0.35,
        size: 2.5,
        color: '#ff6b81',
        kind: 'spark',
      }));
    }
  }

  update(dt) {
    for (const p of this.particles) p.update(dt);
    this.particles = this.particles.filter((p) => !p.done);
    for (const r of this.rings) r.age += dt;
    this.rings = this.rings.filter((r) => r.age < r.life);
  }

  draw(ctx) {
    ctx.save();
    for (const r of this.rings) {
      const t = r.age / r.life;
      const radius = 6 + (r.maxRadius - 6) * easeOutCubic(t);
      ctx.globalAlpha = (1 - t) * 0.9;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      if (p.kind === 'confetti') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      } else if (p.kind === 'ember') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - p.age / p.life * 0.5), 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Four-point star spark.
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s);
        ctx.quadraticCurveTo(p.x, p.y, p.x + s, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + s);
        ctx.quadraticCurveTo(p.x, p.y, p.x - s, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - s);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
