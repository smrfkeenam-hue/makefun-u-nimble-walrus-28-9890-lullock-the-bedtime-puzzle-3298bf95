// sound.js — soft sounds, made with the Web Audio API, no audio files.
// A low pad hums underneath everything; each settled dial plays one quiet
// note, lower as the night deepens; the breathing cue swells a low tone in
// and out with the breath. Volume always follows dusk downward, never up.
// Sound starts only after the player's first gesture, and M mutes it.

const SETTLE_NOTES = [523.25, 493.88, 440.0, 415.3, 392.0, 369.99, 349.23, 329.63];

export function makeSound() {
  return {
    ctx: null,
    padGain: null,
    breathGain: null,
    breathOsc: null,
    muted: false,
    started: false,
  };
}

function ensureContext(sound) {
  if (sound.ctx) return true;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return false;
  sound.ctx = new Ctor();
  // The pad: two soft sines a fifth apart, through a low-pass, very quiet.
  const pad = sound.ctx.createGain();
  pad.gain.value = 0.035;
  const filter = sound.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 620;
  filter.connect(pad);
  pad.connect(sound.ctx.destination);
  for (const freq of [110, 164.81]) {
    const osc = sound.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.connect(filter);
    osc.start();
  }
  sound.padGain = pad;
  // The breath tone: silent until the breathing cue swells it.
  const breathGain = sound.ctx.createGain();
  breathGain.gain.value = 0;
  breathGain.connect(sound.ctx.destination);
  const breathOsc = sound.ctx.createOscillator();
  breathOsc.type = 'sine';
  breathOsc.frequency.value = 196;
  breathOsc.connect(breathGain);
  breathOsc.start();
  sound.breathGain = breathGain;
  sound.breathOsc = breathOsc;
  return true;
}

export function startSound(sound) {
  if (sound.started) return;
  if (!ensureContext(sound)) return;
  if (sound.ctx.state === 'suspended') sound.ctx.resume();
  sound.started = true;
}

export function setMuted(sound, muted) {
  sound.muted = muted;
  if (sound.padGain) sound.padGain.gain.value = muted ? 0 : 0.035;
  if (sound.breathGain && sound.ctx) {
    // The breath tone stays silent unless the cue is swelling it.
    sound.breathGain.gain.setTargetAtTime(0, sound.ctx.currentTime, 0.2);
  }
}

// The pad and every note get quieter as dusk deepens.
export function setDuskVolume(sound, duskLevel) {
  if (!sound.ctx || !sound.padGain) return;
  const vol = sound.muted ? 0 : 0.035 * (1 - 0.6 * duskLevel);
  sound.padGain.gain.setTargetAtTime(vol, sound.ctx.currentTime, 0.5);
}

export function playSettle(sound, dialIndex, duskLevel) {
  if (!sound.ctx || sound.muted) return;
  const t = sound.ctx.currentTime;
  const osc = sound.ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = SETTLE_NOTES[dialIndex % SETTLE_NOTES.length];
  const gain = sound.ctx.createGain();
  const peak = 0.11 * (1 - 0.5 * duskLevel);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(peak, t + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
  osc.connect(gain);
  gain.connect(sound.ctx.destination);
  osc.start(t);
  osc.stop(t + 2.4);
  // A soft fifth below, half as loud, for warmth.
  const low = sound.ctx.createOscillator();
  low.type = 'sine';
  low.frequency.value = SETTLE_NOTES[dialIndex % SETTLE_NOTES.length] / 2;
  const lowGain = sound.ctx.createGain();
  lowGain.gain.setValueAtTime(0, t);
  lowGain.gain.linearRampToValueAtTime(peak * 0.5, t + 0.05);
  lowGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
  low.connect(lowGain);
  lowGain.connect(sound.ctx.destination);
  low.start(t);
  low.stop(t + 2.8);
}

// Swell the breath tone with the breath circle: 0 at the edges, 1 at full inhale.
export function setBreathSwell(sound, amount) {
  if (!sound.ctx || !sound.breathGain) return;
  const vol = sound.muted ? 0 : 0.05 * amount;
  sound.breathGain.gain.setTargetAtTime(vol, sound.ctx.currentTime, 0.4);
}
