// shots.js — screenshot mode. The game reads ?shot= and ?seed= from the
// URL so its maker can capture each beat of a session as a real render of
// the app's own code: the bright start, the dimmed middle, the settled
// ring, and the breathing cue. A shot never changes how the game plays;
// it only sets the state before the first frame.

import { forceRing } from './ring.js';
import { snapDusk } from './dusk.js';
import { startBreath } from './breath.js';

export function readShot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number.parseInt(params.get('seed') || '1', 10);
  return {
    shot: ['start', 'play', 'settled', 'end'].includes(shot) ? shot : null,
    seed: Number.isFinite(seed) ? seed : 1,
  };
}

// Apply a shot's state: ring angle, settled dials, dusk level, and for
// 'end' the breathing cue already mid-inhale on its second breath, so the
// circle reads large and calm in a single still frame.
export function applyShot(state, shot) {
  if (!shot) return false;
  if (shot === 'start') {
    forceRing(state.ring, 0, 0);
    snapDusk(state.dusk, 0);
  } else if (shot === 'play') {
    // Ring turned to 150 degrees: the first four dials have found their
    // stars and the sky is halfway to night.
    forceRing(state.ring, 150, 4);
    snapDusk(state.dusk, 0.5);
  } else if (shot === 'settled') {
    forceRing(state.ring, 310, 8);
    snapDusk(state.dusk, 1);
  } else if (shot === 'end') {
    forceRing(state.ring, 310, 8);
    snapDusk(state.dusk, 1);
    startBreath(state.breath);
    state.breath.fade = 1;
    state.breath.breath = 1;
    state.breath.phase = 'in';
    state.breath.phaseT = 2.4;
  }
  return true;
}
