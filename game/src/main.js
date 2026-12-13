// LANTERNHARBOUR entry point: HUD, side panels, shop/map/logbook overlays,
// keyboard + mouse input, and the frame loop that drives the tension reel.
import { Game } from './world.js';
import { SPECIES, SPOTS, LURES, RODS, TIER_NAMES, TIER_COLORS, SCORE_FORMULA } from './data.js';
import { drawScene, drawFishShape } from './render.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const g = new Game(seed);
const shot = params.get('shot');
if (shot) stageShot(g, shot);

const app = document.getElementById('app');
app.innerHTML = `
  <div id="hud">
    <div class="brand">LANTERNHARBOUR<small>KEEP TENSION IN THE GREEN · LAND THE LEGEND</small></div>
    <div class="stat"><b id="h-day">Day 1</b><span id="h-clock">17:30</span></div>
    <div class="stat"><b id="h-weather">☾ Clear</b><span id="h-tide">Turning tide</span></div>
    <div class="stat gold"><b id="h-coins">60c</b><span>Coins</span></div>
    <div class="stat gold"><b id="h-bag">0 · 0c</b><span>Bag fish</span></div>
    <div class="stat"><b id="h-catches">0</b><span>Catches</span></div>
    <div class="stat"><b id="h-species">0/28</b><span>Species</span></div>
    <div class="stat combo"><b id="h-combo">×0</b><span>Combo</span></div>
    <div class="stat score"><b id="h-score">0</b><span>Score</span></div>
    <div class="formula">${SCORE_FORMULA} = <b id="h-formula-score">0</b></div>
    <button class="hbtn" data-screen="shop">🛒 Shop B</button>
    <button class="hbtn" data-screen="map">🗺 Spots M</button>
    <button class="hbtn" data-screen="log">📖 Log L</button>
    <button class="hbtn" data-screen="help">? H</button>
    <button class="hbtn" id="mute">♪</button>
  </div>
  <div id="stage">
    <canvas id="scene"></canvas>
    <div class="side" id="left"></div>
    <div class="side" id="right"></div>
    <div id="overlay"></div>
    <div id="catchcard"></div>
  </div>
  <div id="bottom">
    <div id="msg"></div>
    <div id="meterrow">
      <div class="meterlabel">Line tension<b id="tension-num">—</b></div>
      <div id="tensionwrap">
        <div id="tensionbar">
          <div id="greenzone"></div>
          <span class="zonelabel" style="left:10px">SLACK — IT ESCAPES</span>
          <span class="zonelabel" id="greenlabel" style="left:44%">★ GREEN = PERFECT ★</span>
          <span class="zonelabel" style="right:10px">SNAP!</span>
          <div id="needle" style="left:0%"></div>
        </div>
      </div>
      <div class="meterlabel">Fish landed<b id="progress-num">—</b></div>
      <div id="progresswrap"><div id="progressbar"><div id="progressfill"></div><span id="progress-text">CAST TO BEGIN</span></div></div>
    </div>
    <div id="hint"><b>Hold SPACE / mouse</b> charge cast · release to throw · <b>click on BITE</b> to hook ·
      <b>hold</b> to reel, <b>release</b> to ease — needle in the <b>green</b> = fastest + PERFECT ×1.5 ·
      <b>B</b> shop · <b>M</b> spots &amp; rivals · <b>L</b> logbook · <b>1–6</b> travel · <b>M</b>ute is ♪</div>
  </div>`;

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const ctx = canvas.getContext('2d');
let holding = false;
let panelTimer = 0;

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  canvas.width = Math.max(640, Math.round(r.width));
  canvas.height = Math.max(260, Math.round(r.height));
}
addEventListener('resize', resize);
resize();

// ---------- panels ---------------------------------------------------------
function renderLeft() {
  const quests = g.quests.map((q) => {
    const p = Math.min(q.goal, g.questProgress(q));
    return `<div class="quest ${q.done ? 'done' : ''}">${q.done ? '✓' : '○'} ${q.text}
      <b>${p}/${q.goal}</b> · +${q.reward}c
      <div class="bar"><i style="width:${(p / q.goal) * 100}%"></i></div></div>`;
  }).join('');
  $('left').innerHTML = `
    <h3>Now fishing</h3>
    <div class="spotname">${g.spotDef.name}</div>
    <div class="sub">${g.spotDef.depth} water · ${g.rodDef.name} · ${g.lureDef.name}<br>
    Green zone ${g.rodDef.green} wide · reel ×${g.rodDef.power}</div>
    <h3 style="margin-top:8px">Today's quests · day ${g.day}</h3>
    ${quests}
    <div class="sub" style="margin-top:6px">Bag: <b style="color:#ffd75e">${g.bag.length} fish = ${g.bagValue}c</b>
    · today ${g.dayStats.catches} caught, ${g.dayStats.kg.toFixed(1)} kg</div>`;
}

function renderRight() {
  const board = g.leaderboard().slice(0, 8).map((r, i) =>
    `<div class="rival ${r.you ? 'you' : ''}"><span><span class="rk">${i + 1}.</span>${r.name}</span><b>${r.score}</b></div>`).join('');
  const recent = g.log.slice(0, 4).map((e) =>
    `<div class="logline" style="color:${TIER_COLORS[e.species.tier]}">• ${e.species.name} ${e.kg.toFixed(2)}kg · ${e.value}c${e.perfect ? ' ★' : ''}</div>`).join('')
    || '<div class="logline">No catches yet — cast!</div>';
  $('right').innerHTML = `
    <h3>Rival anglers · season score</h3>${board}
    <h3 style="margin-top:8px">Logbook · latest counted</h3>${recent}
    <div class="sub" style="margin-top:5px">${g.speciesFound}/28 species · best ${g.stats.bestKg.toFixed(2)} kg · ${g.stats.perfects} perfects</div>`;
}

function renderOverlay() {
  const ov = $('overlay');
  document.querySelectorAll('[data-screen]').forEach((b) =>
    b.classList.toggle('on', b.dataset.screen === g.screen));
  if (g.screen === 'fish') { ov.className = ''; ov.innerHTML = ''; return; }
  ov.className = 'open';
  if (g.screen === 'shop') {
    const bagLines = g.bag.length
      ? g.bag.map((e) => `<div>${e.species.name} ${e.kg.toFixed(2)} kg${e.perfect ? ' ★perfect' : ''} <b>${e.value}c</b></div>`).join('')
      : '<div>Bag empty — the market pays for fish, not stories.</div>';
    const lures = LURES.map((l, i) => `
      <button class="item ${g.lure === i ? 'equipped' : ''}" data-lure="${i}" ${!g.ownedLures[i] && g.coins < l.cost ? 'disabled' : ''}>
        <span><b>${l.name}</b><small>${l.desc} Bite ×${l.bite} · rare ×${l.rare}</small></span>
        <span class="price">${g.lure === i ? 'EQUIPPED' : g.ownedLures[i] ? 'Equip' : l.cost + 'c'}</span></button>`).join('');
    const rods = RODS.map((r, i) => `
      <button class="item ${g.rod === i ? 'equipped' : ''}" data-rod="${i}" ${!g.ownedRods[i] && g.coins < r.cost ? 'disabled' : ''}>
        <span><b>${r.name}</b><small>${r.desc} Reel ×${r.power} · green ${r.green} wide</small></span>
        <span class="price">${g.rod === i ? 'EQUIPPED' : g.ownedRods[i] ? 'Equip' : r.cost + 'c'}</span></button>`).join('');
    ov.innerHTML = `<div class="sheet">
      <h2>🏮 NIGHT MARKET STALL</h2>
      <div class="sub">What today was worth — sell the bag, then widen the green. Coins: <b style="color:#ffd75e">${g.coins}c</b> · Day ${g.day} ${g.clockLabel()}</div>
      <div class="cols3">
        <div class="panel"><h3>Today's ledger · day ${g.day}</h3>
          <div class="ledger">${bagLines}
            <div>Already sold today <b>${g.dayStats.earned}c</b></div>
            <div>Quests paid today <b>${g.quests.filter((q) => q.paid).reduce((s, q) => s + q.reward, 0)}c</b></div>
            <div class="total">Bag total <b>${g.bagValue}c</b></div>
          </div>
          <button class="bigbtn" id="sell" ${g.bag.length ? '' : 'disabled'} style="margin-top:10px;width:100%">
            Sell ${g.bag.length} fish for ${g.bagValue}c</button>
          <div class="sub" style="margin-top:8px">Season: ${g.stats.catches} catches · ${g.stats.kgTotal.toFixed(1)} kg ·
          ${g.stats.earned}c earned · best ${g.stats.bestKg.toFixed(2)} kg</div>
        </div>
        <div class="panel"><h3>Lures · 8 (bite speed / rarity)</h3>${lures}</div>
        <div class="panel"><h3>Rods · 6 (reel power / green width)</h3>${rods}</div>
      </div>
      <div class="sub">B / Esc to return to the pier</div></div>`;
    const sell = $('sell');
    if (sell) sell.onclick = () => { const v = g.sellBag(); sfx.coin(); g.say(`Sold the bag for ${v}c. Coins: ${g.coins}c.`); refresh(); };
    ov.querySelectorAll('[data-lure]').forEach((b) => b.onclick = () => { g.buyLure(+b.dataset.lure); sfx.coin(); refresh(); });
    ov.querySelectorAll('[data-rod]').forEach((b) => b.onclick = () => { g.buyRod(+b.dataset.rod); sfx.coin(); refresh(); });
  } else if (g.screen === 'map') {
    const spots = SPOTS.map((s, i) => {
      const here = g.spot === i;
      const locked = !g.unlocked[i];
      const fishHere = SPECIES.filter((sp) => sp.spots.includes(i));
      const best = fishHere.reduce((a, b) => (b.tier > a.tier ? b : a));
      return `<button class="spotcard ${here ? 'here' : ''}" data-spot="${i}" ${locked && g.coins < s.unlock ? 'disabled' : ''}>
        <b>${i + 1}. ${s.name}</b> <span style="color:#c9a86a">· ${s.depth}</span>
        <span class="price" style="float:right">${here ? '● FISHING HERE' : locked ? 'Unlock ' + s.unlock + 'c' : 'Travel →'}</span>
        <small>${s.desc}<br>${fishHere.length} species bite here · top: <span style="color:${TIER_COLORS[best.tier]}">${best.name}</span></small>
      </button>`;
    }).join('');
    const rows = g.leaderboard().map((r, i) =>
      `<tr class="${r.you ? 'you' : ''}"><td>${i + 1}</td><td>${r.name}<br><small style="color:#cdbb96">${r.title}</small></td>
       <td>${r.catches} fish</td><td style="text-align:right"><b>${r.score}</b></td></tr>`).join('');
    ov.innerHTML = `<div class="sheet">
      <h2>🗺 SIX WATERS · SEVEN RIVALS</h2>
      <div class="sub">Deeper water, rarer fish, wider legends. Rivals gain score every night — beat GRANDMA VOLT.</div>
      <div class="cols">
        <div class="panel"><h3>Fishing spots · 6 (keys 1–6)</h3>${spots}</div>
        <div class="panel"><h3>Season leaderboard</h3>
          <table class="board"><tr><th>#</th><th>Angler</th><th>Catches</th><th style="text-align:right">Score</th></tr>${rows}</table>
          <div class="sub" style="margin-top:8px">${SCORE_FORMULA}</div>
        </div>
      </div>
      <div class="sub">M / Esc to return to the pier</div></div>`;
    ov.querySelectorAll('[data-spot]').forEach((b) => b.onclick = () => {
      const r = g.travel(+b.dataset.spot);
      if (r !== 'poor') { g.screen = 'fish'; sfx.ui(); }
      refresh();
    });
  } else if (g.screen === 'log') {
    const cells = SPECIES.map((sp) => {
      const rec = g.records[sp.id];
      return `<div class="spcell ${rec ? '' : 'missing'}">
        <b style="color:${TIER_COLORS[sp.tier]}">${rec ? sp.name : '??? ' + sp.name.replace(/[A-Za-z]/g, '·')}</b>
        <span style="color:${TIER_COLORS[sp.tier]}">${TIER_NAMES[sp.tier]}</span><br>
        ${rec ? `×${rec.count} · best ${rec.bestKg.toFixed(2)} kg` : `${sp.min}–${sp.max} kg · ${sp.price}c/kg`}
        <br><small style="color:#cdbb96">${sp.spots.map((i) => SPOTS[i].name.split(' ')[0]).join(' · ')}${sp.night ? ' · night' : ''}${sp.storm ? ' · storm' : ''}</small></div>`;
    }).join('');
    const recent = g.log.slice(0, 8).map((e) =>
      `<div class="logline" style="color:${TIER_COLORS[e.species.tier]}">Day ${e.day} ${e.time} · ${e.species.name} ${e.kg.toFixed(2)} kg · ${e.value}c${e.perfect ? ' ★ PERFECT' : ''} · ${e.spot}</div>`).join('')
      || '<div class="logline">Nothing counted yet.</div>';
    ov.innerHTML = `<div class="sheet">
      <h2>📖 LOGBOOK — ${g.speciesFound}/28 SPECIES COUNTED</h2>
      <div class="sub">${g.stats.catches} catches · ${g.stats.perfects} perfects · best combo ×${g.bestCombo} ·
      ${g.stats.escaped} escaped · ${g.stats.snapped} lines snapped</div>
      <div class="speciesgrid">${cells}</div>
      <div class="panel" style="margin-top:10px"><h3>Latest counted catches</h3>${recent}</div>
      <div class="sub">L / Esc to return to the pier</div></div>`;
  } else if (g.screen === 'help') {
    ov.innerHTML = `<div class="sheet">
      <h2>🏮 HOW TO FISH LANTERNHARBOUR</h2>
      <div class="sub">28 species · 6 spots · 8 lures · 6 rods · 12 quest kinds · 7 rival anglers · 4 legends</div>
      <div class="helpgrid">
        <div><b>1 · Cast</b> — hold SPACE/mouse to charge, release to throw. Farther = deeper, rarer water.</div>
        <div><b>2 · Hook</b> — when the bobber plunges and BITE flashes, click fast (0.85 s window).</div>
        <div><b>3 · Reel</b> — hold to reel in, release to ease. The fish surges in bursts; watch the needle.</div>
        <div><b>Green zone</b> — fastest progress. ≥90% of the fight in green = PERFECT, value ×1.5.</div>
        <div><b>Slack</b> — needle near zero too long and it shakes free. <b>Red</b> — line snaps.</div>
        <div><b>Combo</b> — consecutive catches add +10% value each, up to ×1.4. Losing a fish resets it.</div>
        <div><b>Day cycle</b> — 17:30 to 02:00. Night fish bite after 21:00; storm fish need Stormglass weather.</div>
        <div><b>Market</b> — sell the bag (B), buy lures/rods, unlock deeper spots (M). Quests pay daily.</div>
        <div><b>Rivals</b> — 7 named anglers gain score nightly. ${SCORE_FORMULA}.</div>
        <div><b>Keys</b> — B shop · M spots · L logbook · H help · 1–6 travel · Esc back · ?seed=N replays a harbour.</div>
      </div>
      <div class="sub" style="margin-top:12px">H / Esc to return to the pier</div></div>`;
  }
}

function renderCatchCard() {
  const card = $('catchcard');
  if (g.phase === 'caught' && g.lastCatch) {
    const e = g.lastCatch, sp = e.species;
    card.className = 'open';
    card.innerHTML = `
      <div class="tier" style="color:${TIER_COLORS[sp.tier]}">${e.perfect ? '★ PERFECT CATCH ★' : TIER_NAMES[sp.tier].toUpperCase() + ' CATCH'}</div>
      <h2>${sp.name}</h2>
      <div class="blurb">“${sp.blurb}”</div>
      <div class="nums">
        <div><b>${e.kg.toFixed(2)} kg</b><span>Weight</span></div>
        <div><b>${e.value}c</b><span>Value</span></div>
        <div><b>${Math.round(e.greenPct * 100)}%</b><span>In green</span></div>
        <div><b>×${e.combo}</b><span>Combo</span></div>
      </div>
      <div class="counted">✓ Counted — catch #${g.stats.catches} · ${g.records[sp.id].count}× ${sp.name} in logbook ·
      bag ${g.bag.length} fish = ${g.bagValue}c</div>
      <button class="bigbtn" id="keep" style="margin-top:10px">Keep fishing (Space)</button>`;
    $('keep').onclick = () => { g.dismissCatch(); refresh(); };
  } else {
    card.className = ''; card.innerHTML = '';
  }
}

function refresh() { renderLeft(); renderRight(); renderOverlay(); renderCatchCard(); }

// ---------- input ----------------------------------------------------------
function press() {
  if (g.screen !== 'fish') return;
  if (g.phase === 'caught') { g.dismissCatch(); refresh(); return; }
  if (g.phase === 'bite') { if (g.hookFish()) sfx.bite(); holding = true; return; }
  if (g.phase === 'idle') { if (g.startCharge()) holding = true; return; }
  holding = true;
}
function release() {
  if (g.phase === 'charging') {
    const p = g.releaseCast();
    if (p !== null) sfx.cast();
  }
  holding = false;
}
addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) press(); return; }
  const k = e.key.toLowerCase();
  if (k === 'b') { g.screen = g.screen === 'shop' ? 'fish' : 'shop'; sfx.ui(); refresh(); }
  else if (k === 'm') { g.screen = g.screen === 'map' ? 'fish' : 'map'; sfx.ui(); refresh(); }
  else if (k === 'l') { g.screen = g.screen === 'log' ? 'fish' : 'log'; sfx.ui(); refresh(); }
  else if (k === 'h') { g.screen = g.screen === 'help' ? 'fish' : 'help'; sfx.ui(); refresh(); }
  else if (k === 'escape') { g.screen = 'fish'; refresh(); }
  else if (k >= '1' && k <= '6') {
    const r = g.travel(+k - 1);
    if (r === 'poor') g.say(`${SPOTS[+k - 1].name} unlocks for ${SPOTS[+k - 1].unlock}c — sell fish first (B).`);
    else g.screen = 'fish';
    refresh();
  }
});
addEventListener('keyup', (e) => { if (e.code === 'Space') release(); });
canvas.addEventListener('mousedown', (e) => { e.preventDefault(); press(); });
addEventListener('mouseup', () => { if (holding || g.phase === 'charging') release(); });
document.querySelectorAll('[data-screen]').forEach((b) => b.onclick = () => {
  g.screen = g.screen === b.dataset.screen ? 'fish' : b.dataset.screen;
  sfx.ui(); refresh();
});
$('mute').onclick = () => { $('mute').textContent = sfx.toggleMute() ? '♪̸' : '♪'; };

// ---------- HUD + loop ------------------------------------------------------
function renderHud() {
  $('h-day').textContent = 'Day ' + g.day;
  $('h-clock').textContent = g.clockLabel() + (g.isNight ? ' · night' : ' · dusk');
  $('h-weather').textContent = `${g.weather.icon} ${g.weather.name}`;
  $('h-tide').textContent = g.tideLabel();
  $('h-coins').textContent = g.coins + 'c';
  $('h-bag').textContent = `${g.bag.length} · ${g.bagValue}c`;
  $('h-catches').textContent = g.stats.catches;
  $('h-species').textContent = `${g.speciesFound}/28`;
  $('h-combo').textContent = '×' + g.combo;
  $('h-score').textContent = g.score;
  $('h-formula-score').textContent = g.score;
  $('msg').textContent = g.message;
  const [gLo, gHi] = g.greenZone();
  const gz = $('greenzone');
  gz.style.left = gLo + '%'; gz.style.width = (gHi - gLo) + '%';
  $('greenlabel').style.left = `calc(${(gLo + gHi) / 2}% - 74px)`;
  const needle = $('needle');
  if (g.phase === 'reeling') {
    needle.style.left = Math.min(100, g.tension) + '%';
    needle.style.background = g.tension > 88 ? '#ff5a3c' : g.tension >= gLo && g.tension <= gHi ? '#baffd9' : '#fff';
    $('tension-num').textContent = Math.round(g.tension) + (g.tension >= gLo && g.tension <= gHi ? ' ★' : '');
    $('progressfill').style.width = (g.progress * 100) + '%';
    $('progress-num').textContent = Math.round(g.progress * 100) + '%';
    $('progress-text').textContent = g.fish ? `LAND THE ${g.fish.species.name.toUpperCase()}` : '';
  } else if (g.phase === 'charging') {
    needle.style.left = (g.charge * 100) + '%';
    $('tension-num').textContent = 'CAST ' + Math.round(g.charge * 100) + '%';
    $('progressfill').style.width = (g.charge * 100) + '%';
    $('progress-num').textContent = Math.round(25 + g.charge * 75) + '%';
    $('progress-text').textContent = 'RELEASE TO THROW — FAR = RARER';
  } else {
    needle.style.left = '0%';
    $('tension-num').textContent = '—';
    $('progressfill').style.width = g.phase === 'caught' ? '100%' : '0%';
    $('progress-num').textContent = g.phase === 'caught' ? 'LANDED!' : '—';
    $('progress-text').textContent =
      g.phase === 'waiting' ? 'WAITING FOR A BITE…' :
      g.phase === 'bite' ? '!! BITE — CLICK NOW !!' :
      g.phase === 'flying' ? 'CAST FLYING…' :
      g.phase === 'caught' ? 'COUNTED IN THE LOGBOOK ✓' :
      g.phase === 'lost' ? 'IT GOT AWAY…' : 'HOLD SPACE TO CAST';
  }
}

let last = performance.now();
let t = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  t += dt;
  if (!shot || g.phase !== 'reeling') {
    const events = g.update(dt, holding);
    for (const ev of events.flat ? events.flat(2) : events) {
      if (!ev || !ev.type) continue;
      if (ev.type === 'splash') sfx.splash();
      else if (ev.type === 'bite') sfx.bite();
      else if (ev.type === 'reel') sfx.reel();
      else if (ev.type === 'strain') sfx.strain();
      else if (ev.type === 'snap') { sfx.snap(); refresh(); }
      else if (ev.type === 'escape') { sfx.escape(); refresh(); }
      else if (ev.type === 'catch') { sfx.catchFish(ev.entry.species.tier); refresh(); }
      else if (ev.type === 'quest') { sfx.quest(); g.say(`Quest complete: ${ev.quest.text} (+${ev.quest.reward}c)`); refresh(); }
    }
  }
  drawScene(ctx, canvas.width, canvas.height, g, shot ? 3.7 : t);
  renderHud();
  panelTimer += dt;
  if (panelTimer > 1 && g.screen === 'fish') { panelTimer = 0; renderLeft(); renderRight(); }
  requestAnimationFrame(frame);
}
refresh();
requestAnimationFrame(frame);

// exposed for tools/simulate.mjs and debugging
window.LANTERNHARBOUR = { game: g, drawFishShape };
