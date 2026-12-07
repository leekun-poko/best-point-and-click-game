// audio.js — the sound of the night aquarium, synthesized live with
// Web Audio: a slow underwater pad, the soft blip of a click landing, a
// small chime when something kind happens. No audio files, nothing loaded.

let ctx = null;
let padNodes = null;
let enabled = true;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function startAmbience() {
  const ac = ensureCtx();
  if (!ac || padNodes) return;
  const gain = ac.createGain();
  gain.gain.value = 0.0;
  gain.connect(ac.destination);
  gain.gain.linearRampToValueAtTime(0.045, ac.currentTime + 2.5);
  const oscs = [];
  // a low, slow chord: D below middle C and its fifth, breathing
  for (const [freq, detune] of [[73.42, 0], [110.0, 4], [146.83, -3]]) {
    const o = ac.createOscillator();
    o.type = 'sine'; o.frequency.value = freq; o.detune.value = detune;
    const og = ac.createGain(); og.gain.value = 0.33;
    o.connect(og); og.connect(gain); o.start();
    oscs.push(o);
  }
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain(); lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain); lfoGain.connect(gain.gain); lfo.start();
  padNodes = { gain, oscs, lfo };
}

function blip(freq, dur, type = 'sine', vol = 0.08, when = 0) {
  const ac = ensureCtx();
  if (!ac || !enabled) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  const t0 = ac.currentTime + when;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(ac.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

export function soundClick() { blip(660, 0.09, 'triangle', 0.05); }
export function soundStep() { blip(190, 0.05, 'sine', 0.02); }
export function soundChime() { blip(880, 0.5, 'sine', 0.07); blip(1318, 0.7, 'sine', 0.05, 0.09); }
export function soundSplash() { blip(320, 0.3, 'sine', 0.06); blip(240, 0.4, 'sine', 0.05, 0.07); }

export function toggleAudio() {
  enabled = !enabled;
  if (padNodes) padNodes.gain.gain.value = enabled ? 0.045 : 0.0;
  return enabled;
}
