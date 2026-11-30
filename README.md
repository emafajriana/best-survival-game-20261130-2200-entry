# ASHFALL ISLE — Survive the Volcano

[![rank](https://make.fun/badge/best-survival-game-20261130-2200/emafajriana/best-survival-game-20261130-2200-entry/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/emafajriana/best-survival-game-20261130-2200-entry/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![badge](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

**8 Expeditions · 22 Crafts · 19 Upgrades · 22 Feats** — a complete original
survival game for the make.fun bounty
[best-survival-game-20261130-2200](https://make.fun/bounty/best-survival-game-20261130-2200).
It runs offline in a desktop browser from static files: no network, no libraries,
own code, own art, own names.

You are **Mara Voss, cartographer**. Your ship broke on the reef of a volcanic
island. Gather by day, build by dusk, and light the signal beacon on the summit
to go home.

## How it plays

- **Day and night.** A 150-second day: 75 seconds of sun, 75 of dark. Ember
  wolves hunt after dark; a lit campfire holds them at the edge of the light.
- **Health, hunger, stamina, mood.** Hunger always falls; starving hurts. A fed
  body heals. Sprinting costs stamina; low mood slows its return.
- **Gathering → crafting → danger.** 8 raw resources (driftwood, basalt, flint,
  emberberries, kelp, ashfish, sulfur, cinderherb) feed 22 craft recipes:
  tools, food, medicine, structures, signals.
- **Building.** Campfire, palm shelter, spike wall, snare trap, drift raft,
  signal beacon — each placed where it belongs (camp, shore, summit).
- **Fuel planner.** One driftwood buys burn time. The HUD always shows the
  fire's remaining seconds; feed it with F or the night gets closer.
- **Real systems.** A damage model (wolves, crabs, storms, starvation — and the
  walls that take hits for you), a mood system, 19 permanent upgrades at the
  campfire workbench, and 3 castaway stories with branching choices that cost
  real resources and pay real ones.
- **8 expeditions.** A mission chain from "First Light" to "Light It and Go
  Home", each with a goal the game checks and a reward.
- **22 feats.** Earned live as you play, from "First Splinter" to "Rescued".

## Controls

WASD / arrows move · Shift sprint · mouse aim · click gather / attack ·
E interact (talk, loot the wreck, sleep) · C craft · B build · U upgrades ·
J feats · H help · F feed the fire · Q eat · 1–8 use an inventory slot ·
P pause · M mute · R restart after the end.

## Files

| File | Job |
| --- | --- |
| `game/index.html` | Page + canvas. |
| `game/src/data.js` | All content: resources, 22 recipes, 19 upgrades, 8 expeditions, 22 feats, 3 stories, weather, creatures. |
| `game/src/state.js` | Fresh game state. |
| `game/src/world.js` | Island generation: beach, jungle, ash field, summit. |
| `game/src/systems.js` | The rules: gathering, crafting, combat, hunger, fire, weather, expeditions, feats. |
| `game/src/render.js` | Canvas drawing: world, lighting, weather, HUD, menus, screens. |
| `game/src/input.js` | Keyboard + mouse. |
| `game/src/audio.js` | Synthesised WebAudio sounds and drone. No sound files. |
| `game/src/shots.js` | Deterministic staging for the 4 screenshots (`?shot=1..4`). |
| `game/src/main.js` | Game loop, menus, and the headless self-test (`?selftest=1`). |
| `main.ts` | Hand-in program: copies `game/` + `screenshots/` to `/output`, writes `dossier.json`. |
| `vendor/makefun-game.ts` | Kit library, unchanged. |

## Play it

Serve `game/` with any static server and open `index.html`, e.g.
`python3 -m http.server` inside `game/`, then `http://localhost:8000`.

## Verify it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Headless self-test (12 checks: gather, craft, fire, expeditions, eating,
wolves, stories, upgrades, a 3-day soak, feats, counts) — open
`game/index.html?selftest=1` in a browser and read `document.title`.

## License

MIT — see [LICENSE](LICENSE). `SPDX-License-Identifier: MIT`.
