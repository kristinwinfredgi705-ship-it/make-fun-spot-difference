// sound.js — tiny synthesised chimes, no audio files. A soft two-note
// ring for a find, a low thud for a miss, a little arpeggio to finish.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

export function playFound(combo = 0) {
  const base = 660 * Math.pow(1.059, Math.min(combo, 8));
  tone(base, 0, 0.35, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.14);
}

export function playMiss() {
  tone(160, 0, 0.22, 'triangle', 0.16);
  tone(120, 0.05, 0.26, 'triangle', 0.12);
}

export function playHint() {
  tone(880, 0, 0.3, 'sine', 0.1);
  tone(1174, 0.12, 0.35, 'sine', 0.1);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.55, 'sine', 0.16));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.5, 'triangle', 0.14));
}

export function playTick() {
  tone(1046, 0, 0.08, 'square', 0.04);
}
