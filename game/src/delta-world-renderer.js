// Layered delta renderer: sky moods, parallax islands, channels, mudflat
// runway with a creeping tide line, lighthouse, storm front, and the aircraft
// drawn as a built subject (fuselage, wing, tail, floats, prop blur, shadow).

const MOODS = {
  gold: { sky: ["#2b4a6b", "#c97b3d", "#f2c063"], sun: "#ffd98a", sea: "#1d5a66", land: "#4d6b3a", mud: "#8a6a44", dark: 0 },
  dusk: { sky: ["#1d2c4e", "#8a4a52", "#e08a4e"], sun: "#ffb37a", sea: "#17424e", land: "#3c5630", mud: "#75582f", dark: 0.25 },
  night: { sky: ["#060d1e", "#12233f", "#27405e"], sun: "#e8ecf2", sea: "#0c2a38", land: "#1e3324", mud: "#4a3a24", dark: 0.72 },
  storm: { sky: ["#1c2733", "#3d4c58", "#7a7f72"], sun: "#cfd4c8", sea: "#1a3d47", land: "#35492c", mud: "#6b5230", dark: 0.4 },
  stormnight: { sky: ["#050a16", "#14202f", "#2c3a44"], sun: "#dfe6ea", sea: "#0a2430", land: "#182b1e", mud: "#40321f", dark: 0.8 },
};

export function drawWorld(ctx, W, H, f, t) {
  const mood = MOODS[f.sortie.mood] || MOODS.gold;
  const horizon = H * 0.46 - f.pitch * 2.2;
  const grad = ctx.createLinearGradient(0, 0, 0, horizon + 90);
  grad.addColorStop(0, mood.sky[0]); grad.addColorStop(0.62, mood.sky[1]); grad.addColorStop(1, mood.sky[2]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, horizon + 90);

  // Sun or moon disc with halo.
  const sunX = W * 0.78, sunY = horizon - 120;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  halo.addColorStop(0, mood.sun); halo.addColorStop(0.25, mood.sun + "55"); halo.addColorStop(1, "transparent");
  ctx.fillStyle = halo; ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = mood.sun; ctx.beginPath(); ctx.arc(sunX, sunY, mood.dark > 0.6 ? 24 : 34, 0, 7); ctx.fill();
  if (mood.dark > 0.5) drawStars(ctx, W, horizon, t);

  drawStormFront(ctx, W, horizon, f, t);
  drawFarIslands(ctx, W, horizon, mood, f);
  drawSeaAndChannels(ctx, W, H, horizon, mood, f, t);
  drawDestinationStrip(ctx, W, H, horizon, mood, f, t);
  drawRingsAndVillage(ctx, W, H, horizon, mood, f, t);
  if (f.sortie.mood.includes("storm")) drawRain(ctx, W, H, t, f.gust);
  drawAircraft(ctx, W, H, f, t, mood);
}

function drawStars(ctx, W, horizon, t) {
  ctx.fillStyle = "#ffffffcc";
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % W, y = (i * 97) % Math.max(60, horizon - 60);
    ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawStormFront(ctx, W, horizon, f, t) {
  if (!f.sortie.mood.includes("storm")) {
    // Fair-weather cloud banks.
    ctx.fillStyle = "#ffffff2e";
    for (let i = 0; i < 6; i++) cloud(ctx, ((i * 260 + t * 4) % (W + 300)) - 150, 60 + (i % 3) * 44, 90 + i * 14);
    return;
  }
  ctx.fillStyle = "#10161ecc";
  for (let i = 0; i < 9; i++) cloud(ctx, i * 165 - 60 + Math.sin(t * 0.3 + i) * 12, 34 + (i % 3) * 40, 130);
  ctx.fillStyle = "#2a3644d9";
  for (let i = 0; i < 7; i++) cloud(ctx, i * 210 - 40, 96 + (i % 2) * 34, 105);
  if (Math.sin(t * 0.9) > 0.965) { ctx.fillStyle = "#e8f2ff38"; ctx.fillRect(0, 0, W, horizon); }
}

function cloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.32, 0, 0, 7);
  ctx.ellipse(x - r * 0.45, y + 8, r * 0.6, r * 0.26, 0, 0, 7);
  ctx.ellipse(x + r * 0.5, y + 6, r * 0.65, r * 0.28, 0, 0, 7);
  ctx.fill();
}

function drawFarIslands(ctx, W, horizon, mood, f) {
  const drift = (f.heading - 84) * -3;
  ctx.fillStyle = mood.land;
  island(ctx, 60 + drift, horizon, 340, 52);
  island(ctx, W - 420 + drift * 1.4, horizon, 460, 68);
  ctx.fillStyle = "#00000030";
  island(ctx, 200 + drift, horizon, 240, 30);
  // Mangrove fringe silhouettes.
  ctx.fillStyle = "#14251acc";
  for (let i = 0; i < 26; i++) {
    const x = (i * 57 + drift * 2 + W) % W;
    ctx.beginPath(); ctx.ellipse(x, horizon + 4, 26, 13, 0, 0, 7); ctx.fill();
  }
  // Lighthouse on Lamp Rock, sweeping beam at dusk/night.
  const lx = W * 0.16 + drift, ly = horizon - 6;
  ctx.fillStyle = "#e8e2d2"; ctx.fillRect(lx - 7, ly - 86, 14, 86);
  ctx.fillStyle = "#b03a2e"; ctx.fillRect(lx - 7, ly - 70, 14, 13); ctx.fillRect(lx - 7, ly - 38, 14, 13);
  ctx.fillStyle = "#ffe9a3"; ctx.beginPath(); ctx.arc(lx, ly - 94, 8, 0, 7); ctx.fill();
  if (mood.dark > 0.2) {
    const a = Math.sin(performance.now() / 1400) * 0.5;
    ctx.fillStyle = "#ffe9a333";
    ctx.beginPath(); ctx.moveTo(lx, ly - 94);
    ctx.lineTo(lx + Math.cos(a) * 420, ly - 94 + Math.sin(a) * 130 - 26);
    ctx.lineTo(lx + Math.cos(a) * 420, ly - 94 + Math.sin(a) * 130 + 26);
    ctx.closePath(); ctx.fill();
  }
}

function island(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w * 0.3, y - h, x + w * 0.55, y - h * 0.72);
  ctx.quadraticCurveTo(x + w * 0.8, y - h * 0.9, x + w, y);
  ctx.closePath(); ctx.fill();
}

function drawSeaAndChannels(ctx, W, H, horizon, mood, f, t) {
  const sea = ctx.createLinearGradient(0, horizon, 0, H);
  sea.addColorStop(0, mood.sea); sea.addColorStop(1, "#0d2c38");
  ctx.fillStyle = sea; ctx.fillRect(0, horizon, W, H - horizon);
  // Sun glitter path.
  ctx.fillStyle = "#ffd98a2e";
  for (let i = 0; i < 46; i++) {
    const y = horizon + 8 + i * 7.5;
    const wdt = 26 + i * 5 + Math.sin(t * 2 + i * 1.7) * 16;
    ctx.fillRect(W * 0.78 - wdt / 2, y, wdt, 2.4);
  }
  // Mud banks either side, sliding with lateral offset.
  const lat = -f.lateral * 26;
  ctx.fillStyle = mood.mud;
  bank(ctx, -80 + lat, horizon + 26, W * 0.34, H);
  bank(ctx, W * 0.72 + lat, horizon + 18, W * 0.42, H);
  ctx.fillStyle = "#00000026";
  bank(ctx, -40 + lat, horizon + 120, W * 0.26, H);
  // Channel markers.
  for (let i = 0; i < 5; i++) {
    const y = horizon + 40 + i * 62, s = 0.5 + i * 0.34;
    buoy(ctx, W * 0.36 + lat - i * 22, y, s, "#c8542e");
    buoy(ctx, W * 0.66 + lat + i * 22, y, s, "#3f8f5a");
  }
}

function bank(ctx, x, y, w, H) {
  ctx.beginPath();
  ctx.moveTo(x, H); ctx.lineTo(x + w * 0.18, y + 60);
  ctx.quadraticCurveTo(x + w * 0.55, y, x + w, y + 44);
  ctx.lineTo(x + w * 1.06, H); ctx.closePath(); ctx.fill();
}

function buoy(ctx, x, y, s, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.moveTo(x, y - 16 * s); ctx.lineTo(x + 8 * s, y); ctx.lineTo(x - 8 * s, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffe9a3"; ctx.beginPath(); ctx.arc(x, y - 19 * s, 3.4 * s, 0, 7); ctx.fill();
}

function drawDestinationStrip(ctx, W, H, horizon, mood, f, t) {
  // Perspective runway ahead; width/depth grow as distance closes.
  const closeness = Math.max(0, Math.min(1, 1 - Math.max(0, f.dist) / 16));
  const cx = W / 2 - f.lateral * 30;
  const topY = horizon + 26 + closeness * 30;
  const botY = H - 148;
  const topW = 26 + closeness * 90, botW = 190 + closeness * 430;
  const flooded = f.sortie.ebb > 0 ? Math.max(0, Math.min(1, 1 - f.ebbLeft / Math.max(1, f.sortie.ebb))) : 0;

  ctx.fillStyle = "#5e4a2e";
  quad(ctx, cx - topW, topY, cx + topW, topY, cx + botW, botY, cx - botW, botY);
  ctx.fillStyle = mood.mud;
  quad(ctx, cx - topW * 0.86, topY + 4, cx + topW * 0.86, topY + 4, cx + botW * 0.86, botY, cx - botW * 0.86, botY);
  // Tide water creeping over the strip from the far end.
  if (flooded > 0.02) {
    const wy = topY + (botY - topY) * flooded * 0.82;
    const ww = topW + (botW - topW) * flooded * 0.82;
    ctx.fillStyle = "#2e7d8ccc";
    quad(ctx, cx - topW * 0.9, topY, cx + topW * 0.9, topY, cx + ww * 0.9, wy, cx - ww * 0.9, wy);
    ctx.strokeStyle = "#cfeef2"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - ww * 0.9, wy); ctx.lineTo(cx + ww * 0.9, wy); ctx.stroke();
  }
  // Centreline dashes + threshold bars.
  ctx.fillStyle = "#f4ecd8";
  for (let i = 0; i < 7; i++) {
    const p = i / 7, y = topY + 14 + (botY - topY - 30) * p, wdt = 3 + p * 13;
    if (flooded > 0.82 * (1 - p)) continue;
    ctx.fillRect(cx - wdt / 2, y, wdt, 5 + p * 20);
  }
  for (let i = -2; i <= 2; i++) ctx.fillRect(cx + i * botW * 0.16 - 7, botY - 16, 14, 12);
  // Edge lamps + PAPI pair.
  for (let i = 0; i < 6; i++) {
    const p = i / 5, y = topY + (botY - topY) * p, wdt = topW + (botW - topW) * p;
    lampDot(ctx, cx - wdt - 8, y, t + i); lampDot(ctx, cx + wdt + 8, y, t + i + 3);
  }
  const papiY = topY + (botY - topY) * 0.34, papiX = cx - (topW + (botW - topW) * 0.34) - 44;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < 2 ? "#f2f2f2" : "#e03a2e";
    ctx.beginPath(); ctx.arc(papiX + i * 17, papiY, 6.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "#10161e"; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 15px system-ui";
  ctx.fillText("PAPI", papiX - 2, papiY - 16);
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function quad(ctx, x1, y1, x2, y2, x3, y3, x4, y4) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4); ctx.closePath(); ctx.fill();
}
function lampDot(ctx, x, y, t) {
  ctx.fillStyle = Math.sin(t * 3) > -0.4 ? "#ffe9a3" : "#8a7a4a";
  ctx.beginPath(); ctx.arc(x, y, 4.6, 0, 7); ctx.fill();
}

function drawRingsAndVillage(ctx, W, H, horizon, mood, f, t) {
  // Stilt village on the left bank.
  const vx = W * 0.13 - f.lateral * 18, vy = horizon + 96;
  for (let i = 0; i < 7; i++) {
    const x = vx + i * 44, s = 0.8 + (i % 3) * 0.22;
    ctx.strokeStyle = "#3a2c1c"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, vy + 34 * s); ctx.lineTo(x, vy); ctx.moveTo(x + 26 * s, vy + 34 * s); ctx.lineTo(x + 26 * s, vy); ctx.stroke();
    ctx.fillStyle = i % 2 ? "#7a5230" : "#8a6238"; ctx.fillRect(x - 3, vy - 20 * s, 34 * s, 21 * s);
    ctx.fillStyle = "#4a3220";
    ctx.beginPath(); ctx.moveTo(x - 7, vy - 20 * s); ctx.lineTo(x + 14 * s, vy - 36 * s); ctx.lineTo(x + 35 * s, vy - 20 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd98a"; ctx.fillRect(x + 9 * s, vy - 14 * s, 7, 8);
  }
  // Survey / gate ring ahead.
  const closeness = Math.max(0, Math.min(1, 1 - Math.max(0, f.dist) / 16));
  const rx = W / 2 - f.lateral * 22, ry = horizon - 66 + closeness * 26, rr = 44 + closeness * 66;
  ctx.lineWidth = 9; ctx.strokeStyle = "#ffb23a";
  ctx.beginPath(); ctx.arc(rx, ry, rr, 0, 7); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = "#fff3d6";
  ctx.beginPath(); ctx.arc(rx, ry, rr - 7, 0, 7); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = t * 1.6 + i * Math.PI / 4;
    ctx.fillStyle = "#ffe9a3";
    ctx.beginPath(); ctx.arc(rx + Math.cos(a) * rr, ry + Math.sin(a) * rr, 4.5, 0, 7); ctx.fill();
  }
}

function drawRain(ctx, W, H, t, gust) {
  ctx.strokeStyle = "#cfe4f255"; ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 150; i++) {
    const x = (i * 89 + t * 620) % W, y = (i * 61 + t * 900) % H;
    ctx.moveTo(x, y); ctx.lineTo(x - 7 - gust * 0.4, y + 17);
  }
  ctx.stroke();
}

export function drawAircraft(ctx, W, H, f, t, mood) {
  const plane = f.plane;
  const cx = W / 2, cy = H - 292 - Math.min(60, f.alt * 0.04) + Math.sin(t * 2.1) * 3;
  const s = 1.28;
  // Shadow on water/mud below.
  ctx.fillStyle = "#00000042";
  ctx.beginPath(); ctx.ellipse(cx + 26, H - 168, 150 - Math.min(70, f.alt * 0.06), 17, 0, 0, 7); ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(f.bank * Math.PI / 180 * 0.72);
  ctx.scale(s, s);
  // Tailplane + fin.
  ctx.fillStyle = plane.trim;
  ctx.beginPath(); ctx.moveTo(-58, 26); ctx.lineTo(-118, 44); ctx.lineTo(-112, 56); ctx.lineTo(-44, 40); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(58, 26); ctx.lineTo(118, 44); ctx.lineTo(112, 56); ctx.lineTo(44, 40); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-9, 34); ctx.lineTo(0, -6); ctx.lineTo(11, 34); ctx.closePath(); ctx.fill();
  // Main wing (high wing, slight dihedral), aileron lines, struts.
  const wingGrad = ctx.createLinearGradient(-190, 0, 190, 0);
  wingGrad.addColorStop(0, plane.trim); wingGrad.addColorStop(0.5, plane.paint); wingGrad.addColorStop(1, plane.trim);
  ctx.fillStyle = wingGrad;
  ctx.beginPath();
  ctx.moveTo(-196, 6); ctx.lineTo(-52, -16); ctx.lineTo(52, -16); ctx.lineTo(196, 6);
  ctx.lineTo(188, 20); ctx.lineTo(46, 2); ctx.lineTo(-46, 2); ctx.lineTo(-188, 20);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#00000055"; ctx.lineWidth = 2;
  for (const x of [-150, -104, 104, 150]) { ctx.beginPath(); ctx.moveTo(x, -6 + Math.abs(x) * 0.05); ctx.lineTo(x * 0.97, 14); ctx.stroke(); }
  ctx.strokeStyle = "#2c2c2c"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-30, 34); ctx.lineTo(-104, 8); ctx.moveTo(30, 34); ctx.lineTo(104, 8); ctx.stroke();
  // Fuselage body with shading and cheatline.
  const body = ctx.createLinearGradient(0, -34, 0, 52);
  body.addColorStop(0, "#ffffff"); body.addColorStop(0.35, plane.paint); body.addColorStop(1, plane.trim);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.quadraticCurveTo(34, -52, 38, -14);
  ctx.quadraticCurveTo(40, 26, 22, 48);
  ctx.quadraticCurveTo(0, 60, -22, 48);
  ctx.quadraticCurveTo(-40, 26, -38, -14);
  ctx.quadraticCurveTo(-34, -52, 0, -58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = plane.trim; ctx.fillRect(-37, 18, 74, 7);
  // Cabin glass band seen from behind-above: roof, rear windows, headrests.
  ctx.fillStyle = "#16283acc";
  ctx.beginPath(); ctx.ellipse(0, -34, 24, 15, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#cfe8f2aa"; ctx.beginPath(); ctx.ellipse(-8, -40, 11, 6, -0.5, 0, 7); ctx.fill();
  ctx.fillStyle = "#3a2c1c";
  roundRectPath(ctx, -17, -30, 13, 11, 4); ctx.fill();
  roundRectPath(ctx, 5, -30, 13, 11, 4); ctx.fill();
  ctx.strokeStyle = "#00000044"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -49); ctx.lineTo(0, -20); ctx.stroke();
  // Engine cowling + spinning prop blur disc.
  ctx.fillStyle = plane.trim;
  ctx.beginPath(); ctx.ellipse(0, -56, 17, 11, 0, 0, 7); ctx.fill();
  if (f.throttle > 0.03 || f.speed > 20) {
    ctx.fillStyle = "#e8e2d233";
    ctx.beginPath(); ctx.ellipse(0, -62, 58, 15, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#f4ecd866"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, -62, 58, 15, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = "#f4ecd8"; ctx.beginPath(); ctx.arc(0, -60, 6, 0, 7); ctx.fill();
  // Floats / mud gear with spray when low.
  for (const side of [-1, 1]) {
    ctx.strokeStyle = "#2c2c2c"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(side * 18, 40); ctx.lineTo(side * 44, 66); ctx.stroke();
    ctx.fillStyle = plane.paint;
    ctx.beginPath(); ctx.ellipse(side * 48, 72, 34, 9, side * 0.06, 0, 7); ctx.fill();
    ctx.fillStyle = plane.trim; ctx.fillRect(side * 48 - 30, 68, 60, 4);
  }
  // Nav lights.
  ctx.fillStyle = Math.sin(t * 4) > 0 ? "#ff4a3a" : "#7a1e16";
  ctx.beginPath(); ctx.arc(-194, 10, 5, 0, 7); ctx.fill();
  ctx.fillStyle = Math.sin(t * 4) > 0 ? "#3aff7a" : "#166b34";
  ctx.beginPath(); ctx.arc(194, 10, 5, 0, 7); ctx.fill();
  ctx.restore();

  if (f.alt < 60 && f.speed > 30) {
    ctx.fillStyle = "#e8f4f2aa";
    for (let i = 0; i < 26; i++) {
      const x = cx + (Math.sin(i * 37.7 + t * 9) * 170), y = H - 162 + Math.abs(Math.sin(i * 13.1 + t * 7)) * 26;
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
    }
  }
}
