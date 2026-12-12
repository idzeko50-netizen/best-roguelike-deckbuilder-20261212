// Synthesised WebAudio: bells, paper, water. No audio files, no network.
let ctx = null;
let muted = false;
export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  try { toneInner(freq, dur, type, gain, slideTo); } catch { /* audio is garnish */ }
}
function toneInner(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}
function noise(dur, gain = 0.08, freq = 900) {
  try { noiseInner(dur, gain, freq); } catch { /* audio is garnish */ }
}
function noiseInner(dur, gain, freq) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = freq;
  const amp = ac.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}
export const sounds = {
  card() { noise(0.12, 0.06, 1800); },
  hit() { noise(0.16, 0.14, 420); tone(120, 0.16, 'triangle', 0.14, 60); },
  block() { tone(340, 0.14, 'triangle', 0.1, 240); },
  bell() { tone(880, 0.9, 'sine', 0.1); tone(1318, 0.7, 'sine', 0.05); tone(587, 1.1, 'sine', 0.06); },
  coin() { tone(1568, 0.12, 'square', 0.04); setTimeout(() => tone(2093, 0.18, 'square', 0.04), 70); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.08, 110); },
  heal() { tone(523, 0.3, 'sine', 0.08); setTimeout(() => tone(784, 0.4, 'sine', 0.08), 110); },
  turn() { noise(0.2, 0.05, 700); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'sine', 0.09), i * 130)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.6, 'triangle', 0.09), i * 170)); },
};
