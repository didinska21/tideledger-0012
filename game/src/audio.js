// Tiny WebAudio synth: plip, bite bell, reel clicks, catch chime. No files.
let ctx = null;
function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
export const sfx = {
  cast() { tone(520, 0.22, 'sine', 0.05, 420); },
  plip() { tone(880, 0.12, 'sine', 0.06, -520); },
  nibble() { tone(660, 0.07, 'triangle', 0.04); },
  bite() { tone(1180, 0.28, 'triangle', 0.11); setTimeout(() => tone(1560, 0.3, 'triangle', 0.09), 90); },
  reel() { tone(240 + Math.random() * 60, 0.04, 'square', 0.015); },
  snap() { tone(180, 0.35, 'sawtooth', 0.1, -120); },
  catch() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'triangle', 0.09), i * 95)); },
  coin() { tone(1320, 0.14, 'triangle', 0.07); setTimeout(() => tone(1760, 0.2, 'triangle', 0.06), 70); },
  release() { tone(740, 0.4, 'sine', 0.07, 380); },
};
