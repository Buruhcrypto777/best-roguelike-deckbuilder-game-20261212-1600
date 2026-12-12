// audio.js — Belldeep's whole soundscape is synthesised with WebAudio: card swishes,
// wet hits, block clanks, the bell itself, and a slow drowned-music-box loop under it
// all. Nothing is loaded; the first click wakes the context, M or the speaker mutes.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

// A slow minor arpeggio, like a music box heard through water.
const MUSIC_NOTES = [220, 261.63, 329.63, 392, 329.63, 261.63, 196, 246.94, 293.66, 349.23, 293.66, 246.94];

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.9;
  return muted;
}

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  startMusic();
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.16, slideTo = null, delay = 0 } = {}) {
  if (!ensureContext() || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.14, freq = 900, delay = 0 } = {}) {
  if (!ensureContext() || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

function startMusic() {
  if (musicTimer) return;
  const playStep = () => {
    if (!muted && ctx && ctx.state === 'running') {
      const note = MUSIC_NOTES[step % MUSIC_NOTES.length];
      tone(note, 1.6, { type: 'triangle', gain: 0.045 });
      if (step % 4 === 0) tone(note / 2, 2.6, { type: 'sine', gain: 0.05 });
      step += 1;
    }
    musicTimer = setTimeout(playStep, 640);
  };
  playStep();
}

export const sfx = {
  unlock() { ensureContext(); },
  cardPlay() { noiseBurst(0.16, { gain: 0.1, freq: 1600 }); tone(520, 0.14, { type: 'triangle', gain: 0.06, slideTo: 760 }); },
  cardDraw() { noiseBurst(0.09, { gain: 0.05, freq: 2200 }); },
  hit(big = false) {
    noiseBurst(0.18, { gain: big ? 0.22 : 0.15, freq: 420 });
    tone(big ? 130 : 170, 0.22, { type: 'square', gain: 0.07, slideTo: 60 });
  },
  block() { tone(340, 0.16, { type: 'square', gain: 0.05 }); tone(510, 0.2, { gain: 0.06, delay: 0.03 }); },
  brine() { tone(880, 0.3, { gain: 0.05, slideTo: 440 }); noiseBurst(0.25, { gain: 0.05, freq: 3000 }); },
  power() { [392, 523.25, 659.25].forEach((f, i) => tone(f, 0.5, { type: 'triangle', gain: 0.08, delay: i * 0.09 })); },
  hurt() { tone(196, 0.3, { type: 'sawtooth', gain: 0.08, slideTo: 98 }); noiseBurst(0.2, { gain: 0.1, freq: 500 }); },
  die() { tone(320, 0.7, { type: 'triangle', gain: 0.1, slideTo: 55 }); noiseBurst(0.5, { gain: 0.08, freq: 300 }); },
  coin() { tone(1318, 0.12, { gain: 0.06 }); tone(1760, 0.2, { gain: 0.06, delay: 0.07 }); },
  bell() {
    [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) =>
      tone(f, 2.4 - i * 0.3, { gain: 0.11 - i * 0.02, delay: i * 0.02 }));
  },
  win() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.8, { type: 'triangle', gain: 0.09, delay: i * 0.14 })); sfx.bell(); },
  lose() { [392, 329.63, 261.63, 196].forEach((f, i) => tone(f, 0.9, { type: 'triangle', gain: 0.09, delay: i * 0.22 })); },
  click() { tone(660, 0.07, { type: 'triangle', gain: 0.05 }); },
  error() { tone(160, 0.16, { type: 'square', gain: 0.05 }); },
};
