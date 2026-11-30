// Tiny WebAudio synth: no sound files, everything is an oscillator.
// Mute with M. Audio starts only after the first user gesture.
export function createAudio() {
  return { ctx: null, muted: false, musicT: 0 };
}

function ensure(a) {
  if (!a.ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      a.ctx = new AC();
    } catch { a.ctx = null; }
  }
  if (a.ctx && a.ctx.state === 'suspended') a.ctx.resume();
  return a.ctx;
}

export function blip(a, freq, dur, type, vol) {
  if (a.muted) return;
  const ctx = ensure(a);
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type || 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol || 0.08, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(); o.stop(ctx.currentTime + dur);
}

export function sfx(a, name) {
  if (a.muted) return;
  if (name === 'pickup') blip(a, 660, 0.12, 'triangle', 0.09);
  else if (name === 'craft') { blip(a, 440, 0.1, 'square', 0.06); setTimeout(() => blip(a, 660, 0.14, 'square', 0.06), 90); }
  else if (name === 'hit') blip(a, 160, 0.12, 'sawtooth', 0.1);
  else if (name === 'hurt') blip(a, 110, 0.25, 'sawtooth', 0.12);
  else if (name === 'feat') { blip(a, 523, 0.12, 'sine', 0.09); setTimeout(() => blip(a, 784, 0.2, 'sine', 0.09), 110); }
  else if (name === 'wolf') blip(a, 90, 0.5, 'sawtooth', 0.07);
}

// A slow two-note drone that follows the day: warm by day, low by night.
export function musicTick(a, dt, night) {
  if (a.muted) return;
  a.musicT -= dt;
  if (a.musicT > 0) return;
  a.musicT = night ? 3.4 : 2.6;
  blip(a, night ? 98 : 196, 1.4, 'sine', 0.025);
  setTimeout(() => blip(a, night ? 147 : 294, 1.2, 'sine', 0.02), 700);
}
