// LANTERNHARBOUR world logic: cast → wait → bite → tension reel → catch.
// Keep the tension needle in the GREEN zone: too slack and the fish shakes
// free, too tight and the line snaps. Perfect = ≥90% of the fight in green.
import { SPECIES, SPOTS, LURES, RODS, WEATHERS, QUESTS, RIVALS } from './data.js';
import { makeRng } from './random.js';

export const PHASES = ['idle', 'charging', 'flying', 'waiting', 'bite', 'reeling', 'caught', 'lost'];

export class Game {
  constructor(seed = 7) {
    this.rng = makeRng(seed);
    this.seed = seed;
    this.screen = 'fish'; // fish | shop | map | log
    this.phase = 'idle';
    this.day = 1;
    this.clock = 17.5; // 17:30 — market waking up; day ends at 02:00
    this.weather = WEATHERS[0];
    this.tide = 0.5; // 0 low .. 1 high, drifts with the clock
    this.coins = 60;
    this.spot = 0;
    this.unlocked = [true, true, false, false, false, false];
    this.lure = 0; this.ownedLures = [true, false, false, false, false, false, false, false];
    this.rod = 0; this.ownedRods = [true, false, false, false, false, false];
    this.bag = []; // today's unsold fish {species, kg, value, perfect}
    this.log = []; // every catch ever, newest first
    this.records = {}; // speciesId -> {count, bestKg}
    this.combo = 0; this.bestCombo = 0;
    this.stats = { casts: 0, catches: 0, perfects: 0, earned: 0, kgTotal: 0, bestKg: 0, escaped: 0, snapped: 0 };
    this.dayStats = this.freshDayStats();
    this.quests = [];
    this.rivals = RIVALS.map((r) => ({ ...r, score: 0, catches: 0 }));
    this.message = 'Hold SPACE (or mouse) to charge a cast — release to throw. Keep tension in the GREEN.';
    this.lastCatch = null;
    this.daySummary = null;
    // cast / fight state
    this.charge = 0; this.castPower = 0; this.bobber = null; this.fish = null;
    this.tension = 0; this.progress = 0; this.greenTime = 0; this.fightTime = 0;
    this.biteTimer = 0; this.biteWindow = 0; this.surge = 0; this.surgeTimer = 0;
    this.slackTimer = 0; this.strainTimer = 0; this.phaseTimer = 0;
    this.newDay(false);
  }

  freshDayStats() {
    return { catches: 0, rare: 0, kg: 0, perfect: 0, earned: 0, species: new Set(), big: 0, combo: 0, night: 0 };
  }

  get spotDef() { return SPOTS[this.spot]; }
  get lureDef() { return LURES[this.lure]; }
  get rodDef() { return RODS[this.rod]; }
  get isNight() { return this.clock >= 21 || this.clock < 5; }
  get speciesFound() { return Object.keys(this.records).length; }
  get bagValue() { return this.bag.reduce((s, f) => s + f.value, 0); }
  get score() {
    return Math.round(this.coins + this.stats.catches * 40 + this.stats.bestKg * 120 +
      this.speciesFound * 250 + this.stats.perfects * 150);
  }
  clockLabel() {
    const h = Math.floor(this.clock) % 24;
    const m = Math.floor((this.clock % 1) * 60);
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }
  tideLabel() { return this.tide > 0.66 ? 'High tide' : this.tide < 0.33 ? 'Low tide' : 'Turning tide'; }
  // green zone for the tension needle, centred at 55, width from the rod
  greenZone() {
    const half = this.rodDef.green / 2;
    return [55 - half, 55 + half];
  }

  say(msg) { this.message = msg; }

  newDay(advance = true) {
    if (advance) {
      // rivals fish while you sleep; their pace sets the bar
      for (const r of this.rivals) {
        const gain = Math.round(r.pace * this.rng.range(260, 520));
        r.score += gain;
        r.catches += Math.round(r.pace * this.rng.range(4, 9));
      }
      this.day += 1;
    }
    this.clock = 17.5;
    this.weather = this.rng.weighted(WEATHERS, (w) => (w.id === 'storm' ? 0.6 : w.id === 'clear' ? 3 : 1.6));
    this.dayStats = this.freshDayStats();
    const pool = [...QUESTS];
    this.quests = [];
    for (let i = 0; i < 3; i++) {
      const q = pool.splice(this.rng.int(0, pool.length - 1), 1)[0];
      this.quests.push({ ...q, done: false, paid: false });
    }
    this.tide = this.rng.range(0.2, 0.8);
  }

  questProgress(q) {
    const d = this.dayStats;
    switch (q.kind) {
      case 'catches': return d.catches;
      case 'rare': return d.rare;
      case 'kg': return Math.floor(d.kg);
      case 'perfect': return d.perfect;
      case 'earned': return d.earned;
      case 'species': return d.species.size;
      case 'big': return d.big;
      case 'combo': return d.combo;
      case 'night': return d.night;
      default: return 0;
    }
  }

  checkQuests(events) {
    for (const q of this.quests) {
      if (!q.done && this.questProgress(q) >= q.goal) {
        q.done = true;
        if (!q.paid) { q.paid = true; this.coins += q.reward; events.push({ type: 'quest', quest: q }); }
      }
    }
  }

  // ---- casting ----------------------------------------------------------
  startCharge() {
    if (this.phase !== 'idle' || this.screen !== 'fish') return false;
    this.phase = 'charging'; this.charge = 0;
    return true;
  }
  releaseCast() {
    if (this.phase !== 'charging') return null;
    this.castPower = 0.25 + 0.75 * this.charge; // distance 25%..100%
    this.phase = 'flying'; this.phaseTimer = 0;
    this.stats.casts += 1;
    this.advanceClock(0.06);
    return this.castPower;
  }
  landBobber() {
    this.phase = 'waiting';
    // farther casts reach deeper, rarer water; lure+weather+tide speed bites
    const speed = this.lureDef.bite * this.weather.bite * (0.8 + this.tide * 0.5);
    this.biteTimer = this.rng.range(1.6, 4.6) / speed;
    this.bobber = { x: 0.35 + this.castPower * 0.55, dip: 0 };
  }
  rollFish() {
    const night = this.isNight;
    const storm = this.weather.id === 'storm';
    const pool = SPECIES.filter((s) => s.spots.includes(this.spot) &&
      (!s.night || night) && (!s.storm || storm));
    const rareBoost = this.lureDef.rare * this.weather.rare * (0.7 + this.castPower * 0.7);
    const sp = this.rng.weighted(pool, (s) => {
      const base = [100, 42, 15, 4.5, 0.55][s.tier];
      return s.tier >= 2 ? base * rareBoost : base;
    });
    // weight skews small; a perfect cast distance nudges it up
    const t = Math.pow(this.rng.next(), 1.6);
    const kg = +(sp.min + (sp.max - sp.min) * t).toFixed(2);
    const fight = 0.55 + sp.tier * 0.34 + Math.min(0.7, kg / 18); // surge strength
    return { species: sp, kg, fight, stamina: 1 };
  }
  hookFish() {
    if (this.phase !== 'bite') return false;
    this.fish = this.rollFish();
    this.phase = 'reeling';
    this.tension = 42; this.progress = 0.12;
    this.greenTime = 0; this.fightTime = 0;
    this.surge = 0; this.surgeTimer = this.rng.range(0.7, 1.4);
    this.slackTimer = 0; this.strainTimer = 0;
    const sp = this.fish.species;
    this.say(sp.tier >= 3 ? 'Something HUGE is on! Feather the reel — stay in the GREEN!'
      : 'Hooked! Hold to reel, release to ease. Keep the needle in the GREEN.');
    return true;
  }

  // ---- per-frame update; returns event list for sound/UI -----------------
  update(dt, holding) {
    const events = [];
    this.tide = 0.5 + 0.5 * Math.sin((this.clock - 17.5) * 0.9);
    if (this.phase === 'charging') {
      this.charge = Math.min(1, this.charge + dt * 0.85);
    } else if (this.phase === 'flying') {
      this.phaseTimer += dt;
      if (this.phaseTimer > 0.55) { this.landBobber(); events.push({ type: 'splash' }); }
    } else if (this.phase === 'waiting') {
      this.biteTimer -= dt;
      if (this.bobber) this.bobber.dip = Math.max(0, Math.sin(this.biteTimer * 9)) * (this.biteTimer < 0.5 ? 0.7 : 0.15);
      if (this.biteTimer <= 0) {
        this.phase = 'bite'; this.biteWindow = 0.85;
        this.say('BITE! Click / tap SPACE now!');
        events.push({ type: 'bite' });
      }
    } else if (this.phase === 'bite') {
      this.biteWindow -= dt;
      if (this.bobber) this.bobber.dip = 1;
      if (this.biteWindow <= 0) {
        this.phase = 'idle'; this.combo = 0; this.stats.escaped += 1;
        this.say('It nibbled and left. Cast again — watch the bobber dip.');
        events.push({ type: 'escape' });
      }
    } else if (this.phase === 'reeling' && this.fish) {
      this.fightTime += dt;
      // fish surges in bursts; holding reels in but spikes tension
      this.surgeTimer -= dt;
      if (this.surgeTimer <= 0) {
        this.surge = this.rng.chance(0.68) ? this.rng.range(0.6, 1.55) * this.fish.fight : -0.45;
        this.surgeTimer = this.rng.range(0.55, 1.25);
        if (this.surge > 0.75) events.push({ type: 'surge' });
      }
      this.surge *= Math.pow(0.32, dt); // decay
      const reelPull = holding ? 38 * this.rodDef.power : -32;
      this.tension += (reelPull + this.surge * 52 - (this.tension - 40) * 0.46) * dt;
      this.tension = Math.max(0, Math.min(112, this.tension));
      const [gLo, gHi] = this.greenZone();
      const inGreen = this.tension >= gLo && this.tension <= gHi;
      if (inGreen) this.greenTime += dt;
      // progress: green reels fastest; slack lets it run, strain barely gains
      let gain = 0;
      if (holding) gain = inGreen ? 0.16 : this.tension > gHi ? 0.045 : 0.09;
      if (!holding && this.tension < 18) gain = -0.05;
      this.progress += gain * this.rodDef.power * dt * (1.25 - this.fish.fight * 0.28);
      this.progress = Math.max(0, Math.min(1, this.progress));
      if (holding && Math.random() < dt * 14) events.push({ type: 'reel' });
      if (this.tension > 96) { this.strainTimer += dt; if (Math.random() < dt * 6) events.push({ type: 'strain' }); }
      else this.strainTimer = Math.max(0, this.strainTimer - dt * 2);
      if (this.tension < 12) this.slackTimer += dt;
      else this.slackTimer = Math.max(0, this.slackTimer - dt * 2);
      if (this.strainTimer > 0.75) {
        this.phase = 'lost'; this.phaseTimer = 0; this.combo = 0; this.stats.snapped += 1;
        this.say('SNAP! The line parted. Ease off when it surges — red means let go.');
        events.push({ type: 'snap' });
      } else if (this.slackTimer > 1.5) {
        this.phase = 'lost'; this.phaseTimer = 0; this.combo = 0; this.stats.escaped += 1;
        this.say('Too slack — it shook the hook free. Keep some tension on.');
        events.push({ type: 'escape' });
      } else if (this.progress >= 1) {
        events.push(this.landFish());
      }
    } else if (this.phase === 'caught' || this.phase === 'lost') {
      this.phaseTimer += dt;
      if (this.phaseTimer > 2.6 && this.phase === 'lost') { this.phase = 'idle'; this.fish = null; }
    }
    return events;
  }

  landFish() {
    const { species: sp, kg } = this.fish;
    const greenPct = this.fightTime > 0 ? this.greenTime / this.fightTime : 0;
    const perfect = greenPct >= 0.9;
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const comboMult = 1 + Math.min(4, this.combo - 1) * 0.1;
    const value = Math.max(2, Math.round(sp.price * kg * (perfect ? 1.5 : 1) * comboMult));
    const entry = { species: sp, kg, value, perfect, greenPct, combo: this.combo, day: this.day, time: this.clockLabel(), spot: this.spotDef.name };
    this.bag.push(entry);
    this.log.unshift(entry);
    const rec = this.records[sp.id] || { count: 0, bestKg: 0 };
    rec.count += 1; rec.bestKg = Math.max(rec.bestKg, kg);
    this.records[sp.id] = rec;
    this.stats.catches += 1;
    this.stats.kgTotal += kg;
    this.stats.bestKg = Math.max(this.stats.bestKg, kg);
    if (perfect) this.stats.perfects += 1;
    const d = this.dayStats;
    d.catches += 1; d.kg += kg; d.species.add(sp.id);
    if (sp.tier >= 2) d.rare += 1;
    if (perfect) d.perfect += 1;
    if (kg > 5) d.big = 1;
    d.combo = Math.max(d.combo, this.combo);
    if (this.isNight) d.night += 1;
    this.lastCatch = entry;
    this.phase = 'caught'; this.phaseTimer = 0;
    this.advanceClock(0.14 + sp.tier * 0.05);
    this.say(`${perfect ? 'PERFECT! ' : ''}${sp.name} — ${kg.toFixed(2)} kg, worth ${value} coins` +
      `${this.combo > 1 ? ` · combo ×${this.combo}` : ''}. In the bag: ${this.bag.length} fish (${this.bagValue}c).`);
    const events = [{ type: 'catch', entry }];
    this.checkQuests(events);
    return events[0] && events.length > 1 ? events : events[0];
  }

  dismissCatch() {
    if (this.phase === 'caught') { this.phase = 'idle'; this.fish = null; this.lastCatch = null; }
  }

  advanceClock(hours) {
    this.clock += hours;
    if (this.clock >= 26) { // 02:00 — market closes, day is tallied
      this.clock -= 24;
      this.endDay();
    }
  }

  endDay() {
    const sold = this.sellBag();
    this.daySummary = {
      day: this.day, catches: this.dayStats.catches, kg: +this.dayStats.kg.toFixed(1),
      earned: this.dayStats.earned, sold, questsDone: this.quests.filter((q) => q.done).length,
    };
    this.say(`Day ${this.day} tallied: ${this.daySummary.catches} fish, ${this.daySummary.kg} kg, ` +
      `${sold}c from the bag. The rivals fished too — check the board (M).`);
    this.newDay(true);
  }

  // ---- shop ---------------------------------------------------------------
  sellBag() {
    const total = this.bagValue;
    if (total > 0) {
      this.coins += total;
      this.stats.earned += total;
      this.dayStats.earned += total;
      this.bag = [];
      const ev = [];
      this.checkQuests(ev);
    }
    return total;
  }
  buyLure(i) {
    const l = LURES[i];
    if (this.ownedLures[i]) { this.lure = i; return 'equipped'; }
    if (this.coins < l.cost) return 'poor';
    this.coins -= l.cost; this.ownedLures[i] = true; this.lure = i;
    return 'bought';
  }
  buyRod(i) {
    const r = RODS[i];
    if (this.ownedRods[i]) { this.rod = i; return 'equipped'; }
    if (this.coins < r.cost) return 'poor';
    this.coins -= r.cost; this.ownedRods[i] = true; this.rod = i;
    return 'bought';
  }
  travel(i) {
    if (!this.unlocked[i]) {
      if (this.coins < SPOTS[i].unlock) return 'poor';
      this.coins -= SPOTS[i].unlock; this.unlocked[i] = true;
    }
    this.spot = i; this.phase = 'idle'; this.fish = null;
    this.say(`${SPOTS[i].name} — ${SPOTS[i].desc}`);
    return 'there';
  }

  leaderboard() {
    const rows = this.rivals.map((r) => ({ name: r.name, title: r.title, score: r.score, catches: r.catches, you: false }));
    rows.push({ name: 'YOU', title: 'Lantern Angler', score: this.score, catches: this.stats.catches, you: true });
    return rows.sort((a, b) => b.score - a.score);
  }
}
