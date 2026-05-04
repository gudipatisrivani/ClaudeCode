class Enemy {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type; // 'grunt' | 'runner' | 'tank'
    this.dead = false;
    this.hitFlash = 0;
    this.animFrame = 0;
    this.animTimer = 0;
    this.angle = 0;
    this.shootCooldown = 0;
    this.zigTimer = 0;
    this.zigDir = 1;

    switch (type) {
      case 'grunt':
        this.hp = 1; this.maxHp = 1;
        this.speed = 80; this.w = 18; this.h = 18;
        this.score = 10; this.color = '#c0392b';
        break;
      case 'runner':
        this.hp = 1; this.maxHp = 1;
        this.speed = 165; this.w = 14; this.h = 14;
        this.score = 20; this.color = '#e67e22';
        break;
      case 'tank':
        this.hp = 3; this.maxHp = 3;
        this.speed = 50; this.w = 22; this.h = 22;
        this.score = 50; this.color = '#7d3c98';
        break;
    }
  }

  update(dt, player) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    this.angle = Math.atan2(dy, dx);

    // movement
    let mx = (dx / dist) * this.speed;
    let my = (dy / dist) * this.speed;

    if (this.type === 'runner') {
      this.zigTimer += dt;
      if (this.zigTimer > 0.4) { this.zigDir *= -1; this.zigTimer = 0; }
      const perp = this.angle + Math.PI / 2;
      mx += Math.cos(perp) * this.speed * 0.6 * this.zigDir;
      my += Math.sin(perp) * this.speed * 0.6 * this.zigDir;
    }

    this.x += mx * dt;
    this.y += my * dt;

    // tank shoots
    if (this.type === 'tank') {
      this.shootCooldown -= dt;
      if (this.shootCooldown <= 0 && dist < 350) {
        Bullets.fire(this.x, this.y, this.angle, true);
        this.shootCooldown = 2.2;
      }
    }

    // animation
    this.animTimer += dt;
    if (this.animTimer > 0.12) { this.animFrame++; this.animTimer = 0; }

    if (this.hitFlash > 0) this.hitFlash -= dt;
  }

  hit() {
    this.hp--;
    this.hitFlash = 0.1;
    if (this.hp <= 0) {
      this.dead = true;
      Particles.burst(this.x, this.y, this.color, 12, 130);
    } else {
      Particles.burst(this.x, this.y, '#fff', 5, 80);
    }
  }

  getBounds() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    const flash = this.hitFlash > 0;
    if (this.type === 'grunt')  drawGrunt(ctx, this.animFrame, flash);
    if (this.type === 'runner') drawRunner(ctx, this.animFrame, flash);
    if (this.type === 'tank')   drawTank(ctx, this.animFrame, flash, this.hp);
    ctx.restore();
  }
}

const Enemies = {
  pool: [],

  spawn(type, cw, ch) {
    const side = Math.floor(Math.random() * 4);
    let x, y;
    const pad = 20;
    if (side === 0) { x = Math.random() * cw; y = -pad; }
    else if (side === 1) { x = cw + pad; y = Math.random() * ch; }
    else if (side === 2) { x = Math.random() * cw; y = ch + pad; }
    else { x = -pad; y = Math.random() * ch; }
    this.pool.push(new Enemy(x, y, type));
  },

  update(dt, player) {
    for (let i = this.pool.length - 1; i >= 0; i--) {
      this.pool[i].update(dt, player);
      if (this.pool[i].dead) this.pool.splice(i, 1);
    }
  },

  draw(ctx) {
    for (const e of this.pool) e.draw(ctx);
  },

  clear() { this.pool = []; },

  checkBulletCollisions(player) {
    let scored = 0;
    for (const b of Bullets.pool) {
      if (b.isEnemy || b.dead) continue;
      const bb = b.getBounds();
      for (const e of this.pool) {
        if (e.dead) continue;
        const eb = e.getBounds();
        if (rectsOverlap(bb.x, bb.y, bb.w, bb.h, eb.x, eb.y, eb.w, eb.h)) {
          b.dead = true;
          e.hit();
          if (e.dead) scored += e.score;
          break;
        }
      }
    }
    return scored;
  },

  checkPlayerCollision(player) {
    if (player.invincTimer > 0) return;
    const pb = player.getBounds();
    for (const e of this.pool) {
      if (e.dead) continue;
      const eb = e.getBounds();
      if (rectsOverlap(pb.x, pb.y, pb.w, pb.h, eb.x, eb.y, eb.w, eb.h)) {
        player.takeDamage(20);
        break;
      }
    }
    // enemy bullets
    for (const b of Bullets.pool) {
      if (!b.isEnemy || b.dead) continue;
      const bb = b.getBounds();
      if (rectsOverlap(bb.x, bb.y, bb.w, bb.h, pb.x, pb.y, pb.w, pb.h)) {
        b.dead = true;
        player.takeDamage(12);
      }
    }
  },
};
