# LANTERNHARBOUR — keep the tension in the green, land the legend

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/rendyhermawan22222-source/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/rendyhermawan22222-source/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete fishing game on a lantern-lit night-market harbour. Every fight is
one clear mechanic, printed on screen from the first cast: **keep the line
tension needle in the GREEN zone** — hold to reel, release to ease while the
fish surges. Slack too long and it shakes free; red and the line snaps;
≥90% of the fight in green is a **PERFECT** catch worth ×1.5.

**28 fish species (4 legends) · 6 fishing spots · 8 lures · 6 rods ·
12 quest kinds · 7 named rival anglers · 5 weathers · day cycle 17:30–02:00**

## The season

- **Cast** — hold SPACE/mouse to charge, release to throw; farther casts
  reach deeper, rarer water. Watch the bobber, click on the **BITE**
  (0.85 s window), then fight the surge pattern of that species.
- **Counted catches** — every fish lands in the logbook with weight, value,
  green-% and combo; the species grid tracks 28 species with records.
- **Night market** — sell the bag against today's ledger, buy 8 lures
  (bite speed / rarity) and 6 rods (reel power / wider green zone),
  unlock deeper spots from Mangrove Steps to the Drowned Arcade.
- **Quests & rivals** — 3 daily quests pay coins; 7 named rivals
  (Old Tam … GRANDMA VOLT) gain score every night on the leaderboard.
- **Weather, tide, night** — mist and stormglass raise rarity, warm rain
  speeds bites, ghost koi only bite after 21:00, storm herring need a storm.
- The score formula is printed in the HUD and updates live:
  `Score = coins + catches×40 + best kg×120 + species×250 + perfects×150`.

## How to play

- **Mouse / SPACE** — hold to charge a cast, release to throw; click on
  BITE to hook; hold to reel, release to ease the tension.
- **Keys** — `B` shop, `M` spots & rivals, `L` logbook, `H` help,
  `1–6` travel to a spot, `Esc` back to the pier.
- `?seed=N` — the same seed always stocks the same harbour.
- Sound is synthesized with WebAudio (no files); ♪ button mutes.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
# hand-in program (writes game/, screenshots/, dossier.json):
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node tools/simulate.mjs   # headless balance check of the fight model
```

Plain HTML/CSS/ES modules + canvas, no dependencies, no network requests:
`game/index.html` plays offline in desktop Chrome.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
