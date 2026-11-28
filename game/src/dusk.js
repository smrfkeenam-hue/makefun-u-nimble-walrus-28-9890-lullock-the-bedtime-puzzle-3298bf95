// dusk.js — the dimming model. Dusk rises one eighth per settled dial,
// and everything in the scene follows it: the sky darkens, stars come out,
// the room's glow fades and the sound quiets. Nothing ever jumps: dusk
// eases toward its target over a couple of slow seconds.

import { makeRandom, range } from './random.js';

export const SKY_BRIGHT = [42, 53, 96];
export const SKY_DARK = [6, 8, 24];
export const GLOW_BRIGHT = [245, 233, 200];
export const GLOW_DARK = [190, 175, 140];

export function makeDusk(seed) {
  const rnd = makeRandom(seed * 7919 + 13);
  // A fixed star field, denser toward the top of the sky.
  const stars = Array.from({ length: 140 }, () => ({
    x: rnd(),
    y: Math.pow(rnd(), 1.6),
    r: range(rnd, 0.6, 1.9),
    twinkle: range(rnd, 0.4, 1.4),
    phase: range(rnd, 0, Math.PI * 2),
  }));
  return { level: 0, target: 0, stars };
}

export function setDuskTarget(dusk, settledCount, total) {
  dusk.target = settledCount / total;
}

export function stepDusk(dusk, dt) {
  const ease = 1 - Math.exp(-dt * 0.8);
  dusk.level += (dusk.target - dusk.level) * ease;
}

export function snapDusk(dusk, level) {
  dusk.level = level;
  dusk.target = level;
}

export function mixColor(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

export function css(rgb, alpha = 1) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

export function skyColor(dusk) {
  return mixColor(SKY_BRIGHT, SKY_DARK, dusk.level);
}

export function glowColor(dusk) {
  return mixColor(GLOW_BRIGHT, GLOW_DARK, dusk.level);
}

// How many stars are visible yet, and how bright they are.
export function starVisibility(dusk) {
  return {
    count: Math.floor(30 + dusk.level * 110),
    alpha: 0.25 + dusk.level * 0.7,
  };
}
