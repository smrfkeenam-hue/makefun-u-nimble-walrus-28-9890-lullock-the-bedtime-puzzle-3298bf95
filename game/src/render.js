// render.js — everything the player sees, drawn on one canvas.
// The palette is a calm low-contrast dusk: deep indigo sky, warm cream
// moons, soft gold stars. It stays readable as it darkens, and nothing
// flashes, rushes or startles: the brightest thing on screen is the moon.

import { DIAL_COUNT, crescentAngle, homeAngle } from './ring.js';
import { css, glowColor, skyColor, starVisibility } from './dusk.js';

const TAU = Math.PI * 2;

function starPath(ctx, x, y, rOuter, rInner) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// A crescent whose lit face points along `angle` (radians, 0 = east).
// Drawn as a full moon with a bite taken out of the dark side.
function crescent(ctx, x, y, r, angle, moon, sky) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(-r * 0.42, 0, r * 0.92, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function wrapDeg(deg) {
  let d = deg % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export function render(ctx, s, nowMs) {
  const { w, h } = s;
  const cx = w / 2;
  const cy = h / 2 + 6;
  const R = Math.min(w, h) * 0.335;
  const sky = skyColor(s.dusk);
  const glow = glowColor(s.dusk);
  const timeS = nowMs / 1000;
  const textAlpha = 0.95 - s.dusk.level * 0.35;

  // Sky.
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, css(sky));
  grad.addColorStop(1, css([sky[0] * 0.55, sky[1] * 0.55, sky[2] * 0.7]));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Stars, coming out as dusk deepens.
  const vis = starVisibility(s.dusk);
  ctx.save();
  for (let i = 0; i < Math.min(vis.count, s.dusk.stars.length); i++) {
    const st = s.dusk.stars[i];
    const tw = 0.6 + 0.4 * Math.sin(timeS * st.twinkle + st.phase);
    ctx.globalAlpha = vis.alpha * tw * 0.9;
    ctx.fillStyle = '#f5e9c8';
    ctx.beginPath();
    ctx.arc(st.x * w, st.y * h, st.r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  const breathFade = s.breath.active ? s.breathView.fading : 0;
  const sceneAlpha = 1 - breathFade * 0.92;

  ctx.save();
  ctx.globalAlpha = sceneAlpha;

  // Soft glow behind the ring.
  const halo = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.5);
  halo.addColorStop(0, css(glow, 0.10 - s.dusk.level * 0.04));
  halo.addColorStop(1, css(glow, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // The ring itself: two thin circles, the track the dials ride.
  ctx.strokeStyle = css(glow, 0.35);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = css(glow, 0.14);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.62, 0, TAU);
  ctx.stroke();

  // Star notches on the outer rim, one per dial's home.
  for (let i = 0; i < DIAL_COUNT; i++) {
    const dial = s.ring.dials[i];
    const a = ((homeAngle(i) - 90) * Math.PI) / 180;
    const x = cx + Math.cos(a) * R * 1.04;
    const y = cy + Math.sin(a) * R * 1.04;
    const near = Math.abs(wrapDeg(crescentAngle(s.ring, i) - homeAngle(i)));
    const slipped = nowMs - dial.slippedAt < 300;
    let alpha = dial.settled ? 0.95 : 0.4;
    if (!dial.settled && near < 25) alpha = 0.55 + (1 - near / 25) * 0.45;
    if (slipped) alpha *= 0.45;
    // During the breathing cue the stars stay only as faint embers.
    alpha *= 1 - breathFade * 0.7;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = '#f5c86e';
    ctx.shadowBlur = dial.settled || near < 25 ? 14 : 0;
    ctx.fillStyle = '#f5c86e';
    starPath(ctx, x, y, 9, 4);
    ctx.fill();
    ctx.restore();
  }

  // The dials: unsettled ones ride the ring; settled ones rest at their stars.
  for (let i = 0; i < DIAL_COUNT; i++) {
    const dial = s.ring.dials[i];
    let x;
    let y;
    let angle;
    if (dial.settled) {
      const a = ((homeAngle(i) - 90) * Math.PI) / 180;
      x = cx + Math.cos(a) * R * 1.04;
      y = cy + Math.sin(a) * R * 1.04;
      angle = ((homeAngle(i) - 90) * Math.PI) / 180;
    } else {
      const a = ((s.ring.angle + i * (360 / DIAL_COUNT) - 90) * Math.PI) / 180;
      x = cx + Math.cos(a) * R * 0.82;
      y = cy + Math.sin(a) * R * 0.82;
      angle = ((crescentAngle(s.ring, i) - 90) * Math.PI) / 180;
    }
    const r = R * 0.085;
    ctx.save();
    if (dial.settled) {
      ctx.shadowColor = '#f5c86e';
      ctx.shadowBlur = 18;
    }
    crescent(ctx, x, y, r, angle, css(glow, 0.95), css(sky));
    ctx.restore();
    // A faint socket where an unsettled dial sits.
    if (!dial.settled) {
      ctx.strokeStyle = css(glow, 0.18);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, r + 5, 0, TAU);
      ctx.stroke();
    }
  }

  // The sleeping moth at the centre, wings rising and falling slowly.
  // It rests while the puzzle plays, and fades out as the breathing cue
  // takes over.
  const flap = Math.sin(timeS * 0.45) * 0.12;
  const mothR = R * 0.3;
  ctx.save();
  ctx.globalAlpha = (0.75 - s.dusk.level * 0.25) * (1 - breathFade * 0.9);
  ctx.fillStyle = css(glow, 0.9);
  ctx.translate(cx, cy);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.rotate(-0.5 - flap);
    ctx.beginPath();
    ctx.ellipse(mothR * 0.42, -mothR * 0.1, mothR * 0.42, mothR * 0.2, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, mothR * 0.07, mothR * 0.22, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Title and hint. They fade with the scene when the breathing cue
  // takes over, so the cue has the screen to itself.
  const cueFade = 1 - breathFade * 0.9;
  ctx.save();
  ctx.globalAlpha = textAlpha * cueFade;
  ctx.fillStyle = '#f5e9c8';
  ctx.textAlign = 'center';
  ctx.font = '34px Georgia, "Times New Roman", serif';
  ctx.fillText('Lullock', cx, 46);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.globalAlpha = textAlpha * 0.75 * cueFade;
  ctx.fillText('the bedtime puzzle that dims you to sleep', cx, 70);
  ctx.globalAlpha = textAlpha * 0.85 * cueFade;
  ctx.font = '15px Georgia, serif';
  const settled = s.ring.dials.filter((d) => d.settled).length;
  const hint =
    settled === 0
      ? 'turn the ring slowly — drag, or hold ← → · each moon finds its star'
      : settled < DIAL_COUNT
        ? 'gently now — the night is settling in'
        : 'all moons home';
  ctx.fillText(hint, cx, h - 56);
  // Eight small dots, filling as the dials settle.
  for (let i = 0; i < DIAL_COUNT; i++) {
    const dx = cx + (i - (DIAL_COUNT - 1) / 2) * 18;
    ctx.beginPath();
    ctx.arc(dx, h - 34, 4, 0, TAU);
    ctx.fillStyle = i < settled ? '#f5c86e' : css(glow, 0.3);
    ctx.fill();
  }
  ctx.globalAlpha = textAlpha * 0.6 * cueFade;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(s.sound.muted ? 'sound off · M' : 'sound on · M', w - 18, h - 18);
  ctx.textAlign = 'center';
  ctx.restore();

  // Vignette, deepening with dusk.
  const vig = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, Math.max(w, h) * 0.75);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, `rgba(0,0,0,${0.25 + s.dusk.level * 0.35})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // The breathing cue, fading in over the dimmed scene.
  if (s.breath.active) {
    const view = s.breathView;
    const base = R * 0.4;
    const radius = base * (0.5 + 0.5 * view.fullness);
    ctx.save();
    ctx.globalAlpha = view.fading;
    ctx.strokeStyle = css(glow, 0.85);
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#f5c86e';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = css(glow, 0.08);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f5e9c8';
    ctx.textAlign = 'center';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText(view.word, cx, cy + radius + 44);
    if (s.breath.done) {
      ctx.font = '15px Georgia, serif';
      ctx.globalAlpha = view.fading * 0.8;
      ctx.fillText('press R to begin again', cx, cy + radius + 72);
    } else {
      ctx.globalAlpha = view.fading * 0.7;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(cx + (i - 1) * 18, cy + radius + 70, 3.5, 0, TAU);
        ctx.fillStyle = i < s.breath.breath + (s.breath.phase === 'out' ? 1 : 0) ? '#f5c86e' : css(glow, 0.3);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
