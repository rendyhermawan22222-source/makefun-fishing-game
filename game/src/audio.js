// Tiny WebAudio synth: cast whoosh, bite plip, reel clicks, catch chime,
// shop coin. No audio files, nothing loaded. M toggles mute.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const c = ensure();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  cast() { tone(900, 0.28, 'sine', 0.05, 240); },
  splash() { tone(300, 0.16, 'triangle', 0.1, 90); tone(520, 0.1, 'sine', 0.05, 180, 0.03); },
  bite() { tone(880, 0.09, 'square', 0.06); tone(1320, 0.12, 'square', 0.06, null, 0.09); },
  reel() { tone(1400 + Math.random() * 500, 0.03, 'square', 0.025); },
  strain() { tone(180, 0.12, 'sawtooth', 0.05, 120); },
  snap() { tone(1600, 0.2, 'sawtooth', 0.1, 200); },
  escape() { tone(600, 0.3, 'sine', 0.08, 220); },
  catchFish(tier = 0) {
    const base = 523 + tier * 90;
    tone(base, 0.14, 'triangle', 0.12);
    tone(base * 1.25, 0.14, 'triangle', 0.12, null, 0.1);
    tone(base * 1.5, 0.22, 'triangle', 0.13, null, 0.2);
    if (tier >= 3) tone(base * 2, 0.4, 'sine', 0.12, null, 0.32);
  },
  coin() { tone(1568, 0.08, 'square', 0.05); tone(2093, 0.16, 'square', 0.05, null, 0.07); },
  quest() { tone(784, 0.12, 'triangle', 0.11); tone(1047, 0.2, 'triangle', 0.11, null, 0.11); },
  ui() { tone(700, 0.05, 'sine', 0.05); },
};
