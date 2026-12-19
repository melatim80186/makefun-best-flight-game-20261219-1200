// Procedural cockpit audio: engine, wind, stall horn, radio beeps. No assets.
let ctx = null, engineOsc = null, engineGain = null, muted = false;

export function ensureAudio() {
  if (ctx || muted) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = ctx.createOscillator();
    engineGain = ctx.createGain();
    engineOsc.type = "sawtooth";
    engineOsc.frequency.value = 55;
    engineGain.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = 420;
    engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
    engineOsc.start();
  } catch (e) { ctx = null; }
}

export function engineSound(throttle, speed) {
  if (!ctx || !engineOsc) return;
  engineOsc.frequency.value = 48 + throttle * 86 + speed * 0.12;
  engineGain.gain.value = muted ? 0 : 0.015 + throttle * 0.05;
}

export function beep(freq = 880, seconds = 0.12) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = freq; o.type = "sine";
  g.gain.setValueAtTime(0.06, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  o.connect(g).connect(ctx.destination);
  o.start(); o.stop(ctx.currentTime + seconds);
}

export function toggleMute() {
  muted = !muted;
  if (engineGain) engineGain.gain.value = 0;
  return muted;
}
export const isMuted = () => muted;
