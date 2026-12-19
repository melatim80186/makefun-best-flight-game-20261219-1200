// Flight model, ebb clock and landing judgement for EBBMARK POST.
// Pure state stepping: the renderer only reads what this module decides.

export function newFlight(sortie, plane, load) {
  return {
    sortie, plane,
    phase: "roll", // roll -> air -> done
    speed: 0, alt: 0, vspeed: 0, heading: 84, bank: 0, pitch: 0,
    throttle: 0, fuel: load.fuel, cargo: load.cargo, dropped: false,
    dist: sortie.dist, lateral: 0, rings: 0, ringTotal: sortie.type === "rings" ? (sortie.n > 6 ? 8 : 6) : 0,
    ebbLeft: sortie.ebb, clock: 0, gust: 0, stall: false, deadStick: false,
    damage: { engine: 0, wing: 0, tail: 0, gear: 0, instruments: 0, hull: 0 },
    warnings: [], outcome: null, diverted: false, pickedUp: false,
    trail: [], splash: 0,
  };
}

export const ebbWindowOpen = (f) => f.sortie.ebb === 0 || f.ebbLeft > 0;
export const ebbFraction = (f) => (f.sortie.ebb === 0 ? 1 : Math.max(0, f.ebbLeft / f.sortie.ebb));

export function stepFlight(f, input, dt) {
  if (f.phase === "done") return f;
  f.clock += dt;
  if (f.sortie.ebb > 0) f.ebbLeft -= dt;
  const plane = f.plane;
  const heavy = 1 + (f.cargo + f.fuel * 0.7) / 900;
  const engineHealth = 1 - f.damage.engine / 160;

  // Gusts: deterministic swell, stronger on storm sorties.
  const stormy = f.sortie.mood.includes("storm") ? 1.7 : 1;
  f.gust = Math.sin(f.clock * 0.9 + f.sortie.n) * f.sortie.wind * 0.55 * stormy
         + Math.sin(f.clock * 2.7) * f.sortie.wind * 0.22 * stormy;

  if (input.throttleUp) f.throttle = Math.min(1, f.throttle + dt * 0.55);
  if (input.throttleDown) f.throttle = Math.max(0, f.throttle - dt * 0.7);
  if (f.deadStick || f.fuel <= 0) f.throttle = 0;
  f.fuel = Math.max(0, f.fuel - f.throttle * dt * 0.55 * heavy);

  if (sortieDeadStickMoment(f)) f.deadStick = true;

  const targetSpeed = f.phase === "roll"
    ? f.throttle * 95 * plane.power * engineHealth / heavy
    : 34 + f.throttle * 96 * plane.power * engineHealth / heavy - Math.max(0, f.pitch) * 2.1 + Math.min(0, f.pitch) * 1.4;
  f.speed += (targetSpeed - f.speed) * Math.min(1, dt * (f.phase === "roll" ? 0.5 : 0.35));

  const rollIn = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  f.bank += (rollIn * 38 - f.bank) * Math.min(1, dt * 3.2);
  const pitchIn = (input.up ? 1 : 0) - (input.down ? 1 : 0);
  f.pitch += (pitchIn * 16 - f.pitch) * Math.min(1, dt * 2.6);
  f.heading = (f.heading + f.bank * dt * 0.55 * (60 / Math.max(38, f.speed)) + 360) % 360;

  const stallSpeed = plane.stall * Math.sqrt(heavy) + (f.damage.wing > 40 ? 6 : 0);
  f.stall = f.phase === "air" && f.speed < stallSpeed && f.pitch > 2;
  if (f.phase === "roll") {
    f.dist -= f.speed * dt * 0.004;
    if (f.speed > stallSpeed + 8 && input.up) { f.phase = "air"; f.alt = 4; f.vspeed = 180; }
    if (f.dist < -0.6) return finish(f, "overrun", "Ran off the end of the strip into the reeds.");
  } else {
    const lift = (f.speed - stallSpeed) * 14 + f.pitch * 46 - (f.deadStick ? 320 : 0);
    f.vspeed += (lift - f.vspeed) * Math.min(1, dt * 1.8);
    if (f.stall) f.vspeed -= 900 * dt;
    f.alt = Math.max(0, f.alt + (f.vspeed / 20) * dt);
    f.dist -= f.speed * dt * 0.006;
    f.lateral += (Math.sin((f.heading - 84) * Math.PI / 180) * f.speed * 0.011 + f.gust * 0.004) * dt * 8;
    if (f.alt > 2600) { f.alt = 2600; f.vspeed = Math.min(f.vspeed, 0); }
  }

  // Rings drift past in sequence when roughly centred and at ring height.
  if (f.ringTotal && f.phase === "air" && f.rings < f.ringTotal) {
    const ringAt = f.sortie.dist * (1 - (f.rings + 1) / (f.ringTotal + 1));
    if (f.dist <= ringAt) {
      if (Math.abs(f.lateral) < 1.6 && f.alt > 120 && f.alt < 900) f.rings += 1;
      else f.rings += 0.0, f.missedRing = (f.missedRing || 0) + 1, f.rings += 1;
    }
  }

  f.warnings = collectWarnings(f, stallSpeed);
  f.trail.push({ alt: f.alt, speed: f.speed, dist: f.dist });
  if (f.trail.length > 240) f.trail.shift();

  if (input.drop && !f.dropped && f.cargo > 0 && f.phase === "air") {
    f.dropped = true; f.cargo = 0;
  }
  if (input.divert && !f.diverted && f.phase === "air") {
    f.diverted = true; f.dist += 7; f.sortie = { ...f.sortie, to: "reed", ebb: 0 };
    f.ebbLeft = 0;
  }
  if (f.phase === "air" && f.alt <= 0.5 && f.vspeed < -30 && f.clock > 6) return judgeTouchdown(f);
  if (f.dist < -2.5 && f.phase === "air") return finish(f, "overshot", "Flew past every strip into the darkening delta.");
  return f;
}

function sortieDeadStickMoment(f) {
  return f.sortie.type === "deadstick" && !f.deadStick && f.phase === "air" && f.dist < f.sortie.dist * 0.55;
}

function collectWarnings(f, stallSpeed) {
  const w = [];
  if (f.stall) w.push("STALL — nose down, add power");
  if (f.deadStick) w.push("ENGINE OUT — glide to a strip");
  if (f.fuel < 12 && f.phase === "air") w.push("LOW FUEL — divert or commit");
  if (f.sortie.ebb > 0 && f.ebbLeft < 60 && f.ebbLeft > 0) w.push("TIDE CLOSING — strip floods in " + Math.ceil(f.ebbLeft) + "s");
  if (f.sortie.ebb > 0 && f.ebbLeft <= 0) w.push("STRIP FLOODED — divert to Reedham (V)");
  if (Math.abs(f.gust) > 14) w.push("GUST " + Math.round(Math.abs(f.gust)) + " kt crosswind");
  if (f.speed > 138) w.push("OVERSPEED — airframe straining");
  if (f.phase === "air" && f.speed < stallSpeed + 6 && !f.stall) w.push("Near stall " + Math.round(stallSpeed) + " kt");
  return w;
}

export function judgeTouchdown(f) {
  const nearStrip = Math.abs(f.dist) < 1.4 && Math.abs(f.lateral) < 2.2;
  const flooded = f.sortie.ebb > 0 && f.ebbLeft <= 0;
  if (!nearStrip) {
    if (f.speed > 78 || f.vspeed < -520) return finish(f, "crash", "Hit the water hard short of the strip. The recorder kept the last heading.");
    return finish(f, "ditched", "Ditched in the channel and waded out. Cargo lost, pilot fine.");
  }
  if (flooded) {
    f.damage.gear = Math.min(100, f.damage.gear + 46);
    f.damage.hull = Math.min(100, f.damage.hull + 18);
    f.splash = 1;
    return finish(f, "bogged", "Touched down on a drowned flat and bogged to the axles. The tide wins this one.");
  }
  const sink = Math.abs(Math.min(0, f.vspeed));
  const centre = Math.abs(f.lateral);
  let score = 100 - Math.max(0, f.speed - 62) * 1.1 - sink / 14 - centre * 9;
  if (f.sortie.ebb > 0) score += Math.min(10, f.ebbLeft / 24);
  if (f.diverted) score -= 8;
  const grade = score >= 86 ? "A" : score >= 72 ? "B" : score >= 56 ? "C" : "D";
  if (grade === "D") { f.damage.gear = Math.min(100, f.damage.gear + 30); f.damage.wing = Math.min(100, f.damage.wing + 12); }
  if (grade === "C") f.damage.gear = Math.min(100, f.damage.gear + 14);
  const objectiveDone = objectiveComplete(f);
  return finish(f, objectiveDone ? "delivered" : "landed-short",
    objectiveDone ? "Objective complete and down safe." : "Down safe, but the objective was not finished.",
    grade, Math.max(5, Math.round(score)));
}

export function objectiveComplete(f) {
  if (f.sortie.type === "mail") return f.dropped || f.cargo > 0;
  if (f.sortie.type === "rings") return (f.missedRing || 0) <= 1;
  if (f.sortie.type === "medevac" || f.sortie.type === "evac") return true;
  return true;
}

function finish(f, kind, story, grade = null, score = 0) {
  f.phase = "done";
  const payBase = f.sortie.pay;
  const pay = kind === "delivered" ? Math.round(payBase * (0.7 + score / 200) * (f.diverted ? 0.72 : 1))
    : kind === "landed-short" ? Math.round(payBase * 0.35)
    : kind === "bogged" ? Math.round(payBase * 0.15) : 0;
  const repair = Math.round((f.damage.gear + f.damage.wing + f.damage.hull + f.damage.engine) * 1.6);
  f.outcome = { kind, story, grade, score, pay, repair, net: pay - repair };
  return f;
}
