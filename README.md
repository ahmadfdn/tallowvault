# TALLOWVAULT

[![Dungeon crawler bounty](https://make.fun/badge/best-dungeon-crawler-game-20261226-1200.svg)](https://make.fun/bounty/best-dungeon-crawler-game-20261226-1200)
[![Rank](https://make.fun/badge/best-dungeon-crawler-game-20261226-1200/ahmadfdn/tallowvault/rank.svg)](https://make.fun/bounty/best-dungeon-crawler-game-20261226-1200)
[![Reward](https://make.fun/badge/best-dungeon-crawler-game-20261226-1200/ahmadfdn/tallowvault/reward.svg)](https://make.fun/bounty/best-dungeon-crawler-game-20261226-1200)

Carry a flame through an underground candle works, a salt mine and the flooded stacks of a forgotten archive. Defeat the Tithe King and his guards to reclaim the furnace heart.

![The wick keeper facing three monsters in Dipping Hall](screenshots/01_cover.jpg)

## Play

With Node.js 22.18 or newer, run `node serve.ts` and open [the game](http://localhost:8080/) in a desktop browser with WebGL 2. All game files are local. No package installation is required.

Your pike deals 3 damage against shadow armor and 9 in torchlight. Carry the flame for a moving radius of two tiles. Plant it to light four tiles and seal vents, then lure enemies inside. An enemy marked **SNUFF!** will extinguish a planted torch on its next action. Recall the torch or kill the snuffer before it acts.

| Input | Action |
|---|---|
| WASD, arrows or adjacent tile | Move one tile and collect any loot |
| F | Plant, recall or relight |
| E, then Space, or click a monster | Select and strike |
| Q or 1–6 | Cycle weapons or equip a slot |
| H / T / X | Drink a vial, spend three salt to temper, or wait |
| Esc | Pause, view routes and relics, adjust sound or reduce motion |
| R / N from pause or the end screen | Retry or play the mirrored path |

Each action except targeting and menus spends one turn. Enemies strike the red tiles they marked. Move away or kill the attacker to escape the hit.

## Plan a descent

Five floors hold 20 chambers. Each hall unlocks a gate and a choice of two side rooms. A vault gives guard and salt for beating an elite. A shrine trades four maximum HP for a relic that lasts through the run. Entering either seals the other. You can also skip both, so a single run visits 10–15 rooms.

| Weapon | Tactic |
|---|---|
| Wick pike | Pierce aligned enemies |
| Mold axe | Cleave the tiles around you |
| Salt bow | Push a survivor back |
| Tide flail | Hit the enemies clustered around a target |
| Bell maul | Cancel a non-royal enemy's aimed strike |
| Sun fork | Arc from the target to enemies in planted light |

## Build and credits

Set `MAKEFUN_OUTPUT_DIR` to an empty directory and run `node main.ts` to build the static game, four screenshots and dossier. The kit's dossier library lives in `vendor/`. The game uses [Three.js](game/vendor/THREE-LICENSE.txt), original procedural meshes and synthesized audio.

Made for the [make.fun dungeon crawler bounty](https://make.fun/bounty/best-dungeon-crawler-game-20261226-1200). [MIT license](LICENSE).
