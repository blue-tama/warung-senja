# Warung Senja — Misteri Kunci Mbok Darmi

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/blue-tama/warung-senja/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/blue-tama/warung-senja/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure set in a small Javanese roadside warung at dusk.
Raka, a young traveller, arrives to find Mbok Darmi worried: the key to her
spice cabinet is gone, and tonight's wedang jahe cannot be brewed without it.
An original story, original art, original music — nothing borrowed from any
other game.

## How to play

- **Click the ground** — Raka walks there.
- **Click a person or object** — Raka walks over, then talks, takes, or uses it.
- **Click an item in the inventory strip** to select it, then click a hotspot
  to use it there (fish for the cat, key for the cabinet, jahe and gula aren
  for the kettle, wedang for Mbok Darmi).
- **Click a dialogue line** to finish it, click again to close it.
- **M** mutes the sound, **Esc** drops the selected item, **R** restarts a win.

## The quest

1. Talk to Mbok Darmi — the key is missing, and Si Oren the ginger cat is
   the prime suspect.
2. Take ikan asin from the fish basket.
3. Give the fish to Si Oren — he drops the brass key.
4. Unlock the spice cabinet and take the jahe and gula aren.
5. Brew both in the kettle, take the cup, and serve the wedang to Mbok Darmi.

Mbok Darmi remembers every step: her lines change as the story moves, and the
old radio, the hanging lantern, and the cat all answer back in their own way.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no network
requests. Every sound is synthesised with WebAudio; every picture is drawn on
the canvas. Screenshots live in `screenshots/` (the first by name is the cover).

## Layout

- `game/index.html` — the page shell.
- `game/src/config.js` — canvas, hotspots, items, quest stages.
- `game/src/art.js` — the painted warung scene (sky, Lawu, warung, props).
- `game/src/characters.js` — Raka, Mbok Darmi, and Si Oren.
- `game/src/dialogue.js` — every spoken line, and Mbok Darmi's memory.
- `game/src/inventory.js` — the inventory strip and its item icons.
- `game/src/puzzles.js` — the story engine: acts, uses, brewing, scoring.
- `game/src/input.js` — pointer and keyboard, hover verbs, click routing.
- `game/src/audio.js` — synthesised sounds and the radio melody.
- `game/src/shots.js` — screenshot poses that play the real game forward.
- `game/src/main.js` — state, loop, HUD, title and win screens.
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes the dossier).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
