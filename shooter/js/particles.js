const Particles = {
  pool: [],

  burst(x, y, color, count = 8, speed = 120) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const s = speed * (0.5 + Math.random());
      this.pool.push({
        x, y,
        vx: Math.cos(angle) * s,
        vy: Math.sin(angle) * s,
        life: 1,
        decay: 1.8 + Math.random() * 1.5,
        color,
        size: 2 + Math.random() * 3,
      });
    }
  },

  muzzleFlash(x, y, angle) {
    for (let i = 0; i < 6; i++) {
      const a = angle + (Math.random() - 0.5) * 0.8;
      const s = 200 + Math.random() * 200;
      this.pool.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 1, decay: 6, color: '#ffe033', size: 2 + Math.random() * 2,
      });
    }
  },

  update(dt) {
    for (let i = this.pool.length - 1; i >= 0; i--) {
      const p = this.pool[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.life -= p.decay * dt;
      if (p.life <= 0) this.pool.splice(i, 1);
    }
  },

  draw(ctx) {
    for (const p of this.pool) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  },

  clear() { this.pool = []; },
};
