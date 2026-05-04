const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

// Canvas sizing
function resize() {
  const scale = Math.min(window.innerWidth / 800, window.innerHeight / 600);
  canvas.width  = 800;
  canvas.height = 600;
  canvas.style.width  = Math.floor(800 * scale) + 'px';
  canvas.style.height = Math.floor(600 * scale) + 'px';
}
resize();
window.addEventListener('resize', resize);

const CW = 800, CH = 600;

// State
let state = 'MENU'; // MENU | PLAYING | LEVEL_CLEAR | GAME_OVER
let player, levelMgr;
let clearTimer = 0;
let hiScore = parseInt(localStorage.getItem('tds_hi') || '0');

// Input
const keys = { up: false, down: false, left: false, right: false };
let aimX = CW / 2, aimY = CH / 2;
let mouseDown = false;

window.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp'    || e.key === 'w') keys.up    = true;
  if (e.key === 'ArrowDown'  || e.key === 's') keys.down  = true;
  if (e.key === 'ArrowLeft'  || e.key === 'a') keys.left  = true;
  if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true;

  if (e.key === 'Enter') {
    if (state === 'MENU')      startGame();
    if (state === 'GAME_OVER') { state = 'MENU'; }
  }
});

window.addEventListener('keyup', e => {
  if (e.key === 'ArrowUp'    || e.key === 'w') keys.up    = false;
  if (e.key === 'ArrowDown'  || e.key === 's') keys.down  = false;
  if (e.key === 'ArrowLeft'  || e.key === 'a') keys.left  = false;
  if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false;
});

canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CW / rect.width;
  const scaleY = CH / rect.height;
  aimX = (e.clientX - rect.left) * scaleX;
  aimY = (e.clientY - rect.top)  * scaleY;
});

canvas.addEventListener('mousedown', () => { mouseDown = true; });
canvas.addEventListener('mouseup',   () => { mouseDown = false; });

function startGame() {
  Bullets.clear();
  Enemies.clear();
  Particles.clear();
  player = new Player(CW / 2, CH / 2);
  levelMgr = new LevelManager();
  levelMgr.startLevel(1);
  state = 'PLAYING';
}

function nextLevel() {
  Bullets.clear();
  Particles.clear();
  levelMgr.startLevel(levelMgr.levelNum + 1);
  // Restore a bit of HP
  player.hp = Math.min(player.maxHp, player.hp + 25);
  state = 'PLAYING';
}

// Game loop
let last = 0;
function loop(ts) {
  const dt = Math.min((ts - last) / 1000, 0.05);
  last = ts;

  update(dt);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(ts => { last = ts; requestAnimationFrame(loop); });

function update(dt) {
  UI.update(dt);

  if (state === 'PLAYING') {
    if (mouseDown) player.tryShoot();

    player.update(dt, keys, aimX, aimY, CW, CH);
    levelMgr.update(dt, CW, CH);
    Enemies.update(dt, player);
    Bullets.update(dt, CW, CH);
    Particles.update(dt);

    // Collisions
    const scored = Enemies.checkBulletCollisions(player);
    player.score += scored;
    Enemies.checkPlayerCollision(player);

    if (player.dead) {
      if (player.score > hiScore) {
        hiScore = player.score;
        localStorage.setItem('tds_hi', hiScore);
      }
      state = 'GAME_OVER';
      return;
    }

    const advance = levelMgr.checkAdvance();
    if (advance === 'level-clear') {
      if (player.score > hiScore) {
        hiScore = player.score;
        localStorage.setItem('tds_hi', hiScore);
      }
      state = 'LEVEL_CLEAR';
      clearTimer = 3.0;
    }
  }

  if (state === 'LEVEL_CLEAR') {
    Particles.update(dt);
    clearTimer -= dt;
    if (clearTimer <= 0) nextLevel();
  }
}

function render() {
  ctx.clearRect(0, 0, CW, CH);

  if (state === 'MENU') {
    UI.drawMenu(ctx, CW, CH, hiScore);
    return;
  }

  if (state === 'GAME_OVER') {
    drawFloor(ctx, CW, CH);
    UI.drawGameOver(ctx, CW, CH, player.score, hiScore);
    return;
  }

  // Floor
  drawFloor(ctx, CW, CH);

  // Game objects
  Particles.draw(ctx);
  Bullets.draw(ctx);
  Enemies.draw(ctx);
  player.draw(ctx);

  // Crosshair
  drawCrosshair(ctx, aimX, aimY);

  // HUD
  UI.drawHUD(ctx, CW, CH, player, levelMgr);

  // Scanlines on top
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let y = 0; y < CH; y += 4) ctx.fillRect(0, y, CW, 2);

  if (state === 'LEVEL_CLEAR') {
    UI.drawLevelClear(ctx, CW, CH, levelMgr.levelNum, player.score);
  }
}
