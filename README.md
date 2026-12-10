# Bramblewick Farm

[![make.fun · best-farming-game-20261210-0800](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/Uwaoma5th/makefun-farming-game/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800/leaderboard)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/Uwaoma5th/makefun-farming-game/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800)

An entry for [Make the best farming game](https://make.fun/bounty/best-farming-game-20261210-0800)
on [make.fun](https://make.fun) — a complete, original farming game that
plays offline in a desktop browser from its own static files.

## The game

You are Wren, a farmer with a small field and 40 coins. Till the soil,
plant seeds, water them, harvest when ripe, and sell the harvest at the
market stall. Reach **500 coins** and the village throws a Harvest Festival.

- **Four crops** — wheat (fast), carrot, tomato and pumpkin (slow, worth
  the most) — each growing through four visible stages.
- **Water matters** — a watered crop grows a full stage each day; a dry
  one grows half as fast. Rain sometimes waters the whole field for you.
- **Seasons turn** every 10 days: Spring, Summer, Autumn, Winter.
- **A living economy** — buy seeds, sell harvest, watch the coins add up.

## How to run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network, no libraries. Keyboard (WASD/arrows to walk,
Space to use your tool, 1–4 to switch tools, Q to change seed, B for the
shop, N to sleep, P to pause) and mouse (click a plot to walk there and
use your tool, click the toolbelt to switch tools).

## How it plays

The field is an 8×5 grid of soil plots, and every action runs through the
four tools on the belt: **Hoe** tills raw grass into plantable soil,
**Seeds** plants the selected crop, **Water** waters it, **Harvest**
collects it when ripe. Walk with WASD or the arrow keys, or click any
plot and Wren walks there and uses the current tool on arrival.

Water is the whole strategy: at the end of each day a watered crop grows
a full stage, a dry one only half a stage, so a wheat field (2 days)
ripens in two watered days while a pumpkin (4 days) takes four. Rain
falls on about one day in four and waters everything for free. Days run
75 seconds, and pressing N sleeps early — the day summary tells you what
you earned and harvested before the next day starts.

The market stall (B) is where the loop closes: seeds cost 2–8 coins and
the harvest sells for 6–18, so the early game is wheat for quick coins
and the late game is pumpkins for the big payout. Seasons turn every 10
days — Spring, Summer, Autumn, Winter — and the whole palette turns
with them. Reach 500 coins and the village throws a Harvest Festival;
your best fortune is remembered between visits.

Screenshots are staged by `?shot=start|play|harvest|season`, which puts
the real world into a fixed, readable state, so every frame is a moment
a real game actually reaches.

## Files

- `game/` — the playable game as static files (`index.html` + `src/`).
- `screenshots/` — 4 real renders of the game's own code.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with the vendored make.fun
  library (`vendor/makefun-game.ts`).
- `serve.ts` — a tiny static server for local play-testing.

Run the hand-in program locally with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Licence

MIT — see `LICENSE`.
