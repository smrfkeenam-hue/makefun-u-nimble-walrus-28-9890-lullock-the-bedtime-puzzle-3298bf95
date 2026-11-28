// random.js — a tiny seeded random generator, so a screenshot seed
// reproduces the same sky, star field and dial layout every run.
// mulberry32: small, deterministic, no dependencies.
export function makeRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a value in [min, max) from a seeded generator.
export function range(rnd, min, max) {
  return min + rnd() * (max - min);
}
