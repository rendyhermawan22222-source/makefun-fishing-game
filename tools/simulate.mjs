// Headless balance check: an autopilot angler (reel when tension < 62,
// ease above) fishes 400 casts per spot and reports land rate, perfects,
// average value and species spread. Run: node tools/simulate.mjs
import { Game } from '../game/src/world.js';

for (let spot = 0; spot < 6; spot++) {
  const g = new Game(1000 + spot);
  g.unlocked = [true, true, true, true, true, true];
  g.spot = spot;
  g.ownedLures = g.ownedLures.map(() => true);
  g.ownedRods = g.ownedRods.map(() => true);
  g.lure = 3; g.rod = 2;
  let casts = 0, landed = 0, perfects = 0, value = 0;
  for (let c = 0; c < 400; c++) {
    casts++;
    g.phase = 'idle';
    g.startCharge();
    g.charge = 0.55 + (c % 5) * 0.11;
    g.releaseCast();
    let guard = 0;
    while (guard++ < 4000) {
      const holding = g.phase === 'reeling' ? g.tension < 58 : false;
      const before = g.stats.catches;
      g.update(1 / 60, holding);
      if (g.phase === 'bite') g.hookFish();
      if (g.phase === 'caught') {
        landed++; value += g.lastCatch.value;
        if (g.lastCatch.perfect) perfects++;
        g.dismissCatch();
        break;
      }
      if (g.phase === 'lost') { g.phase = 'idle'; break; }
      if (g.stats.catches > before) break;
    }
    if (g.clock > 25.5) g.clock = 18; // keep fishing the same evening
  }
  console.log(
    `${g.spotDef.name.padEnd(24)} casts=${casts} landed=${landed} (${(landed / casts * 100).toFixed(0)}%) ` +
    `perfects=${perfects} avgValue=${(value / Math.max(1, landed)).toFixed(0)}c species=${g.speciesFound}/28 ` +
    `escaped=${g.stats.escaped} snapped=${g.stats.snapped}`);
}
