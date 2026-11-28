# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![make.fun rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/smrfkeenam-hue/makefun-u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![make.fun reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/smrfkeenam-hue/makefun-u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original bedtime puzzle for one slow wind-down. One session is
a single rotating ring of eight moon dials: turn the ring gently — drag it,
or hold the arrow keys — and each moon finds its star. Every moon that
settles dims the sky one step and quiets the sound a little. When all eight
are home, the ring fades and a short breathing cue closes the session:
breathe in for four slow seconds, out for six, three times, then good
night. No score, no timer, no fail state, no fast action.

Competition: [Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

## How to play

Serve `game/` with any static server and open `index.html` in desktop
Chrome — no install, no network:

```sh
node serve.ts
# open http://localhost:8080
```

- Drag the ring, or hold `←` / `→`, to turn it. Turn slowly: a moon that
  sweeps past its star too fast slips by, and you simply turn back.
- `M` mutes the soft pad and chimes. `R` begins again after the breathing
  cue.

## How it is built

Plain static files under `game/`, no libraries, no network requests. The
sound is made with the Web Audio API — a low pad, one quiet note per
settled moon, a tone that swells with the breath — so the game ships no
audio files at all.

- `game/src/main.js` — boot, game loop, input, session state
- `game/src/ring.js` — the rotating ring: dials, catching, settling
- `game/src/dusk.js` — the dimming model and the star field
- `game/src/sound.js` — pad, settle notes, breath tone (Web Audio)
- `game/src/breath.js` — the closing breathing cue
- `game/src/render.js` — all canvas drawing
- `game/src/random.js` — seeded random for reproducible screenshots
- `game/src/shots.js` — `?shot=` states for the screenshots

`main.ts` hands the game in: it copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json` with the vendored make.fun
library.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
