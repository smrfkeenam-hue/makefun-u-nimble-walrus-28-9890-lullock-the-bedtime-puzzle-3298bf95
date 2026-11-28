// breath.js — the closing breathing cue. Once the last dial settles, the
// ring fades and a soft circle breathes: in for four slow seconds, out for
// six, three times. Then a quiet good night, and R begins again.
// Nothing here is timed by a clock the player can see; there is no timer,
// only the rhythm of slow breaths.

export const BREATHS_TOTAL = 3;
export const INHALE_S = 4;
export const EXHALE_S = 6;

export function makeBreath() {
  return {
    active: false,
    fade: 0,
    breath: 0,
    phase: 'in',
    phaseT: 0,
    done: false,
  };
}

export function startBreath(breath) {
  breath.active = true;
  breath.fade = 0;
  breath.breath = 0;
  breath.phase = 'in';
  breath.phaseT = 0;
  breath.done = false;
}

// Returns the circle's fullness 0..1 (0 = empty, 1 = full inhale) and the
// word the cue is showing right now.
export function stepBreath(breath, dt) {
  if (!breath.active) return { fullness: 0, word: '', fading: 1 };
  breath.fade = Math.min(1, breath.fade + dt / 2);
  if (breath.done) return { fullness: 0.15, word: 'Good night.', fading: breath.fade };

  breath.phaseT += dt;
  const span = breath.phase === 'in' ? INHALE_S : EXHALE_S;
  const p = Math.min(1, breath.phaseT / span);
  // Smooth in and out: no sudden jumps at the turn of a breath.
  const eased = 0.5 - 0.5 * Math.cos(Math.PI * p);
  const fullness = breath.phase === 'in' ? 0.15 + 0.85 * eased : 1 - 0.85 * eased;
  const word = breath.phase === 'in' ? 'breathe in…' : 'breathe out…';

  if (p >= 1) {
    breath.phaseT = 0;
    if (breath.phase === 'in') {
      breath.phase = 'out';
    } else {
      breath.phase = 'in';
      breath.breath += 1;
      if (breath.breath >= BREATHS_TOTAL) breath.done = true;
    }
  }
  return { fullness, word, fading: breath.fade };
}
