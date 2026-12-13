// Deterministic screenshot scenes (?shot=reel|catch|shop|map&seed=7):
// the real game staged mid-season — fish on the line, tension in the green,
// a counted catch, a shop ledger, spots and rivals — so every screenshot
// shows water, a line, a fish, a counted catch and what the day was worth.
import { SPECIES } from './data.js';

function stageSeason(g) {
  // A believable day 4: gear bought, spots unlocked, logbook filling.
  g.day = 4;
  g.coins = 486;
  g.unlocked = [true, true, true, true, false, false];
  g.ownedLures = [true, true, true, true, false, false, false, false];
  g.lure = 3; // Festival Spoon
  g.ownedRods = [true, true, true, false, false, false];
  g.rod = 2; // Carbon Rod
  g.stats = { casts: 71, catches: 38, perfects: 9, earned: 2140, kgTotal: 96.4, bestKg: 7.84, escaped: 6, snapped: 3 };
  g.combo = 3; g.bestCombo = 5;
  const caught = [
    ['snapper', 3.1, 4], ['perch', 1.84, 5], ['catfish', 2.9, 3], ['mullet', 1.05, 6],
    ['squid', 2.2, 2], ['grouper', 7.84, 1], ['puffer', 1.6, 2], ['eel', 1.44, 3],
    ['mackerel', 2.05, 4], ['seahorse', 0.24, 1], ['ray', 4.6, 1], ['gold', 2.7, 1],
  ];
  g.records = {};
  for (const [id, best, count] of caught) g.records[id] = { count, bestKg: best };
  const mk = (id, kg, value, perfect, time, spot) => ({
    species: SPECIES.find((s) => s.id === id), kg, value, perfect,
    greenPct: perfect ? 0.94 : 0.71, combo: 3, day: 4, time, spot,
  });
  g.bag = [
    mk('snapper', 2.64, 55, false, '18:42', 'Mangrove Steps'),
    mk('squid', 1.98, 75, false, '19:15', 'Sunken Tram Reef'),
    mk('perch', 1.72, 49, true, '19:47', 'Lantern Pier'),
    mk('mackerel', 2.31, 46, false, '20:20', 'Sunken Tram Reef'),
  ];
  g.log = [...g.bag].reverse().concat([
    mk('grouper', 7.84, 235, false, '21:05', 'Sunken Tram Reef'),
    mk('seahorse', 0.24, 43, true, '20:51', 'Mangrove Steps'),
    mk('gold', 2.7, 384, true, '22:18', 'Night Market Canal'),
  ]);
  g.dayStats.catches = 9; g.dayStats.kg = 18.6; g.dayStats.rare = 3;
  g.dayStats.perfect = 2; g.dayStats.earned = 412; g.dayStats.combo = 3; g.dayStats.night = 2;
  g.dayStats.species = new Set(['snapper', 'squid', 'perch', 'mackerel', 'grouper', 'seahorse']);
  g.quests[0].done = true; g.quests[0].paid = true;
  const rivalScores = [1180, 1640, 2010, 2380, 2790, 3260, 3910];
  g.rivals.forEach((r, i) => { r.score = rivalScores[i]; r.catches = 22 + i * 6; });
}

export function stageShot(g, shot) {
  stageSeason(g);
  if (shot === 'catch') {
    g.spot = 3; g.clock = 21.35; // night at the reef
    const sp = SPECIES.find((s) => s.id === 'opah') || SPECIES.find((s) => s.id === 'squid');
    const entry = {
      species: SPECIES.find((s) => s.id === 'squid'), kg: 2.42, value: 138, perfect: true,
      greenPct: 0.94, combo: 4, day: 4, time: '21:21', spot: 'Sunken Tram Reef',
    };
    g.bag.push(entry); g.log.unshift(entry);
    g.records.squid = { count: 3, bestKg: 2.42 };
    g.stats.catches += 1; g.stats.perfects += 1; g.combo = 4;
    g.dayStats.catches += 1; g.dayStats.perfect += 1;
    g.lastCatch = entry; g.phase = 'caught'; g.phaseTimer = 0;
    g.say('PERFECT! Inkwell Squid — 2.42 kg, worth 138 coins · combo ×4. Counted in the logbook.');
  } else if (shot === 'shop') {
    g.spot = 1; g.clock = 22.1;
    g.screen = 'shop';
    g.say('Night Market stall: sell the bag, upgrade the rod, widen the green.');
  } else if (shot === 'map') {
    g.spot = 2; g.clock = 20.4;
    g.screen = 'map';
    g.say('Six waters, seven rivals. GRANDMA VOLT is not slowing down.');
  } else { // reel — the cover: fish on the line, needle in the green
    g.spot = 3; g.clock = 20.65;
    g.phase = 'reeling';
    g.fish = { species: SPECIES.find((s) => s.id === 'grouper'), kg: 6.4, fight: 1.35, stamina: 1 };
    g.tension = 57; g.progress = 0.58;
    g.greenTime = 4.4; g.fightTime = 5.1; g.surge = 0.4;
    g.castPower = 0.82;
    g.bobber = { x: 0.8, dip: 0 };
    g.say('Basement Grouper surging! Feather the reel — keep the needle in the GREEN (94% green = PERFECT ×1.5).');
  }
  return g;
}
