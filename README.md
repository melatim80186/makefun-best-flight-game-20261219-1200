# EBBMARK POST: 12 sorties, 4 bush planes, 18 refits, 6-part damage — mudflat runways on an ebb clock, push or divert before the tide takes the strip, lit 7-gauge cockpit, graded landings

[![make.fun competition](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/melatim80186/makefun-best-flight-game-20261219-1200/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/melatim80186/makefun-best-flight-game-20261219-1200/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

A complete flight game for desktop Chrome, offline, keyboard and mouse.
You fly post, patients and evacuees around a mudflat delta where the
runways themselves drown: every mudflat sortie carries an ebb clock, the
tide visibly creeps over the destination strip, and each approach is a
push-or-divert decision against fuel, crosswind gusts and a flooding flat.

## The game

- **12 sorties** across six mission types: mail drops, ring surveys,
  medevac, storm evacuation, night beacon runs and a dead-stick glide,
  ending in a storm-night finale.
- **4 bush planes** with different stall speeds, tanks, cargo and hulls.
- **18 refits** in six categories of three (engine, tank, mud gear, wing,
  instruments, lights and weather), bought with sortie pay.
- **6-part damage** (engine, wing, tail, gear, instruments, hull) that
  changes how the aircraft flies and what repairs cost.
- **Lit 7-gauge cockpit**: airspeed, altitude, heading compass, vertical
  speed, fuel, engine and the ebb clock, plus a HUD with altitude, speed,
  heading, fuel, distance and tide state.
- **Graded landings A–D** judged on touchdown speed, sink rate, centreline
  and ebb window left; failures read distinctly — bogged in the mud,
  ditched in the channel, overshot, crashed — and every outcome, win,
  divert or loss, stays on the flight recorder.
- Preflight decisions matter: fuel versus cargo weight changes the takeoff
  roll and stall speed; diverting to the high grass strip saves the
  aircraft but cuts the pay.

## Controls

W/S or ↑/↓ pitch · A/D or ←/→ bank · Shift/Ctrl throttle · X drop mail ·
V divert to Reedham · R refly · P pause · M mute. Mouse selects sorties,
aircraft and refits on the sortie board. Campaign progress saves locally.

## Run it

Open `game/index.html` in desktop Chrome, or serve the folder statically.
No network requests, no external assets; sound is procedural.

## Structure

`game/src/sorties-and-aircraft.js` (content tables) ·
`flight-model-and-tide.js` (physics, ebb clock, landing judgement) ·
`delta-world-renderer.js` (layered terrain, strip, aircraft) ·
`cockpit-panel-and-hud.js` (gauges and HUD) ·
`hangar-and-debrief.js` (sortie board, recorder) ·
`procedural-audio.js` · `main.js` (loop and input).
`main.ts` copies `game/` and `screenshots/` to the output and writes the
dossier through `vendor/makefun-game.ts`.

MIT licensed. Original idea, art and names.
