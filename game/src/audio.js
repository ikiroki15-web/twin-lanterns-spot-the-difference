// Tiny WebAudio synth: no audio files, every sound is made from oscillators.
let ctx = null;
let muted = false;

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playFound(combo = 0) {
  const base = 660 + Math.min(combo, 8) * 45;
  tone(base, 0, 0.16, 'sine', 0.14);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.12);
  tone(base * 2, 0.14, 0.3, 'triangle', 0.07);
}

export function playWrong() {
  tone(196, 0, 0.18, 'square', 0.05);
  tone(147, 0.08, 0.24, 'square', 0.045);
}

export function playHint() {
  tone(880, 0, 0.14, 'triangle', 0.09);
  tone(1175, 0.1, 0.2, 'triangle', 0.08);
}

export function playTick() { tone(1046, 0, 0.07, 'sine', 0.05); }

export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.11));
}

export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.3, 'sine', 0.1));
}

export function playClick() { tone(740, 0, 0.06, 'triangle', 0.05); }
