// ring.js — the one slow rotating puzzle: a ring of eight moon dials.
// Each dial carries a crescent. Its star waits on the outer rim at the
// dial's home angle. Turning the ring sweeps every crescent past its star;
// a dial settles only when it drifts past its star SLOWLY — spin too fast
// and it slips by, with no penalty, and you simply turn back.
// There is no score, no timer and no fail state: turning slowly is the game.

export const DIAL_COUNT = 8;
const STEP = 360 / DIAL_COUNT;
// A dial settles when the ring angle reaches its settle angle. The settle
// angles are spread across one full turn so the dials land one at a time,
// in order, as the ring turns either way.
const SETTLE_START = 30;
const SETTLE_SPREAD = 40;
export const CATCH_WINDOW_DEG = 7;
// Faster than this and a dial slips past its star instead of catching.
export const CATCH_MAX_SPEED_DEG_S = 25;
// The ring itself can never spin fast: its speed is capped, so the motion
// stays gentle no matter how hard the pointer is dragged.
export const RING_MAX_SPEED_DEG_S = 60;
export const KEY_SPEED_DEG_S = 20;

function wrapDeg(deg) {
  let d = deg % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export function settleAngle(i) {
  return SETTLE_START + i * SETTLE_SPREAD;
}

export function homeAngle(i) {
  return i * STEP;
}

// A dial's crescent points at (ringAngle + i * 5 - SETTLE_START) in world
// space, so it meets its star exactly when the ring reaches settleAngle(i).
export function crescentAngle(ring, i) {
  return ring.angle + i * 5 - SETTLE_START;
}

export function makeRing() {
  return {
    angle: 0,
    velocity: 0,
    dials: Array.from({ length: DIAL_COUNT }, (_, i) => ({
      index: i,
      settled: false,
      // Last moment this dial slipped past its star (for a faint flicker).
      slippedAt: -1000,
    })),
  };
}

export function settledCount(ring) {
  return ring.dials.filter((d) => d.settled).length;
}

export function allSettled(ring) {
  return ring.dials.every((d) => d.settled);
}

// Advance the ring by dt seconds. `drive` is the angular velocity the
// player is asking for (deg/s, already capped by the caller). Returns the
// list of dials that settled during this step.
export function stepRing(ring, dt, drive, nowMs) {
  const target = Math.max(-RING_MAX_SPEED_DEG_S, Math.min(RING_MAX_SPEED_DEG_S, drive));
  // Ease toward the driven speed so the ring never jerks.
  const ease = 1 - Math.exp(-dt * 6);
  ring.velocity += (target - ring.velocity) * ease;
  ring.angle = (ring.angle + ring.velocity * dt) % 360;

  const newly = [];
  const speed = Math.abs(ring.velocity);
  for (const dial of ring.dials) {
    if (dial.settled) continue;
    const diff = wrapDeg(crescentAngle(ring, dial.index) - homeAngle(dial.index));
    if (Math.abs(diff) < CATCH_WINDOW_DEG) {
      if (speed < CATCH_MAX_SPEED_DEG_S) {
        dial.settled = true;
        newly.push(dial.index);
      } else if (nowMs - dial.slippedAt > 400) {
        dial.slippedAt = nowMs;
      }
    }
  }
  return newly;
}

// Force a state (used by screenshot mode, never during play).
export function forceRing(ring, angleDeg, settledUpTo) {
  ring.angle = angleDeg;
  ring.velocity = 0;
  for (const dial of ring.dials) {
    dial.settled = dial.index < settledUpTo;
    dial.slippedAt = -1000;
  }
}
