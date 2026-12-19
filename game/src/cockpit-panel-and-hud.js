// Lit 7-gauge cockpit panel plus the top HUD strip. Gauges are real dials
// with needles, arcs and numerals so the panel reads as flown, not drawn.

import { ebbFraction } from "./flight-model-and-tide.js";

export function drawHud(ctx, W, f) {
  ctx.fillStyle = "#0b1620d9"; roundRect(ctx, 14, 12, W - 28, 62, 12); ctx.fill();
  ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 2; roundRect(ctx, 14, 12, W - 28, 62, 12); ctx.stroke();
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 21px system-ui";
  ctx.fillText("EBBMARK POST", 30, 40);
  ctx.fillStyle = "#e8f4f2"; ctx.font = "16px system-ui";
  ctx.fillText("Sortie " + f.sortie.n + "/12 · " + f.sortie.title, 30, 64);
  const cells = [
    ["ALT", Math.round(f.alt) + " ft"], ["SPEED", Math.round(f.speed) + " kt"],
    ["HDG", String(Math.round(f.heading)).padStart(3, "0") + "°"],
    ["FUEL", Math.round(f.fuel) + " L"], ["DIST", Math.max(0, f.dist).toFixed(1) + " nm"],
  ];
  cells.forEach((c, i) => {
    const x = 520 + i * 142;
    ctx.fillStyle = "#8fb8c4"; ctx.font = "bold 12px system-ui"; ctx.fillText(c[0], x, 34);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 25px system-ui"; ctx.fillText(c[1], x, 64);
  });
  // Ebb clock pill.
  const frac = ebbFraction(f);
  ctx.fillStyle = f.sortie.ebb === 0 ? "#27405e" : frac > 0.35 ? "#1d5a3a" : frac > 0.12 ? "#8a5a1e" : "#8a2f2f";
  roundRect(ctx, W - 262, 84, 248, 40, 10); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 18px system-ui";
  const ebbText = f.sortie.ebb === 0 ? "NO TIDE — strip stays dry"
    : f.ebbLeft > 0 ? "EBB CLOCK " + mmss(f.ebbLeft) + " to flood"
    : "STRIP FLOODED — DIVERT (V)";
  ctx.fillText(ebbText, W - 250, 110);
  // Objective banner.
  ctx.fillStyle = "#0b1620c4"; roundRect(ctx, 14, 84, 560, 40, 10); ctx.fill();
  ctx.fillStyle = "#ffe9a3"; ctx.font = "bold 16px system-ui";
  ctx.fillText(objectiveLine(f), 28, 110);
  // Warnings stack.
  f.warnings.slice(0, 3).forEach((w, i) => {
    ctx.fillStyle = "#8a2f2fe6"; roundRect(ctx, W / 2 - 240, 132 + i * 36, 480, 32, 8); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 17px system-ui";
    ctx.textAlign = "center"; ctx.fillText(w, W / 2, 154 + i * 36); ctx.textAlign = "left";
  });
}

function objectiveLine(f) {
  const s = f.sortie;
  if (s.type === "rings") return "OBJECTIVE: rings " + Math.min(f.rings, f.ringTotal) + "/" + f.ringTotal + " then land at " + s.to.toUpperCase();
  if (s.type === "mail") return "OBJECTIVE: " + (f.dropped ? "mail dropped — land before the tide" : "drop mail (X) over the village, then land");
  if (s.type === "medevac") return "OBJECTIVE: patient aboard — gentle landing, grade B or better pays full";
  if (s.type === "evac") return "OBJECTIVE: villagers aboard — outrun the front, divert if the flat drowns";
  if (s.type === "deadstick") return "OBJECTIVE: engine will quit — pick a strip and glide";
  if (s.type === "night") return "OBJECTIVE: follow the lighthouse sweep and PAPI lamps";
  return "OBJECTIVE: deliver and land before the ebb clock dies";
}

export function drawCockpit(ctx, W, H, f, t) {
  const y0 = H - 132;
  const panel = ctx.createLinearGradient(0, y0, 0, H);
  panel.addColorStop(0, "#2c3540"); panel.addColorStop(1, "#121a22");
  ctx.fillStyle = panel; ctx.fillRect(0, y0, W, 132);
  ctx.fillStyle = "#e8b23a"; ctx.fillRect(0, y0, W, 3);
  // Rivets.
  ctx.fillStyle = "#5a6a78";
  for (let x = 18; x < W; x += 46) { ctx.beginPath(); ctx.arc(x, y0 + 12, 3, 0, 7); ctx.fill(); }

  const flicker = f.damage.instruments > 45 && Math.sin(t * 23) > 0.4;
  const gauges = [
    { label: "AIRSPEED kt", value: f.speed, min: 0, max: 160, danger: 138 },
    { label: "ALTITUDE ft", value: f.alt, min: 0, max: 2600 },
    { label: "HEADING", value: f.heading, min: 0, max: 360, compass: true },
    { label: "VERT SPEED", value: f.vspeed, min: -1200, max: 1200 },
    { label: "FUEL L", value: f.fuel, min: 0, max: f.plane.tank, dangerLow: 14 },
    { label: "ENGINE %", value: f.throttle * 100 * (1 - f.damage.engine / 160), min: 0, max: 110, danger: 102 },
    { label: "EBB CLOCK", value: Math.max(0, f.ebbLeft), min: 0, max: Math.max(60, f.sortie.ebb), ebb: true },
  ];
  gauges.forEach((g, i) => {
    const cx = 104 + i * 178, cy = y0 + 56;
    drawGauge(ctx, cx, cy, 45, g, flicker && i % 2 === 0);
  });
  // Damage strip under gauges is in the debrief; here: throttle quadrant.
  ctx.fillStyle = "#0b1620"; roundRect(ctx, W - 66, y0 + 18, 34, 96, 8); ctx.fill();
  ctx.fillStyle = "#e8b23a";
  const ty = y0 + 104 - f.throttle * 78;
  roundRect(ctx, W - 62, ty, 26, 12, 5); ctx.fill();
  ctx.fillStyle = "#8fb8c4"; ctx.font = "bold 11px system-ui"; ctx.fillText("THR", W - 60, y0 + 128);
}

function drawGauge(ctx, cx, cy, r, g, dark) {
  ctx.fillStyle = "#0d141c"; ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, 7); ctx.fill();
  ctx.strokeStyle = "#8a97a5"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = dark ? "#1a222c" : "#f2ead2"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  const frac = Math.max(0, Math.min(1, (g.value - g.min) / (g.max - g.min)));
  // Coloured arcs.
  ctx.lineWidth = 7;
  ctx.strokeStyle = "#3f8f5a"; arc(ctx, cx, cy, r - 8, 0.08, 0.78);
  if (g.danger) { ctx.strokeStyle = "#c83a2e"; arc(ctx, cx, cy, r - 8, (g.danger - g.min) / (g.max - g.min), 1); }
  if (g.dangerLow) { ctx.strokeStyle = "#c83a2e"; arc(ctx, cx, cy, r - 8, 0, g.dangerLow / g.max); }
  if (g.ebb) { ctx.strokeStyle = frac > 0.35 ? "#2e7d8c" : "#c83a2e"; arc(ctx, cx, cy, r - 8, 0, Math.max(0.02, frac)); }
  // Ticks + numerals.
  ctx.fillStyle = "#22303c"; ctx.font = "bold 11px system-ui"; ctx.textAlign = "center";
  for (let i = 0; i <= 4; i++) {
    const a = angle(i / 4);
    const x = cx + Math.cos(a) * (r - 20), y = cy + Math.sin(a) * (r - 20) + 4;
    ctx.fillText(String(Math.round(g.min + (g.max - g.min) * i / 4)), x, y);
  }
  if (g.compass) {
    ctx.font = "bold 14px system-ui";
    ctx.fillText("N", cx, cy - r + 22); ctx.fillText("E", cx + r - 16, cy + 5);
    ctx.fillText("S", cx, cy + r - 12); ctx.fillText("W", cx - r + 16, cy + 5);
  }
  // Needle.
  const a = angle(frac);
  ctx.strokeStyle = "#b03a2e"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - Math.cos(a) * 10, cy - Math.sin(a) * 10);
  ctx.lineTo(cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14)); ctx.stroke();
  ctx.fillStyle = "#22303c"; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill();
  // Digital readout + label.
  ctx.fillStyle = "#0b1620"; roundRect(ctx, cx - 34, cy + r - 26, 68, 20, 5); ctx.fill();
  ctx.fillStyle = "#7affc4"; ctx.font = "bold 14px monospace";
  ctx.fillText(g.ebb ? mmss(g.value) : String(Math.round(g.value)), cx, cy + r - 11);
  ctx.fillStyle = "#cfe4f2"; ctx.font = "bold 12px system-ui";
  ctx.fillText(g.label, cx, cy + r + 22);
  ctx.textAlign = "left";
}

const angle = (frac) => Math.PI * 0.75 + frac * Math.PI * 1.5;
function arc(ctx, cx, cy, r, from, to) {
  ctx.beginPath(); ctx.arc(cx, cy, r, angle(from), angle(to)); ctx.stroke();
}
export const mmss = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
