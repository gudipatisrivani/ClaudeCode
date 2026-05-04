class Player {
  constructor(cx, cy) {
    this.x = cx;
    this.y = cy;
    this.w = 20;
    this.h = 20;
    this.speed = 200;
    this.hp = 100;
    this.maxHp = 100;
    this.angle = 0;
    this.animFrame = 0;
    this.animTimer = 0;
    this.shootCooldown = 0;
    this.shootTimer = 0;   // recoil visual
    this.flashTimer = 0;
    this.dead = false;
    this.score = 0;
    this.invincTimer = 0;
  }

  update(dt, keys, aimX, aimY, cw, ch) {
    // movement
    let dx = 0, dy = 0;
    if (keys.left)  dx -= 1;
    if (keys.right) dx += 1;
    if (keys.up)    dy -= 1;
    if (keys.down)  dy += 1;

    if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }

    this.x = Math.max(this.w, Math.min(cw - this.w, this.x + dx * this.speed * dt));
    this.y = Math.max(this.h, Math.min(ch - this.h, this.y + dy * this.speed * dt));

    // aim
    this.angle = Math.atan2(aimY - this.y, aimX - this.x);

    // animation
    const moving = dx !== 0 || dy !== 0;
    if (moving) {
      this.animTimer += dt;
      if (this.animTimer > 0.1) { this.animFrame++; this.animTimer = 0; }
    } else {
      this.animFrame = 0; this.animTimer = 0;
    }

    // timers
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.shootTimer > 0)    this.shootTimer -= dt;
    if (this.flashTimer > 0)    this.flashTimer -= dt;
    if (this.invincTimer > 0)   this.invincTimer -= dt;
  }

  tryShoot() {
    if (this.shootCooldown > 0 || this.dead) return false;
    this.shootCooldown = 0.25;
    this.shootTimer = 0.08;
    // muzzle tip position (offset in facing direction)
    const mx = this.x + Math.cos(this.angle) * 20;
    const my = this.y + Math.sin(this.angle) * 20;
    Particles.muzzleFlash(mx, my, this.angle);
    Bullets.fire(mx, my, this.angle, false);
    return true;
  }

  takeDamage(amount) {
    if (this.invincTimer > 0) return;
    this.hp -= amount;
    this.flashTimer = 0.15;
    this.invincTimer = 0.6;
    Particles.burst(this.x, this.y, '#ff3131', 10, 150);
    if (this.hp <= 0) { this.hp = 0; this.dead = true; }
  }

  getBounds() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    drawPlayer(ctx, this.animFrame, this.shootTimer > 0, this.flashTimer > 0 ? 1 : 0);
    ctx.restore();
  }
}
