# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the games

No build system or server required. Open the files directly in a browser:

- **Tic Tac Toe**: open `tictactoe.html`
- **Shooter**: open `shooter/index.html`

## Repository structure

Two standalone browser games, no dependencies, no package manager.

- `tictactoe.html` — self-contained single file (HTML + CSS + JS inline)
- `shooter/` — multi-file canvas game loaded via `<script>` tags

## Shooter architecture

The shooter is vanilla JS with no modules. All state lives in globals; the script load order in `index.html` is a hard dependency:

```
particles.js → bullet.js → renderer.js → player.js → enemy.js → level.js → ui.js → main.js
```

**Global singletons**: `Bullets`, `Enemies`, `Particles`, `UI` (objects with `pool`, `update`, `draw`, `clear`). `Player` and `LevelManager` are instantiated per-game in `main.js`.

**Game loop** (`main.js`): `requestAnimationFrame` with delta-time capped at 50ms. State machine: `MENU → PLAYING → LEVEL_CLEAR → GAME_OVER`.

**Collision detection**: AABB only, via `rectsOverlap()` defined at the bottom of `bullet.js`. All entities expose `getBounds()` returning `{x, y, w, h}` anchored at the top-left.

**Rendering** (`renderer.js`): pure pixel-art drawn with `fillRect`/`ellipse`. Every draw function receives a `ctx` that is already translated and rotated to the entity's center — do not apply transforms inside draw functions.

**Level system** (`level.js`): 3 hand-authored levels in `LEVEL_DEFS`. Beyond level 3, `getLevelDef()` procedurally escalates counts and tightens spawn intervals. Each level is an array of waves; each wave is an array of `{type, count, interval}` spawn commands.

**Enemy types** (`enemy.js`): `grunt` (slow, 1 HP, melee), `runner` (fast zigzag, 1 HP, melee), `tank` (slow, 3 HP, shoots back every 2.2 s within 350 px). To add a new type: add stats to the `Enemy` constructor switch, add a draw function in `renderer.js`, and reference it in `LEVEL_DEFS`.

**Hi-score** persisted in `localStorage` under key `tds_hi`.

**Canvas**: logical size fixed at 800×600; scaled to the window via CSS `style.width/height` — never change `canvas.width/height` at runtime.

## Git workflow

**Commit and push after every meaningful unit of work** — a feature added, a bug fixed, a file created or significantly changed. Never leave work uncommitted at the end of a session.

- Stage only the files relevant to the change (avoid `git add .`)
- Write concise, present-tense commit messages that describe what changed and why (e.g. `Add shield power-up to player`, not `changes`)
- Always push immediately after committing: `git push`
- Remote: `origin/main` → `https://github.com/gudipatisrivani/ClaudeCode`

This ensures the project is always recoverable and easy to revert to any prior state.
