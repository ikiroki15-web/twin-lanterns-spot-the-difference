# Twin Lanterns — Spot the Difference

[![make.fun](https://make.fun/badge.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game for the make.fun bounty
"Make the best spot the difference game". Three hand-drawn procedural
scenes — Lantern Harbor, Clockwork Garden and Starlight Market — each
painted twice by the same canvas code, with 10, 11 and 12 differences
hidden between the twins.

## How to play

- Click a difference in either picture, or steer the crosshair with the
  arrow keys (Shift for big steps, Tab switches picture) and press Enter.
- Found differences get a teal ring and check on both pictures; the big
  counter always shows how many are left.
- Wrong clicks cost score and, in Classic/Blitz, seconds off the clock.
- `H` spends a hint (a lantern glows near one difference), `P` pauses,
  `R` restarts, `1`/`2`/`3` pick Relaxed/Classic/Blitz, `M` mutes.
- Combos reward fast finds; finishing a scene earns time and clean-run
  bonuses and a 1–3 star rating.

## Run it

Static files, no build step, no network: open `game/index.html` in a
desktop browser, or serve it:

```
node serve.ts        # http://localhost:8080
```

Hand-in (writes `out/dossier.json` like the grader):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/src/scenes.js` — the three scenes and their difference lists
- `game/src/art.js` — shared canvas drawing helpers (lanterns, boats, cats…)
- `game/src/main.js` — game state, HUD, markers, input, screenshot presets
- `game/src/audio.js` — WebAudio synth sound effects, no audio files
- `main.ts` — copies `game/` + `screenshots/` out and builds the dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed. All art, names and sounds are original and generated in code.
