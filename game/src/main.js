// main.js — Lullock's boot and game loop.
// One session: turn the ring slowly, let each moon find its star, watch
// the night settle in, then breathe. Drag the ring with the pointer, or
// hold the arrow keys. M mutes, R begins again. Nothing is scored.

import { allSettled, makeRing, settledCount, stepRing, KEY_SPEED_DEG_S } from './ring.js';
import { makeDusk, setDuskTarget, stepDusk } from './dusk.js';
import { makeBreath, startBreath, stepBreath } from './breath.js';
import { makeSound, playSettle, setBreathSwell, setDuskVolume, setMuted, startSound } from './sound.js';
import { applyShot, readShot } from './shots.js';
import { render } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const shot = readShot();
const seed = shot.shot ? shot.seed : Math.floor(Math.random() * 100000);

const state = {
  w: 0,
  h: 0,
  ring: makeRing(),
  dusk: makeDusk(seed),
  breath: makeBreath(),
  breathView: { fullness: 0, word: '', fading: 0 },
  sound: makeSound(),
};

let drive = 0;
let dragging = false;
let lastPointerAngle = 0;
let lastFrameMs = performance.now();
let shotMode = false;

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  state.w = window.innerWidth;
  state.h = window.innerHeight;
  canvas.width = Math.floor(state.w * dpr);
  canvas.height = Math.floor(state.h * dpr);
  canvas.style.width = `${state.w}px`;
  canvas.style.height = `${state.h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function pointerAngle(e) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left - state.w / 2;
  const y = e.clientY - rect.top - (state.h / 2 + 6);
  return (Math.atan2(y, x) * 180) / Math.PI;
}

function angleDelta(a, b) {
  let d = a - b;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

canvas.addEventListener('pointerdown', (e) => {
  if (shotMode) return;
  startSound(state.sound);
  dragging = true;
  lastPointerAngle = pointerAngle(e);
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragging || shotMode) return;
  const a = pointerAngle(e);
  const delta = angleDelta(a, lastPointerAngle);
  lastPointerAngle = a;
  // The ring follows the pointer, but its speed is capped inside stepRing,
  // so a fast flick can never spin it — it only lags, gently.
  drive = (delta / Math.max(1, performance.now() - lastFrameMs)) * 1000;
});

function endDrag() {
  dragging = false;
  drive = 0;
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

const keys = new Set();
window.addEventListener('keydown', (e) => {
  if (shotMode) return;
  startSound(state.sound);
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    keys.add(e.key);
    e.preventDefault();
  } else if (e.key === 'm' || e.key === 'M') {
    setMuted(state.sound, !state.sound.muted);
  } else if ((e.key === 'r' || e.key === 'R') && state.breath.done) {
    resetSession();
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key));

function resetSession() {
  state.ring = makeRing();
  state.breath = makeBreath();
  state.breathView = { fullness: 0, word: '', fading: 0 };
  setDuskTarget(state.dusk, 0, 8);
}

// A click on the sound note toggles mute too.
canvas.addEventListener('click', (e) => {
  if (shotMode) return;
  const rect = canvas.getBoundingClientRect();
  if (e.clientX > rect.right - 110 && e.clientY > rect.bottom - 34) {
    startSound(state.sound);
    setMuted(state.sound, !state.sound.muted);
  }
});

shotMode = applyShot(state, shot.shot);

function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;

  if (!shotMode && !state.breath.active) {
    let want = drive;
    if (keys.has('ArrowLeft')) want = -KEY_SPEED_DEG_S;
    if (keys.has('ArrowRight')) want = KEY_SPEED_DEG_S;
    const newly = stepRing(state.ring, dt, want, nowMs);
    if (!dragging && keys.size === 0) drive = 0;
    if (newly.length > 0) {
      const count = settledCount(state.ring);
      setDuskTarget(state.dusk, count, 8);
      for (const i of newly) playSettle(state.sound, i, state.dusk.level);
      if (allSettled(state.ring)) startBreath(state.breath);
    }
  }

  stepDusk(state.dusk, dt);
  setDuskVolume(state.sound, state.dusk.level);
  if (state.breath.active) {
    state.breathView = stepBreath(state.breath, shotMode ? 0 : dt);
    setBreathSwell(state.sound, state.breathView.fullness);
  }
  render(ctx, state, nowMs);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
