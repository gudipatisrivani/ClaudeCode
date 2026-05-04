const UI = {
  blinkTimer: 0,
  blinkOn: true,

  update(dt) {
    this.blinkTimer += dt;
    if (this.blinkTimer > 0.5) { this.blinkOn = !this.blinkOn; this.blinkTimer = 0; }
  },

  drawMenu(ctx, cw, ch, hiScore) {
    // Background
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, cw, ch);

    // Scanlines
    this._scanlines(ctx, cw, ch);

    // Title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 56px monospace';
    ctx.fillText('TOP-DOWN', cw / 2, ch / 2 - 120);
    ctx.fillStyle = '#ffe033';
    ctx.font = 'bold 64px monospace';
    ctx.fillText('SHOOTER', cw / 2, ch / 2 - 55);

    // Subtitle
    ctx.fillStyle = '#555';
    ctx.font = '16px monospace';
    ctx.fillText('ARROW KEYS TO MOVE  |  MOUSE TO AIM  |  CLICK TO SHOOT', cw / 2, ch / 2 + 10);

    // Blink prompt
    if (this.blinkOn) {
      ctx.fillStyle = '#39ff14';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('[ PRESS ENTER TO START ]', cw / 2, ch / 2 + 65);
    }

    // Hi score
    if (hiScore > 0) {
      ctx.fillStyle = '#888';
      ctx.font = '16px monospace';
      ctx.fillText(`HI-SCORE: ${hiScore}`, cw / 2, ch / 2 + 110);
    }

    // Corner decoration
    this._corners(ctx, cw, ch);
  },

  drawHUD(ctx, cw, ch, player, levelMgr) {
    // Health bar
    const bw = 180, bh = 14;
    const bx = 20, by = 20;
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(bx, by, bw, bh);
    const hpRatio = player.hp / player.maxHp;
    ctx.fillStyle = hpRatio > 0.5 ? '#39ff14' : hpRatio > 0.25 ? '#ffe033' : '#ff3131';
    ctx.fillRect(bx, by, bw * hpRatio, bh);
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = '#aaa';
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`HP ${player.hp}/${player.maxHp}`, bx, by + bh + 13);

    // Score (top right)
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffe033';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`${player.score}`, cw - 20, 38);
    ctx.fillStyle = '#555';
    ctx.font = '11px monospace';
    ctx.fillText('SCORE', cw - 20, 52);

    // Level / Wave (top center)
    ctx.textAlign = 'center';
    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`LEVEL ${levelMgr.levelNum}`, cw / 2, 30);
    ctx.fillStyle = '#555';
    ctx.font = '12px monospace';
    ctx.fillText(`WAVE ${levelMgr.currentWave} / ${levelMgr.totalWaves}`, cw / 2, 48);

    // Enemies remaining
    const rem = Enemies.pool.length;
    if (rem > 0) {
      ctx.fillStyle = '#c0392b';
      ctx.font = '12px monospace';
      ctx.fillText(`ENEMIES: ${rem}`, cw / 2, 65);
    }
  },

  drawLevelClear(ctx, cw, ch, levelNum, score) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, cw, ch);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#39ff14';
    ctx.font = 'bold 48px monospace';
    ctx.fillText(`LEVEL ${levelNum} CLEAR`, cw / 2, ch / 2 - 40);

    ctx.fillStyle = '#ffe033';
    ctx.font = '24px monospace';
    ctx.fillText(`SCORE: ${score}`, cw / 2, ch / 2 + 20);

    if (this.blinkOn) {
      ctx.fillStyle = '#aaa';
      ctx.font = '16px monospace';
      ctx.fillText('GET READY...', cw / 2, ch / 2 + 70);
    }
  },

  drawGameOver(ctx, cw, ch, score, hiScore) {
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, cw, ch);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff3131';
    ctx.font = 'bold 60px monospace';
    ctx.fillText('GAME OVER', cw / 2, ch / 2 - 60);

    ctx.fillStyle = '#ffe033';
    ctx.font = '26px monospace';
    ctx.fillText(`SCORE: ${score}`, cw / 2, ch / 2 + 10);

    ctx.fillStyle = '#888';
    ctx.font = '18px monospace';
    ctx.fillText(`HI-SCORE: ${hiScore}`, cw / 2, ch / 2 + 45);

    if (this.blinkOn) {
      ctx.fillStyle = '#39ff14';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('[ PRESS ENTER TO MENU ]', cw / 2, ch / 2 + 100);
    }
  },

  _scanlines(ctx, cw, ch) {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < ch; y += 4) {
      ctx.fillRect(0, y, cw, 2);
    }
  },

  _corners(ctx, cw, ch) {
    ctx.strokeStyle = '#39ff14';
    ctx.lineWidth = 2;
    const s = 30;
    [[0,0,1,1],[cw,0,-1,1],[0,ch,1,-1],[cw,ch,-1,-1]].forEach(([x,y,dx,dy]) => {
      ctx.beginPath();
      ctx.moveTo(x + dx*s, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy*s);
      ctx.stroke();
    });
  },
};
