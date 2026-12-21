// Procedural WebAudio sounds: clicks, locks, chimes. No audio files.
let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain || 0.08, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain, delay) {
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const g = ac.createGain(); g.gain.value = gain || 0.05;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
  src.connect(f).connect(g).connect(ac.destination);
  src.start(t0);
}

export function sfx(name) {
  try {
    if (name === 'click') tone(660, 0.06, 'triangle', 0.05);
    else if (name === 'hover') tone(880, 0.03, 'sine', 0.015);
    else if (name === 'pickup') { tone(523, 0.12, 'triangle', 0.07); tone(784, 0.16, 'triangle', 0.07, null, 0.07); }
    else if (name === 'unlock') { noiseBurst(0.08, 0.08); tone(196, 0.18, 'square', 0.05, 392, 0.05); tone(988, 0.22, 'sine', 0.06, null, 0.16); }
    else if (name === 'locked') { tone(140, 0.14, 'square', 0.05, 110); noiseBurst(0.05, 0.04, 0.02); }
    else if (name === 'beep') tone(1046, 0.07, 'sine', 0.06);
    else if (name === 'deny') { tone(220, 0.16, 'sawtooth', 0.045); tone(185, 0.2, 'sawtooth', 0.045, null, 0.13); }
    else if (name === 'dial') { noiseBurst(0.04, 0.07); tone(340, 0.05, 'triangle', 0.05); }
    else if (name === 'creak') tone(90, 0.5, 'sawtooth', 0.03, 160);
    else if (name === 'beam') { tone(392, 0.6, 'sine', 0.05, 784); tone(587, 0.6, 'sine', 0.04, 1175, 0.1); }
    else if (name === 'win') [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'triangle', 0.07, null, i * 0.13));
    else if (name === 'page') noiseBurst(0.18, 0.035);
    else if (name === 'tick') tone(1568, 0.03, 'square', 0.018);
    else if (name === 'chime') { tone(1318, 0.4, 'sine', 0.05); tone(1975, 0.5, 'sine', 0.035, null, 0.09); }
  } catch (e) { /* sound is decoration; never break the room */ }
}
