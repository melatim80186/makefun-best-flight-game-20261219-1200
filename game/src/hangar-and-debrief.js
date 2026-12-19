// Sortie board / hangar and the landing debrief with flight recorder.
// The hangar proves the title numbers; the debrief shows win and loss alike.

import { AIRCRAFT, REFITS, SORTIES, FIELDS, DAMAGE_PARTS, RANKS, fieldById } from "./sorties-and-aircraft.js";
import { roundRect, mmss } from "./cockpit-panel-and-hud.js";

export function drawHangar(ctx, W, H, state, t) {
  backdrop(ctx, W, H);
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 40px system-ui";
  ctx.fillText("EBBMARK POST — SORTIE BOARD", 36, 56);
  ctx.fillStyle = "#e8f4f2"; ctx.font = "17px system-ui";
  ctx.fillText("12 sorties · 4 bush planes · 18 refits · 6-part damage · mudflat runways on an ebb clock", 36, 84);
  ctx.fillStyle = "#7affc4"; ctx.font = "bold 18px system-ui";
  ctx.fillText("Purse $" + state.purse + "   Rank: " + RANKS[Math.min(4, Math.floor(state.done / 3))] +
    "   Sorties done " + state.done + "/12", 36, 112);

  // Sortie list (left).
  panel(ctx, 36, 130, 560, 470, "SORTIES — click or ↑↓, Enter to fly");
  SORTIES.forEach((s, i) => {
    const y = 182 + i * 34;
    const done = state.log.some((l) => l.n === s.n && l.kind === "delivered");
    if (i === state.selSortie) { ctx.fillStyle = "#e8b23a33"; roundRect(ctx, 48, y - 22, 536, 32, 7); ctx.fill(); }
    ctx.fillStyle = done ? "#7affc4" : "#e8f4f2"; ctx.font = "bold 16px system-ui";
    ctx.fillText((done ? "✓ " : "  ") + s.n + ". " + s.title, 58, y);
    ctx.fillStyle = "#8fb8c4"; ctx.font = "13px system-ui";
    ctx.fillText(fieldById(s.from).name.split(" ")[0] + " → " + fieldById(s.to).name.split(" ")[0] +
      " · " + s.wind + "kt" + (s.ebb ? " · ebb " + mmss(s.ebb) : "") + " · $" + s.pay, 348, y);
  });

  // Aircraft (right top).
  panel(ctx, 624, 130, 620, 218, "AIRCRAFT — ←→ to choose");
  AIRCRAFT.forEach((p, i) => {
    const x = 640 + i * 150, y = 196;
    if (i === state.selPlane) { ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 3; roundRect(ctx, x - 6, y - 34, 142, 150, 10); ctx.stroke(); }
    miniPlane(ctx, x + 64, y + 16, p);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 12.5px system-ui"; ctx.textAlign = "center";
    const words = p.name.split(" ");
    ctx.fillText(words[0], x + 64, y + 54);
    ctx.fillText(words.slice(1).join(" "), x + 64, y + 70);
    ctx.fillStyle = "#8fb8c4"; ctx.font = "12.5px system-ui";
    ctx.fillText("stall " + p.stall + "kt · tank " + p.tank + "L", x + 64, y + 88);
    ctx.fillText("cargo " + p.cargo + "kg · hull " + p.hull, x + 64, y + 104);
    ctx.fillStyle = state.purse >= p.price || i === 0 ? "#7affc4" : "#e08a7a";
    ctx.fillText(p.price === 0 ? "OWNED" : "$" + p.price, x + 64, y + 120);
    ctx.textAlign = "left";
  });

  // Refits (right bottom): all 18, six categories of three.
  panel(ctx, 624, 362, 620, 238, "REFITS — 18 fitted effects, click to buy");
  REFITS.forEach((r, i) => {
    const col = Math.floor(i / 6), row = i % 6;
    const x = 640 + col * 204, y = 406 + row * 32;
    const owned = state.refits.includes(i);
    ctx.fillStyle = owned ? "#7affc4" : "#e8f4f2"; ctx.font = "bold 13px system-ui";
    ctx.fillText((owned ? "✓ " : "· ") + r.name, x, y);
    ctx.fillStyle = "#8fb8c4"; ctx.font = "11.5px system-ui";
    ctx.fillText(wrap(r.fx, 27) + " · $" + r.cost, x + 14, y + 15);
  });

  const s = SORTIES[state.selSortie];
  ctx.fillStyle = "#0b1620d9"; roundRect(ctx, 36, 612, W - 72, 84, 12); ctx.fill();
  ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 2; roundRect(ctx, 36, 612, W - 72, 84, 12); ctx.stroke();
  ctx.fillStyle = "#ffe9a3"; ctx.font = "bold 18px system-ui";
  ctx.fillText("BRIEF: " + s.brief, 54, 642);
  ctx.fillStyle = "#e8f4f2"; ctx.font = "15.5px system-ui";
  ctx.fillText("Load: fuel " + state.loadFuel + " L (F/G) · cargo " + state.loadCargo + " kg (C) — heavier = longer roll, faster stall.  " +
    "Fly: W/S pitch · A/D bank · Shift/Ctrl throttle · X drop · V divert · Space brake · P pause · M mute", 54, 670);
}

export function drawDebrief(ctx, W, H, state, f) {
  backdrop(ctx, W, H);
  const o = f.outcome;
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 38px system-ui";
  ctx.fillText("DEBRIEF — SORTIE " + f.sortie.n + ": " + f.sortie.title.toUpperCase(), 36, 58);
  // Big grade stamp.
  const stamp = o.grade || (o.kind === "bogged" ? "BOGGED" : o.kind.toUpperCase());
  ctx.save(); ctx.translate(W - 240, 150); ctx.rotate(-0.12);
  ctx.strokeStyle = o.grade && "AB".includes(o.grade) ? "#7affc4" : "#e08a7a"; ctx.lineWidth = 6;
  roundRect(ctx, -130, -62, 260, 124, 16); ctx.stroke();
  ctx.fillStyle = ctx.strokeStyle; ctx.font = "bold 54px system-ui"; ctx.textAlign = "center";
  ctx.fillText(o.grade ? "GRADE " + o.grade : stamp, 0, 24); ctx.restore(); ctx.textAlign = "left";

  panel(ctx, 36, 92, 700, 300, "LANDING JUDGEMENT");
  const rows = [
    ["Outcome", o.kind + (f.diverted ? " (diverted to Reedham)" : "")],
    ["Story", o.story],
    ["Touchdown speed", Math.round(f.speed) + " kt · sink " + Math.round(Math.abs(Math.min(0, f.vspeed))) + " ft/min · centre offset " + Math.abs(f.lateral).toFixed(1)],
    ["Ebb window left", f.sortie.ebb ? mmss(Math.max(0, f.ebbLeft)) : "no tide on this strip"],
    ["Fuel remaining", Math.round(f.fuel) + " L of " + f.plane.tank + " L"],
    ["Pay", "$" + o.pay + "   Repairs -$" + o.repair + "   Net " + (o.net >= 0 ? "+$" : "-$") + Math.abs(o.net)],
    ["Purse / rank", "$" + state.purse + " · " + RANKS[Math.min(4, Math.floor(state.done / 3))]],
  ];
  rows.forEach((r, i) => {
    const y = 140 + i * 36;
    ctx.fillStyle = "#8fb8c4"; ctx.font = "bold 15px system-ui"; ctx.fillText(r[0], 56, y);
    ctx.fillStyle = "#ffffff"; ctx.font = "16.5px system-ui"; ctx.fillText(wrap(r[1], 62), 240, y);
  });

  // 6-part damage diagram.
  panel(ctx, 36, 410, 700, 190, "6-PART DAMAGE — turnaround repair before next sortie");
  DAMAGE_PARTS.forEach((part, i) => {
    const x = 56 + (i % 3) * 228, y = 462 + Math.floor(i / 3) * 66;
    const v = f.damage[part];
    ctx.fillStyle = "#e8f4f2"; ctx.font = "bold 15px system-ui";
    ctx.fillText(part.toUpperCase() + " " + Math.round(v) + "%", x, y);
    ctx.fillStyle = "#22303c"; roundRect(ctx, x, y + 8, 200, 16, 7); ctx.fill();
    ctx.fillStyle = v < 25 ? "#3f8f5a" : v < 55 ? "#e8b23a" : "#c83a2e";
    if (v > 0) { roundRect(ctx, x, y + 8, Math.max(12, v * 2), 16, 7); ctx.fill(); }
  });

  // Flight recorder: wins, diverts and failures all stay on the tape.
  panel(ctx, 764, 240, 480, 360, "FLIGHT RECORDER — season log");
  const log = state.log.slice(-9);
  if (!log.length) { ctx.fillStyle = "#8fb8c4"; ctx.font = "15px system-ui"; ctx.fillText("No sorties recorded yet.", 784, 286); }
  log.forEach((l, i) => {
    const y = 282 + i * 35;
    ctx.fillStyle = l.kind === "delivered" ? "#7affc4" : l.kind === "bogged" ? "#e8b23a" : "#e08a7a";
    ctx.font = "bold 15.5px system-ui";
    ctx.fillText("#" + l.n + " " + l.kind.toUpperCase() + (l.grade ? " · grade " + l.grade : "") +
      (l.diverted ? " · DIVERTED" : "") + " · " + (l.net >= 0 ? "+$" : "-$") + Math.abs(l.net), 784, y);
    ctx.fillStyle = "#8fb8c4"; ctx.font = "13px system-ui";
    ctx.fillText(l.title, 784, y + 16);
  });
  ctx.fillStyle = "#ffe9a3"; ctx.font = "bold 18px system-ui";
  ctx.fillText("Enter: back to sortie board · R: refly this sortie", 36, 648);
  const next = SORTIES[Math.min(11, f.sortie.n)];
  ctx.fillStyle = "#e8f4f2"; ctx.font = "16px system-ui";
  ctx.fillText("Next: sortie " + next.n + " — " + next.title + " ($" + next.pay + ")", 36, 678);
}

function backdrop(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#12233f"); g.addColorStop(0.55, "#27405e"); g.addColorStop(1, "#0d2c38");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#ffd98a2e";
  for (let i = 0; i < 30; i++) ctx.fillRect(820 + Math.sin(i * 2.3) * 90, 90 + i * 19, 60 + i * 4, 2.4);
  ctx.fillStyle = "#4d6b3a";
  ctx.beginPath(); ctx.moveTo(0, H); ctx.quadraticCurveTo(300, H - 130, 640, H - 60);
  ctx.quadraticCurveTo(980, H - 120, W, H - 40); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = "#0b1620d9"; roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "#3d5a6b"; ctx.lineWidth = 2; roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 15px system-ui"; ctx.fillText(title, x + 18, y + 26);
}

function miniPlane(ctx, cx, cy, p) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = p.trim;
  ctx.beginPath(); ctx.moveTo(-52, 4); ctx.lineTo(52, 4); ctx.lineTo(46, 12); ctx.lineTo(-46, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = p.paint;
  ctx.beginPath(); ctx.ellipse(0, 2, 15, 26, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#16283a"; ctx.beginPath(); ctx.ellipse(0, -8, 10, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = p.trim; ctx.fillRect(-24, 22, 48, 7);
  for (const s of [-1, 1]) { ctx.fillStyle = p.paint; ctx.beginPath(); ctx.ellipse(s * 20, 34, 17, 5, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

const wrap = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
export { FIELDS };
