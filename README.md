# THE LAST TIDE LANTERN

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Clergy1102/muse-best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Clergy1102/muse-best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

*The tide is rising. The light must wake!*

A complete point and click adventure for [make.fun's best-point-and-click-game-20261206-2000 bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
It runs in a desktop browser from static files, offline, with no network request.

## The game

On the last night before the tide turns, a little hermit crab keeps the
tide lantern. The lantern is dark, the wind chime is rusted shut, the lens is
cracked — and a lost paper boat is drifting out to sea. Wake the light in
three steps, and guide the boat home before the tide comes in.

- **Three hotspots, one chain.** Unlock the WIND CHIME with the brass key,
  gather the fireflies, reflect their light into the LIGHT LENS with the
  silver mirror, then ring the TIDE BELL to wake the lighthouse.
- **Two pocket items, both used.** The BRASS KEY opens the chime's salt-eaten
  clasp; the SILVER MIRROR bends firefly light into the broken lens. Used
  items stay in the strip, dimmed with a check.
- **Every step shows.** The chime swings gold, fireflies gather round the
  lantern room, the lens mends with a golden notch, the bell rings light
  across the sea — and the paper boat sails home under the beam.

Win by ringing the tide bell with the lens repaired: the lantern wakes, the
beam sweeps the sea, and the boat finds its way home. *The tide remembers.*

## Controls

Mouse: click an item in your pockets to pick it up, then click a hotspot to
use it. Click the TIDE BELL once the lens is mended. Click empty sea to put
an item down.

## Run it

```
node serve.ts        # then open http://localhost:8080
```

Screenshots are staged by the game's own rules: open
`http://localhost:8080/?shot=start`, `?shot=chime`,
`?shot=lens` or `?shot=end` — each holds one fixed frame of the adventure.

## Files

- `game/index.html` — the page
- `game/src/config.js` — canvas, layout, palette, items, hotspots, dialogue
- `game/src/world.js` — the puzzle state machine: progress, items, hotspots
- `game/src/render.js` — every pixel: sky, sea, rocks, lighthouse, crab, fireflies, boat, dialogue, inventory
- `game/src/input.js` — mouse, hover rings, logical-coordinate mapping
- `game/src/shots.js` — screenshot staging (four fixed states)
- `game/src/main.js` — game boot, screenshot mode, animation loop
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `shots.json` — the four screenshot scenes

## License

MIT. Original game, art, names and code — no assets from any commercial game.
