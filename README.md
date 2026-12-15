[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zynthlabsio/best-spot-the-difference-game-20261215-0400-entry/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zynthlabsio/best-spot-the-difference-game-20261215-0400-entry/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

# Lantern Lane — Spot the Difference

A complete, original spot-the-difference game for the
[make.fun bounty](https://make.fun/c/best-spot-the-difference-game-20261215-0400).
Two lantern-lit pictures hang side by side; they look identical, and they
are not. Find every difference before the lanterns burn down.

## Play

Serve `game/` with any static server and open `index.html` — no build step,
no network request, everything (art, sound, fonts) is a file under `game/`
or synthesized in code:

```sh
node serve.ts   # then open http://localhost:8080
```

- **5 hand-drawn scenes** (Harbor at Dusk, Night Market Lane, The Old
  Library, Moon Garden, Clockwork Attic) with **7–12 differences each** —
  46 in all — rising in difficulty.
- **Click** a difference on either picture to mark it with a gold ring.
  A wrong click costs 3 seconds and breaks your combo; clean streaks
  multiply points up to ×3.
- **Hints** (H, 3 per level, −50 pts) pulse the hardest remaining
  difference; **magnifier** (Z) zooms the scene under your cursor.
- **Timer, score, combo, accuracy, stars** (1–3 per level), best score and
  unlocked levels saved on-device; synthesized WebAudio chimes and a
  music-box loop — no audio files.
- Keyboard: `H` hint · `Z` zoom · `M` sound · `P` pause · `R` restart ·
  `1–5` jump to a level.

## Layout

- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.
- `game/index.html`, `game/style.css` — page and lantern-lit theme.
- `game/js/` — one job per file: `main.js` (bootstrap + wiring),
  `renderer.js` (both panels), `levels.js` (flow + clock + scoring),
  `differences.js` (hit-testing + markers), `hints.js`, `hud.js`,
  `screens.js` (title/pause/clear/victory), `input.js`, `particles.js`,
  `audio.js` (synthesized sound), `rng.js`, `stats.js`, `storage.js`,
  `tutorial.js`, `shots.js` (screenshot staging), `scenes-data.js`
  (level + difference definitions) and one `scene-*.js` painter per scene.

Screenshots in `screenshots/` are real renders of the game's own code in a
headless browser (`?shot=cover|play|garden|win`, see `shots.json`).

## License

MIT — see `LICENSE`.
