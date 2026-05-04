// Wave = array of spawn commands: { type, count, interval }
const LEVEL_DEFS = [
  { // Level 1
    waves: [
      [{ type: 'grunt', count: 5, interval: 1.2 }],
      [{ type: 'grunt', count: 8, interval: 0.9 }],
    ]
  },
  { // Level 2
    waves: [
      [{ type: 'grunt', count: 6, interval: 1.0 }, { type: 'runner', count: 3, interval: 2.0 }],
      [{ type: 'runner', count: 6, interval: 0.8 }, { type: 'grunt', count: 4, interval: 1.2 }],
      [{ type: 'grunt', count: 8, interval: 0.7 }, { type: 'runner', count: 4, interval: 1.0 }],
    ]
  },
  { // Level 3
    waves: [
      [{ type: 'grunt', count: 6, interval: 0.9 }, { type: 'tank', count: 1, interval: 5.0 }],
      [{ type: 'runner', count: 8, interval: 0.6 }, { type: 'tank', count: 2, interval: 4.0 }],
      [{ type: 'grunt', count: 10, interval: 0.7 }, { type: 'runner', count: 5, interval: 0.9 }, { type: 'tank', count: 2, interval: 4.5 }],
    ]
  },
];

function getLevelDef(levelNum) {
  if (levelNum <= LEVEL_DEFS.length) return LEVEL_DEFS[levelNum - 1];
  // Procedural escalation beyond defined levels
  const base = LEVEL_DEFS[LEVEL_DEFS.length - 1];
  const extra = levelNum - LEVEL_DEFS.length;
  return {
    waves: base.waves.map(wave => wave.map(cmd => ({
      ...cmd,
      count: Math.floor(cmd.count * (1 + extra * 0.4)),
      interval: Math.max(0.3, cmd.interval * (1 - extra * 0.08)),
    }))).concat([
      [
        { type: 'grunt',  count: 6 + extra * 3, interval: 0.5 },
        { type: 'runner', count: 4 + extra * 2, interval: 0.7 },
        { type: 'tank',   count: 2 + extra,     interval: 3.5 },
      ]
    ]),
  };
}

class LevelManager {
  constructor() {
    this.levelNum = 1;
    this.waveIndex = 0;
    this.spawnQueue = []; // [{ type, remaining, timer, interval }]
    this.totalToSpawn = 0;
    this.spawnedCount = 0;
    this.levelDef = null;
    this.done = false;
  }

  startLevel(num) {
    this.levelNum = num;
    this.waveIndex = 0;
    this.done = false;
    this.levelDef = getLevelDef(num);
    this._loadWave(0);
  }

  _loadWave(wi) {
    this.waveIndex = wi;
    const wave = this.levelDef.waves[wi];
    this.spawnQueue = wave.map(cmd => ({
      type: cmd.type,
      remaining: cmd.count,
      timer: 0,
      interval: cmd.interval,
    }));
    this.spawnedCount = 0;
    this.totalToSpawn = wave.reduce((s, c) => s + c.count, 0);
  }

  get currentWave() { return this.waveIndex + 1; }
  get totalWaves()  { return this.levelDef ? this.levelDef.waves.length : 1; }

  update(dt, cw, ch) {
    for (const q of this.spawnQueue) {
      if (q.remaining <= 0) continue;
      q.timer -= dt;
      if (q.timer <= 0) {
        Enemies.spawn(q.type, cw, ch);
        q.remaining--;
        this.spawnedCount++;
        q.timer = q.interval;
      }
    }
  }

  // Call each frame after enemy updates
  checkAdvance() {
    const allSpawned = this.spawnQueue.every(q => q.remaining <= 0);
    const allDead = Enemies.pool.length === 0;

    if (allSpawned && allDead) {
      const nextWave = this.waveIndex + 1;
      if (nextWave < this.levelDef.waves.length) {
        this._loadWave(nextWave);
        return 'next-wave';
      } else {
        this.done = true;
        return 'level-clear';
      }
    }
    return null;
  }
}
