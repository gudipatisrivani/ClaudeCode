// All pixel-art sprite drawing. ctx is translated/rotated to entity center before calling.

function drawPlayer(ctx, animFrame, isShooting, flashTimer) {
  const f = animFrame % 4;

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs (walk cycle)
  const legOffset = [0, 5, 0, -5][f];
  ctx.fillStyle = '#4a6fa5';
  ctx.fillRect(-5, 4 + legOffset, 4, 8);      // left leg
  ctx.fillRect(1, 4 - legOffset, 4, 8);        // right leg

  // boots
  ctx.fillStyle = '#2a3f5f';
  ctx.fillRect(-6, 11 + legOffset, 5, 3);
  ctx.fillRect(0, 11 - legOffset, 5, 3);

  // body / vest
  ctx.fillStyle = flashTimer > 0 ? '#fff' : '#2d6a4f';
  ctx.fillRect(-7, -6, 14, 12);

  // jacket detail
  ctx.fillStyle = flashTimer > 0 ? '#ccc' : '#1b4332';
  ctx.fillRect(-2, -6, 4, 12);
  ctx.fillRect(-7, -2, 14, 2);

  // arms
  ctx.fillStyle = flashTimer > 0 ? '#fff' : '#2d6a4f';
  ctx.fillRect(-11, -5, 5, 4);   // left arm
  const gunRecoil = isShooting ? 2 : 0;
  ctx.fillRect(6 + gunRecoil, -5, 5, 4);  // right arm (gun side)

  // gun
  ctx.fillStyle = '#aaa';
  ctx.fillRect(10 + gunRecoil, -4, 10, 3);
  ctx.fillStyle = '#888';
  ctx.fillRect(10 + gunRecoil, -5, 4, 5);

  // head
  ctx.fillStyle = flashTimer > 0 ? '#fff' : '#d4a574';
  ctx.fillRect(-6, -16, 12, 12);

  // helmet
  ctx.fillStyle = flashTimer > 0 ? '#ccc' : '#1a472a';
  ctx.fillRect(-7, -17, 14, 6);

  // eyes
  ctx.fillStyle = '#000';
  ctx.fillRect(-3, -12, 2, 2);
  ctx.fillRect(1, -12, 2, 2);
}

function drawGrunt(ctx, animFrame, hitFlash) {
  const f = animFrame % 4;
  const bob = [0, -1, 0, 1][f];

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const base = hitFlash ? '#fff' : '#c0392b';
  const dark = hitFlash ? '#eee' : '#922b21';

  // legs
  ctx.fillStyle = dark;
  ctx.fillRect(-5, 4 + (f < 2 ? 2 : 0), 4, 6);
  ctx.fillRect(1, 4 + (f >= 2 ? 2 : 0), 4, 6);

  // body blob
  ctx.fillStyle = base;
  ctx.fillRect(-8, -8 + bob, 16, 14);

  // darker center stripe
  ctx.fillStyle = dark;
  ctx.fillRect(-2, -8 + bob, 4, 14);

  // claws
  ctx.fillStyle = dark;
  ctx.fillRect(-13, -4 + bob, 6, 3);
  ctx.fillRect(7, -4 + bob, 6, 3);

  // head
  ctx.fillStyle = base;
  ctx.fillRect(-7, -18 + bob, 14, 12);

  // eyes glow
  ctx.fillStyle = hitFlash ? '#000' : '#ff0';
  ctx.fillRect(-4, -14 + bob, 3, 3);
  ctx.fillRect(1, -14 + bob, 3, 3);

  // teeth
  ctx.fillStyle = '#fff';
  ctx.fillRect(-4, -8 + bob, 2, 2);
  ctx.fillRect(-1, -8 + bob, 2, 2);
  ctx.fillRect(2, -8 + bob, 2, 2);
}

function drawRunner(ctx, animFrame, hitFlash) {
  const f = animFrame % 4;
  const lean = [-3, -1, 3, 1][f];

  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  const base = hitFlash ? '#fff' : '#e67e22';
  const dark = hitFlash ? '#ddd' : '#a04000';

  // stretched runner legs
  ctx.fillStyle = dark;
  ctx.fillRect(-4, 2 + (f % 2 === 0 ? 4 : 0), 3, 8);
  ctx.fillRect(1, 2 + (f % 2 === 1 ? 4 : 0), 3, 8);

  ctx.save();
  ctx.rotate((lean * Math.PI) / 180);

  ctx.fillStyle = base;
  ctx.fillRect(-5, -10, 10, 14);

  ctx.fillStyle = dark;
  ctx.fillRect(-9, -6, 5, 3);
  ctx.fillRect(4, -6, 5, 3);

  ctx.fillStyle = base;
  ctx.fillRect(-5, -20, 10, 11);

  ctx.fillStyle = hitFlash ? '#000' : '#ff6600';
  ctx.fillRect(-3, -16, 2, 2);
  ctx.fillRect(1, -16, 2, 2);

  ctx.restore();
}

function drawTank(ctx, animFrame, hitFlash, hp) {
  const f = animFrame % 4;
  const bob = [0, -1, 0, 1][f];

  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const base = hitFlash ? '#fff' : '#7d3c98';
  const dark = hitFlash ? '#ddd' : '#4a235a';
  const armor = hitFlash ? '#eee' : '#9b59b6';

  // legs thick
  ctx.fillStyle = dark;
  ctx.fillRect(-7, 4 + bob, 6, 9);
  ctx.fillRect(1, 4 + bob, 6, 9);

  // bulk body
  ctx.fillStyle = base;
  ctx.fillRect(-12, -10 + bob, 24, 16);

  // armor plates
  ctx.fillStyle = armor;
  ctx.fillRect(-14, -6 + bob, 5, 8);
  ctx.fillRect(9, -6 + bob, 5, 8);
  ctx.fillRect(-12, -12 + bob, 24, 5);

  // HP indicator pips
  for (let i = 0; i < hp; i++) {
    ctx.fillStyle = '#39ff14';
    ctx.fillRect(-5 + i * 5, -14 + bob, 4, 3);
  }

  // head
  ctx.fillStyle = base;
  ctx.fillRect(-9, -22 + bob, 18, 13);

  ctx.fillStyle = armor;
  ctx.fillRect(-10, -24 + bob, 20, 5);

  // eyes
  ctx.fillStyle = hitFlash ? '#000' : '#da39f5';
  ctx.fillRect(-6, -18 + bob, 4, 4);
  ctx.fillRect(2, -18 + bob, 4, 4);

  // gun barrel
  ctx.fillStyle = '#555';
  ctx.fillRect(12, -4 + bob, 12, 4);
}

function drawCrosshair(ctx, x, y) {
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.5;
  const s = 10;
  const g = 4;
  ctx.beginPath();
  ctx.moveTo(x - s, y); ctx.lineTo(x - g, y);
  ctx.moveTo(x + g, y); ctx.lineTo(x + s, y);
  ctx.moveTo(x, y - s); ctx.lineTo(x, y - g);
  ctx.moveTo(x, y + g); ctx.lineTo(x, y + s);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, g, 0, Math.PI * 2);
  ctx.stroke();
}

function drawFloor(ctx, cw, ch) {
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, cw, ch);

  // grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  const sz = 48;
  for (let x = 0; x < cw; x += sz) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke();
  }
  for (let y = 0; y < ch; y += sz) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke();
  }

  // border glow
  const grad = ctx.createLinearGradient(0, 0, 0, ch);
  grad.addColorStop(0, 'rgba(57,255,20,0.06)');
  grad.addColorStop(1, 'rgba(57,255,20,0.02)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, cw, ch);
}
