# Lentera Terakhir — The Last Lighthouse

A complete point-and-click adventure for the make.fun bounty
"Make the best point and click game". Original story, art and names;
everything is drawn on one canvas, no external assets, no network.

## The story

Dusk falls over the coast and the lighthouse lamp has gone out. Mira, the
young keeper, must relight it before the ships lose the shore. The great
lens is locked in the sea-chest, Oren the ginger cat is asleep on the rug,
and the brass telescope waits by the window.

## How to play

- **Explore with the mouse** — hotspots glow gold and name themselves on
  hover: the brass telescope, the locked sea-chest, Oren the cat, and Mira.
- **Inventory** (bottom strip) holds two objects: the **brass key** and the
  **oil lantern**. Click an item to pick it up, then click where to use it.
- **The puzzle:** use the brass key on the sea-chest → take the great lens
  → fit the lens into the telescope → look through the telescope to light
  the lamp and win. Wrong combinations only answer with a gentle line —
  there is no dead end. Mira remembers what you found and her lines change.
- **Restart** after winning with `R` or `Esc`.

## How to run

Any static server works, for example from the repository root:

```sh
python3 -m http.server 8080 --directory game
```

then open <http://localhost:8080> in desktop Chrome.

Screenshot presets (deterministic, one frozen frame each):

```sh
http://localhost:8080/?shot=start&seed=1
http://localhost:8080/?shot=play&seed=1
http://localhost:8080/?shot=dialogue&seed=1
http://localhost:8080/?shot=end&seed=1
```

## Layout

- `game/index.html` — the page, one canvas
- `game/src/config.js` — sizes, palette, hotspots, dialogue lines
- `game/src/random.js` — seeded generator (stars, dust, waves)
- `game/src/world.js` — state, hotspots, puzzle logic
- `game/src/render.js` — all canvas painting
- `game/src/input.js` — mouse hover/click, keyboard
- `game/src/shots.js` — `?shot=` presets for the screenshots
- `game/src/main.js` — loop and wiring
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes
  `dossier.json` with `buildDossier`)

Repository: `promanusia37/lentera-terakhir-pointclick` — MIT licensed.
