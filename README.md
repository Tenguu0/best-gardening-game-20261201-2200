# Moonfurrow Acres — best-gardening-game-20261201-2200

[![make.fun competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/Tenguu0/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/Tenguu0/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete, original gardening game for the [make.fun bounty](https://make.fun/bounty/best-gardening-game-20261201-2200)
"Make the best gardening game" ($100 USDC, top 50). It runs offline in a desktop
browser from static files — no network requests, keyboard + mouse.

## The game — "Moonfurrow Acres"

You inherit 12 empty beds and 28 days — four seasons of seven days. Plant it,
water it, watch it grow, sell the harvest before the year runs out.

- **Three crops on different schedules:** Sunpetal (2 days, cheap), Moonberry
  (3 days, steady), Goldpumpkin (5 days, the slow giant).
- **Water and soil carry between days:** a bed only grows overnight when it is
  wet. Rain soaks every bed for free; sun dries them out fast.
- **A real planting choice:** each season has a star crop that pays double
  (Spring Sunpetal, Summer Moonberry, Autumn Goldpumpkin). Winter is too cold
  for Goldpumpkin, and growth slows in the cold.
- **Pests:** aphids move in and eat a whole day of growth — click the bug to
  shoo it. A ripe crop left two dawns wilts.
- **A clean day:** plant, water and harvest answer at once; End Day brings a
  short dawn summary, then the next day. After day 28 the year ends with a
  final score: coins + harvest bonus + season bonus.

## Controls

- Mouse: click a seed card (or press 1/2/3) to plant, click the watering can
  (or W) to water, click a ripe crop to harvest, click a bug to shoo it.
- Space / Enter: end the day. R: play again after the year ends. M: mute.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Files

- `game/` — the playable game as static files (`index.html` + `src/*.js`, no
  libraries, no network requests)
- `main.ts` — the Node 22 entrypoint: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — 4 real renders of the game's own code (title, mid-game,
  harvest, year-end)
- `vendor/makefun-game.ts` — the kit's copy, unchanged
