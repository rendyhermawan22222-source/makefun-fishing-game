// Canvas scene: lantern harbour at dusk/night — sky, moon, market stalls,
// pier, angler with a bending rod, line, bobber, and the fish itself
// (shadow under water while it fights, leaping as it nears the pier).
import { TIER_COLORS } from './data.js';

function rngFrom(n) { // tiny deterministic scatter for stars/lanterns
  let a = n * 2654435761 >>> 0;
  return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; };
}

export function drawFishShape(ctx, x, y, len, hue, flip = 1, wiggle = 0, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.rotate(Math.sin(wiggle) * 0.18);
  ctx.globalAlpha = alpha;
  const h = len * 0.34;
  const grad = ctx.createLinearGradient(0, -h, 0, h);
  grad.addColorStop(0, `hsl(${hue} 85% 68%)`);
  grad.addColorStop(0.55, `hsl(${hue} 80% 46%)`);
  grad.addColorStop(1, `hsl(${hue} 75% 30%)`);
  ctx.fillStyle = grad;
  ctx.beginPath(); // body
  ctx.moveTo(-len / 2, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h, len * 0.32, -h * 0.55);
  ctx.quadraticCurveTo(len / 2, 0, len * 0.32, h * 0.55);
  ctx.quadraticCurveTo(-len * 0.1, h, -len / 2, 0);
  ctx.fill();
  ctx.beginPath(); // tail
  const tw = Math.sin(wiggle * 2.2) * len * 0.09;
  ctx.moveTo(-len / 2 + 2, 0);
  ctx.lineTo(-len / 2 - len * 0.3, -h * 0.95 + tw);
  ctx.lineTo(-len / 2 - len * 0.22, tw * 0.4);
  ctx.lineTo(-len / 2 - len * 0.3, h * 0.95 + tw);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); // dorsal fin
  ctx.moveTo(-len * 0.05, -h * 0.82);
  ctx.quadraticCurveTo(len * 0.12, -h * 1.5, len * 0.26, -h * 0.6);
  ctx.quadraticCurveTo(len * 0.08, -h * 0.7, -len * 0.05, -h * 0.82);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.4; // gill + stripes
  ctx.beginPath(); ctx.arc(len * 0.22, 0, h * 0.62, -1.1, 1.1); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.22)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(len * (0.05 - i * 0.16), 0, h * (0.8 - i * 0.08), -1.2, 1.2);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff'; // eye
  ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.22, Math.max(2, len * 0.045), 0, 7); ctx.fill();
  ctx.fillStyle = '#10202e';
  ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.22, Math.max(1.1, len * 0.024), 0, 7); ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, W, H, g, t) {
  const spot = g.spotDef;
  const horizon = H * 0.52;
  const night = g.isNight ? 1 : Math.max(0, (g.clock - 19) / 2);
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  const [sr, sg, sb] = spot.sky;
  sky.addColorStop(0, `rgb(${sr * 0.55 | 0},${sg * 0.6 | 0},${sb})`);
  sky.addColorStop(0.72, `rgb(${sr + 38},${sg + 26},${sb + 18})`);
  sky.addColorStop(1, night > 0.6 ? '#2a2a55' : '#8a4a3a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon + 2);
  // stars
  const starRng = rngFrom(g.spot + 3);
  ctx.fillStyle = 'rgba(255,255,240,.85)';
  for (let i = 0; i < 90; i++) {
    const x = starRng() * W, y = starRng() * horizon * 0.75, r = starRng() * 1.4 + 0.3;
    ctx.globalAlpha = (0.25 + night * 0.75) * (0.5 + 0.5 * Math.sin(t * 2 + i));
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // moon + halo
  const mx = W * 0.82, my = H * 0.16;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 90);
  halo.addColorStop(0, 'rgba(255,244,200,.5)'); halo.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = halo; ctx.fillRect(mx - 95, my - 95, 190, 190);
  ctx.fillStyle = '#fdf3cf';
  ctx.beginPath(); ctx.arc(mx, my, 24, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(220,200,150,.55)';
  ctx.beginPath(); ctx.arc(mx - 8, my - 5, 5, 0, 7); ctx.arc(mx + 9, my + 8, 4, 0, 7); ctx.fill();
  // distant skyline + lighthouse for spot 4
  ctx.fillStyle = 'rgba(10,16,38,.88)';
  const skyRng = rngFrom(41);
  let bx = 0;
  while (bx < W) {
    const bw = 26 + skyRng() * 54, bh = 22 + skyRng() * 62;
    ctx.fillRect(bx, horizon - bh, bw, bh);
    ctx.fillStyle = 'rgba(255,205,110,.9)';
    for (let wy = horizon - bh + 7; wy < horizon - 6; wy += 11)
      for (let wx = bx + 5; wx < bx + bw - 5; wx += 10)
        if (skyRng() > 0.55) ctx.fillRect(wx, wy, 3.5, 5);
    ctx.fillStyle = 'rgba(10,16,38,.88)';
    bx += bw + 4;
  }
  if (g.spot === 4) { // Moonbell Lighthouse
    const lx = W * 0.68;
    ctx.fillStyle = '#1a2447'; ctx.fillRect(lx, horizon - 128, 26, 128);
    ctx.fillStyle = '#e8e2d0';
    for (let i = 0; i < 4; i++) ctx.fillRect(lx, horizon - 118 + i * 30, 26, 13);
    const beam = ctx.createLinearGradient(lx + 13, horizon - 140, lx - 240, horizon - 60);
    beam.addColorStop(0, 'rgba(255,240,180,.4)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx + 13, horizon - 146); ctx.lineTo(lx - 250, horizon - 96);
    ctx.lineTo(lx - 250, horizon - 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(lx + 13, horizon - 140, 9, 0, 7); ctx.fill();
  }
  if (g.spot === 5) { // drowned arcade neon under water glow
    ctx.fillStyle = 'rgba(60,255,190,.16)';
    ctx.beginPath(); ctx.ellipse(W * 0.62, horizon + 46, 190, 30, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,80,200,.13)';
    ctx.beginPath(); ctx.ellipse(W * 0.4, horizon + 70, 130, 22, 0, 0, 7); ctx.fill();
  }
  // water
  const [wr, wg, wb] = spot.water;
  const water = ctx.createLinearGradient(0, horizon, 0, H);
  water.addColorStop(0, `rgb(${wr + 26},${wg + 30},${wb + 30})`);
  water.addColorStop(0.25, `rgb(${wr},${wg},${wb})`);
  water.addColorStop(1, `rgb(${wr * 0.4 | 0},${wg * 0.5 | 0},${wb * 0.6 | 0})`);
  ctx.fillStyle = water; ctx.fillRect(0, horizon, W, H - horizon);
  // moon glitter path
  ctx.fillStyle = 'rgba(255,240,190,.5)';
  const glit = rngFrom(97);
  for (let i = 0; i < 70; i++) {
    const y = horizon + 4 + glit() * (H - horizon - 10);
    const spread = 14 + (y - horizon) * 0.55;
    const x = mx + (glit() - 0.5) * spread * 2 + Math.sin(t * 2.4 + i * 1.7) * 4;
    ctx.globalAlpha = 0.12 + glit() * 0.4;
    ctx.fillRect(x, y, 6 + glit() * 16, 1.8);
  }
  ctx.globalAlpha = 1;
  // wave strokes
  ctx.strokeStyle = 'rgba(180,230,255,.20)'; ctx.lineWidth = 1.6;
  for (let row = 0; row < 7; row++) {
    const y = horizon + 14 + row * ((H - horizon) / 7.5);
    ctx.beginPath();
    for (let x = 0; x <= W; x += 14) {
      const yy = y + Math.sin(x * 0.028 + t * (1.1 + row * 0.13) + row * 2.1) * 2.4;
      x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // ambient fish shadows drifting
  const amb = rngFrom(g.spot * 7 + 11);
  for (let i = 0; i < 5; i++) {
    const baseX = amb() * W, baseY = horizon + 34 + amb() * (H - horizon - 70);
    const x = ((baseX + t * (9 + i * 3) * (i % 2 ? 1 : -1)) % (W + 160) + W + 160) % (W + 160) - 80;
    drawFishShape(ctx, x, baseY + Math.sin(t + i * 2) * 3, 34 + i * 7, 205, i % 2 ? -1 : 1, t * 3 + i, 0.16);
  }
  // market stalls + lantern strings (left bank)
  drawBank(ctx, W, H, horizon, t, g);
  // pier + angler + rod + line
  const pierY = horizon + (H - horizon) * 0.34;
  const pierX2 = W * 0.34;
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(0, pierY, pierX2, 9);
  ctx.fillStyle = '#54341e';
  for (let x = 6; x < pierX2; x += 26) ctx.fillRect(x, pierY, 20, 4);
  ctx.fillStyle = '#2c1a0f';
  for (let x = 18; x < pierX2; x += 64) ctx.fillRect(x, pierY + 8, 8, H - pierY);
  // lantern posts on pier
  for (const lx of [W * 0.05, W * 0.2, W * 0.325]) drawLantern(ctx, lx, pierY - 52, t, 1);
  ctx.strokeStyle = '#241407'; ctx.lineWidth = 3;
  for (const lx of [W * 0.05, W * 0.2, W * 0.325]) {
    ctx.beginPath(); ctx.moveTo(lx, pierY); ctx.lineTo(lx, pierY - 46); ctx.stroke();
  }
  const ax = W * 0.265, ay = pierY; // angler feet
  drawAngler(ctx, ax, ay, t, g);
  // rod: from hands, bends with tension / charge
  const handX = ax + 17, handY = ay - 52;
  const bend = g.phase === 'reeling' ? g.tension / 100 : g.phase === 'charging' ? -g.charge * 0.7 : 0.14;
  const rodLen = Math.min(W * 0.24, 235);
  const tipX = handX + rodLen * Math.cos(-0.62 + bend * 0.34);
  const tipY = handY + rodLen * Math.sin(-0.62 + bend * 0.34);
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(handX - 12, handY + 9);
  ctx.quadraticCurveTo(handX + rodLen * 0.5, handY - rodLen * 0.52 + bend * 26, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#8a5c30'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(handX + rodLen * 0.55, handY - rodLen * 0.5 + bend * 24, tipX, tipY); ctx.stroke();
  // reel
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath(); ctx.arc(handX + 4, handY + 8, 6.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a5c1c'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(handX + 4, handY + 8, 6.5, 0, 7); ctx.stroke();

  // line + bobber / fish
  const waterY = horizon + (H - horizon) * 0.42;
  let endX = null, endY = null;
  if (g.phase === 'flying') {
    const p = Math.min(1, g.phaseTimer / 0.55);
    const tx = W * (0.35 + g.castPower * 0.55);
    endX = tipX + (tx - tipX) * p;
    endY = tipY + (waterY - tipY) * p - Math.sin(p * Math.PI) * 66;
  } else if (g.bobber && ['waiting', 'bite'].includes(g.phase)) {
    endX = W * g.bobber.x;
    endY = waterY + Math.sin(t * 2.6) * 2.5 + g.bobber.dip * 7;
  } else if (g.phase === 'reeling' && g.fish) {
    // fish runs from far water toward the pier as progress grows; leaps late
    const p = g.progress;
    endX = W * (0.88 - p * 0.5) + Math.sin(t * 5.2) * 13 * (1 - p * 0.5);
    const leap = p > 0.72 ? Math.sin((p - 0.72) / 0.28 * Math.PI) * 52 : 0;
    endY = waterY + 16 - p * 14 - leap + Math.sin(t * 7) * 3;
  } else if (g.phase === 'caught' && g.lastCatch) {
    endX = ax + 66; endY = ay - 92 + Math.sin(t * 6) * 4;
  }
  if (endX !== null) {
    ctx.strokeStyle = g.phase === 'reeling' && g.tension > 88 ? 'rgba(255,110,90,.95)' : 'rgba(240,248,255,.85)';
    ctx.lineWidth = g.phase === 'reeling' ? 1.8 : 1.3;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    const sag = g.phase === 'reeling' ? 4 : 26;
    ctx.quadraticCurveTo((tipX + endX) / 2, Math.max(tipY, endY) + sag, endX, endY);
    ctx.stroke();
  }
  if (g.phase === 'waiting' || g.phase === 'bite' || g.phase === 'flying') {
    if (endX !== null) {
      // ripples
      ctx.strokeStyle = 'rgba(200,240,255,.55)'; ctx.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) {
        const r = 7 + ((t * 16 + i * 9) % 26);
        ctx.globalAlpha = 0.55 - r / 60;
        ctx.beginPath(); ctx.ellipse(endX, waterY + 3, r, r * 0.32, 0, 0, 7); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // bobber
      ctx.fillStyle = '#e8452c';
      ctx.beginPath(); ctx.arc(endX, endY - 3, 6, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fdf6e3';
      ctx.beginPath(); ctx.arc(endX, endY - 3, 6, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = '#20303e'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(endX, endY - 3, 6, 0, 7); ctx.stroke();
      if (g.phase === 'bite') {
        ctx.fillStyle = '#ffd75e';
        ctx.font = '900 30px Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillText('!', endX, endY - 24 + Math.sin(t * 14) * 3);
      }
    }
  }
  if (g.phase === 'reeling' && g.fish && endX !== null) {
    const sp = g.fish.species;
    const len = 44 + Math.min(86, g.fish.kg * 7) + sp.tier * 7;
    // splash crown
    ctx.strokeStyle = 'rgba(220,245,255,.8)'; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * (0.15 + i * 0.12);
      const r = 16 + Math.sin(t * 11 + i * 2.4) * 7;
      ctx.beginPath();
      ctx.moveTo(endX, waterY + 2);
      ctx.lineTo(endX + Math.cos(a) * r * 1.5, waterY + 2 + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(200,240,255,.6)';
    ctx.beginPath(); ctx.ellipse(endX, waterY + 4, len * 0.75, 9, 0, 0, 7); ctx.stroke();
    drawFishShape(ctx, endX, endY, len, sp.hue, -1, t * 9);
    // tier tag over the fish
    ctx.font = '900 12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(6,18,30,.78)';
    const label = `${sp.name} · ${g.fish.kg.toFixed(1)} kg`;
    const w = ctx.measureText(label).width + 16;
    roundRect(ctx, endX - w / 2, endY - len * 0.42 - 26, w, 19, 9); ctx.fill();
    ctx.fillStyle = TIER_COLORS[sp.tier];
    ctx.fillText(label, endX, endY - len * 0.42 - 12);
  }
  if (g.phase === 'caught' && g.lastCatch && endX !== null) {
    const sp = g.lastCatch.species;
    const len = 58 + Math.min(80, g.lastCatch.kg * 7) + sp.tier * 6;
    drawFishShape(ctx, endX, endY, len, sp.hue, -1, t * 7);
    ctx.fillStyle = 'rgba(255,220,120,.9)';
    for (let i = 0; i < 10; i++) {
      const a = t * 2.2 + i * 0.63;
      ctx.beginPath();
      ctx.arc(endX + Math.cos(a) * (len * 0.62), endY + Math.sin(a) * 30, 2.2, 0, 7);
      ctx.fill();
    }
  }
  // weather overlays
  if (g.weather.id === 'rain' || g.weather.id === 'storm') {
    ctx.strokeStyle = 'rgba(190,225,255,.4)'; ctx.lineWidth = 1.3;
    const rr = rngFrom(7);
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = (rr() * W + t * 130) % W, y = (rr() * H + t * 430) % H;
      ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 13);
    }
    ctx.stroke();
  }
  if (g.weather.id === 'mist') {
    ctx.fillStyle = 'rgba(200,220,235,.13)';
    for (let i = 0; i < 4; i++) {
      const y = horizon - 18 + i * 26 + Math.sin(t * 0.4 + i) * 5;
      ctx.beginPath(); ctx.ellipse(W / 2 + Math.sin(t * 0.22 + i * 2) * 60, y, W * 0.62, 17, 0, 0, 7); ctx.fill();
    }
  }
  return { tipX, tipY, waterY, pierY };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLantern(ctx, x, y, t, s = 1) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 34 * s);
  glow.addColorStop(0, 'rgba(255,190,90,.55)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow; ctx.fillRect(x - 36 * s, y - 36 * s, 72 * s, 72 * s);
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath(); ctx.ellipse(x, y, 9 * s, 12 * s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(150,70,20,.8)'; ctx.lineWidth = 1.2;
  for (const dx of [-5, 0, 5]) {
    ctx.beginPath(); ctx.ellipse(x + dx * s * 0.7, y, 4.4 * s, 12 * s, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = '#8a3c14';
  ctx.fillRect(x - 6 * s, y - 15 * s, 12 * s, 4 * s);
  ctx.fillRect(x - 6 * s, y + 11 * s, 12 * s, 4 * s);
  ctx.strokeStyle = '#c9452c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + 15 * s);
  ctx.quadraticCurveTo(x + Math.sin(t * 2.4 + x) * 3, y + 24 * s, x + Math.sin(t * 2.4 + x) * 5, y + 30 * s);
  ctx.stroke();
}

function drawBank(ctx, W, H, horizon, t, g) {
  // stall silhouettes along the far bank (right side) with awnings + lanterns
  const stalls = 5;
  for (let i = 0; i < stalls; i++) {
    const x = W * 0.44 + i * W * 0.115;
    const w = W * 0.1, h = 34 + (i % 3) * 9;
    ctx.fillStyle = 'rgba(16,12,34,.92)';
    ctx.fillRect(x, horizon - h, w, h);
    ctx.fillStyle = ['#7a2c3a', '#27566b', '#6b4a1f', '#3a5c46', '#5c2c5e'][i];
    ctx.beginPath();
    ctx.moveTo(x - 5, horizon - h); ctx.lineTo(x + w / 2, horizon - h - 15);
    ctx.lineTo(x + w + 5, horizon - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,140,.92)';
    ctx.fillRect(x + 7, horizon - h + 12, w - 14, h - 18);
    ctx.fillStyle = 'rgba(120,60,30,.85)';
    for (let j = 0; j < 4; j++) ctx.fillRect(x + 11 + j * (w - 24) / 3, horizon - 16, 5, 9);
    drawLantern(ctx, x + w / 2, horizon - h - 24, t + i, 0.8);
  }
  // lantern string sagging across the top-left
  ctx.strokeStyle = 'rgba(20,14,30,.85)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.quadraticCurveTo(W * 0.3, 78, W * 0.58, 30);
  ctx.stroke();
  const hues = [18, 42, 350, 160, 200, 280, 36, 12, 90];
  for (let i = 0; i < 9; i++) {
    const p = (i + 0.5) / 9;
    const x = (1 - p) * (1 - p) * 0 + 2 * (1 - p) * p * W * 0.3 + p * p * W * 0.58;
    const y = (1 - p) * (1 - p) * 26 + 2 * (1 - p) * p * 78 + p * p * 30;
    ctx.save();
    ctx.translate(x, y + 13);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    glow.addColorStop(0, `hsla(${hues[i]} 95% 65% / .5)`); glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow; ctx.fillRect(-28, -28, 56, 56);
    ctx.fillStyle = `hsl(${hues[i]} 88% 62%)`;
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 10.5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(60,20,10,.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, 4, 10.5, 0, 0, 7); ctx.stroke();
    ctx.restore();
  }
  // a moored boat bobbing right
  const boatX = W * 0.9, boatY = horizon + (H - horizon) * 0.3 + Math.sin(t * 1.6) * 3;
  ctx.fillStyle = '#241430';
  ctx.beginPath();
  ctx.moveTo(boatX - 52, boatY); ctx.lineTo(boatX + 52, boatY);
  ctx.lineTo(boatX + 36, boatY + 17); ctx.lineTo(boatX - 36, boatY + 17);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a2417'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(boatX, boatY); ctx.lineTo(boatX, boatY - 44); ctx.stroke();
  drawLantern(ctx, boatX, boatY - 50, t, 0.85);
  ctx.fillStyle = 'rgba(255,200,110,.35)';
  ctx.beginPath(); ctx.ellipse(boatX, boatY + 24, 44, 5, 0, 0, 7); ctx.fill();
}

function drawAngler(ctx, x, y, t, g) {
  const lean = g.phase === 'reeling' ? -0.12 - g.tension / 900 : g.phase === 'charging' ? g.charge * 0.14 : Math.sin(t * 1.4) * 0.02;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  // legs + boots
  ctx.strokeStyle = '#22344a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(-8, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(11, -2); ctx.stroke();
  ctx.fillStyle = '#14202e';
  ctx.fillRect(-15, -6, 13, 6); ctx.fillRect(6, -6, 14, 6);
  // coat
  const coat = ctx.createLinearGradient(0, -78, 0, -30);
  coat.addColorStop(0, '#2e6b6e'); coat.addColorStop(1, '#1c464a');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-11, -32); ctx.quadraticCurveTo(-14, -66, -6, -76);
  ctx.lineTo(10, -76); ctx.quadraticCurveTo(16, -60, 13, -32);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b34a'; ctx.fillRect(-11, -40, 24, 5); // belt
  // scarf
  ctx.fillStyle = '#c9452c';
  ctx.beginPath(); ctx.ellipse(2, -76, 10, 5, 0, 0, 7); ctx.fill();
  ctx.fillRect(-9, -76, 6, 17 + Math.sin(t * 3) * 2);
  // head + hat
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(2, -88, 10.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#17303e';
  ctx.beginPath(); ctx.arc(8.5, -89, 1.7, 0, 7); ctx.fill(); // eye
  ctx.fillStyle = '#8a5c2c';
  ctx.beginPath(); ctx.ellipse(2, -96, 17, 4.6, -0.06, 0, 7); ctx.fill(); // brim
  ctx.beginPath(); ctx.ellipse(2, -101, 10, 7.5, 0, Math.PI, 0); ctx.fill(); // crown
  ctx.fillStyle = '#c9452c'; ctx.fillRect(-8, -99, 20, 3.4); // hat band
  // arms to the rod grip
  ctx.strokeStyle = '#26595d'; ctx.lineWidth = 7.5;
  ctx.beginPath(); ctx.moveTo(6, -70); ctx.quadraticCurveTo(16, -62, 17, -52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -68); ctx.quadraticCurveTo(8, -56, 11, -46); ctx.stroke();
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(17, -52, 4.4, 0, 7); ctx.arc(11, -46, 4.2, 0, 7); ctx.fill();
  ctx.restore();
  // creel basket beside the angler
  ctx.fillStyle = '#7a5228';
  ctx.beginPath();
  ctx.moveTo(x - 44, y - 2); ctx.lineTo(x - 38, y - 24); ctx.lineTo(x - 14, y - 24); ctx.lineTo(x - 9, y - 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,22,8,.6)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x - 42 + i, y - 8 - i * 6); ctx.lineTo(x - 11 - i, y - 8 - i * 6); ctx.stroke();
  }
  if (g.bag.length) { // fish tails poking out of the creel
    for (let i = 0; i < Math.min(3, g.bag.length); i++) {
      drawFishShape(ctx, x - 34 + i * 9, y - 27, 24, g.bag[i].species.hue, 1, t * 4 + i, 0.95);
    }
  }
}
