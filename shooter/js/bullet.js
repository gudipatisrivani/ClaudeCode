class Bullet {
  constructor(x, y, angle, isEnemy = false) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.isEnemy = isEnemy;
    this.speed = isEnemy ? 280 : 620;
    this.w = isEnemy ? 6 : 5;
    this.h = isEnemy ? 6 : 3;
    this.color = isEnemy ? '#ff3131' : '#ffe033';
    this.dead = false;
  }

  update(dt, cw, ch) {
    this.x += Math.cos(this.angle) * this.speed * dt;
    this.y += Math.sin(this.angle) * this.speed * dt;
    if (this.x < -20 || this.x > cw + 20 || this.y < -20 || this.y > ch + 20) {
      this.dead = true;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
    // glow trail
    ctx.globalAlpha = 0.35;
    ctx.fillRect(-this.w, -this.h / 2, this.w * 2, this.h);
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  getBounds() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }
}

const Bullets = {
  pool: [],

  fire(x, y, angle, isEnemy = false) {
    this.pool.push(new Bullet(x, y, angle, isEnemy));
  },

  update(dt, cw, ch) {
    for (let i = this.pool.length - 1; i >= 0; i--) {
      this.pool[i].update(dt, cw, ch);
      if (this.pool[i].dead) this.pool.splice(i, 1);
    }
  },

  draw(ctx) {
    for (const b of this.pool) b.draw(ctx);
  },

  clear() { this.pool = []; },
};

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}
