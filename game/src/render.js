// CALDERA GLIDER — canvas 2D renderer (1280x800).
// Saturated sunset scene, dense HUD: every number rounded, no decimals.
// Animation is driven by state.t: drifting clouds, streaming ash motes,
// scrolling sea sparkle, thermal rings climbing, gate pulse, glider bob.

import { fmtClock } from "./world.js";

const W = 1280, H = 800;
const NAVY = "#14102e", PANEL = "rgba(16,14,44,0.88)", YELLOW = "#ffd23f",
  ORANGE = "#ff8c2e", TEAL = "#2ee6c8", PINK = "#ff5d8f", WHITE = "#ffffff",
  MUTED = "#b9c4e8", GREEN = "#57e389", RED = "#ff4d4d";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, border = YELLOW) {
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = PANEL; ctx.fill();
  ctx.strokeStyle = border; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, str, x, y, size, color, align = "left", weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, 'Segoe UI', Arial, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}
const num = (v) => Math.round(v).toLocaleString("en-US");
const signed = (v) => (v >= 0 ? "+" : "−") + num(Math.abs(v));

// deterministic pseudo-random from an integer seed (stable scenery)
function rand(seed) {
  let x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawSky(ctx, s) {
  const g = ctx.createLinearGradient(0, 64, 0, 628);
  g.addColorStop(0, "#2b1b69"); g.addColorStop(0.42, "#7b2d8b");
  g.addColorStop(0.72, "#e85d75"); g.addColorStop(1, "#ffb347");
  ctx.fillStyle = g; ctx.fillRect(0, 64, W, 564);
  // sun disc, center-right
  const sun = ctx.createRadialGradient(872, 238, 10, 872, 238, 130);
  sun.addColorStop(0, "rgba(255,244,180,0.95)");
  sun.addColorStop(0.55, "rgba(255,214,110,0.85)");
  sun.addColorStop(1, "rgba(255,180,80,0)");
  ctx.fillStyle = sun;
  ctx.beginPath(); ctx.arc(872, 238, 130, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath(); ctx.arc(872, 238, 62, 0, Math.PI * 2); ctx.fill();
  // drifting clouds (animated by t)
  for (let i = 0; i < 11; i++) {
    const speed = 6 + rand(i) * 10;
    const cx = ((rand(i + 40) * 1500 + s.t * speed) % 1500) - 110;
    const cy = 96 + rand(i + 80) * 210;
    const sc = 0.7 + rand(i + 120) * 0.9;
    ctx.fillStyle = i % 3 ? "rgba(255,255,255,0.92)" : "rgba(255,214,224,0.9)";
    for (const [dx, dy, r] of [[0, 0, 30], [-30, 6, 22], [30, 6, 24], [4, -13, 24]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * sc, cy + dy * sc, r * sc * 1.5, r * sc * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSea(ctx, s) {
  const g = ctx.createLinearGradient(0, 498, 0, 628);
  g.addColorStop(0, "#0e7d8c"); g.addColorStop(1, "#083b5e");
  ctx.fillStyle = g; ctx.fillRect(0, 498, W, 130);
  // scrolling sparkle dashes (animated)
  ctx.strokeStyle = "rgba(160,255,240,0.75)"; ctx.lineWidth = 2.4;
  for (let i = 0; i < 46; i++) {
    const row = i % 6;
    const x = ((rand(i + 300) * 1400 - s.t * (26 + row * 9)) % 1400 + 1400) % 1400 - 60;
    const y = 514 + row * 19 + rand(i + 400) * 7;
    const len = 16 + rand(i + 500) * 30;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  // sun glitter path
  ctx.strokeStyle = "rgba(255,220,120,0.8)";
  for (let i = 0; i < 12; i++) {
    const y = 508 + i * 10;
    const x = 872 + Math.sin(i * 2.3 + s.t * 1.6) * 26 - 30;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y); ctx.stroke();
  }
}

function volcano(ctx, cx, baseY, w, h, seed) {
  const grad = ctx.createLinearGradient(cx, baseY - h, cx, baseY);
  grad.addColorStop(0, "#2e7d46"); grad.addColorStop(1, "#123d26");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, baseY);
  ctx.quadraticCurveTo(cx - w * 0.22, baseY - h * 0.78, cx - w * 0.13, baseY - h);
  ctx.lineTo(cx + w * 0.13, baseY - h);
  ctx.quadraticCurveTo(cx + w * 0.24, baseY - h * 0.72, cx + w / 2, baseY);
  ctx.closePath(); ctx.fill();
  // slope shading stripes
  ctx.strokeStyle = "rgba(10,50,28,0.55)"; ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    const fx = cx - w * 0.34 + i * w * 0.13 + rand(seed + i) * 14;
    ctx.beginPath();
    ctx.moveTo(fx, baseY - h * (0.55 + rand(seed + i + 9) * 0.3));
    ctx.quadraticCurveTo(fx + 16, baseY - h * 0.3, fx + 34, baseY - 4);
    ctx.stroke();
  }
  // glowing crater rim + lava pool
  ctx.fillStyle = "#ff7b2e";
  ctx.beginPath(); ctx.ellipse(cx, baseY - h, w * 0.14, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath(); ctx.ellipse(cx, baseY - h, w * 0.085, 8, 0, 0, Math.PI * 2); ctx.fill();
  // lava rivulets
  ctx.strokeStyle = "#ff8c2e"; ctx.lineWidth = 4;
  for (const dx of [-0.07, 0.02, 0.09]) {
    ctx.beginPath();
    ctx.moveTo(cx + w * dx, baseY - h + 6);
    ctx.quadraticCurveTo(cx + w * dx + 18, baseY - h * 0.62, cx + w * dx + 42, baseY - h * 0.34);
    ctx.stroke();
  }
  // palm / pine dots on slopes
  for (let i = 0; i < 26; i++) {
    const px = cx + (rand(seed + 60 + i) - 0.5) * w * 0.82;
    const py = baseY - rand(seed + 90 + i) * h * 0.55 - 8;
    ctx.fillStyle = i % 4 ? "#1d5c33" : "#3fae5f";
    ctx.beginPath(); ctx.arc(px, py, 6 + rand(seed + i) * 6, 0, Math.PI * 2); ctx.fill();
  }
}

function thermalColumn(ctx, cx, topY, baseY, t, scale = 1) {
  // translucent column
  const g = ctx.createLinearGradient(0, topY, 0, baseY);
  g.addColorStop(0, "rgba(255,170,60,0.05)");
  g.addColorStop(1, "rgba(255,140,46,0.34)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - 26 * scale, baseY);
  ctx.quadraticCurveTo(cx - 44 * scale, (topY + baseY) / 2, cx - 58 * scale, topY);
  ctx.lineTo(cx + 58 * scale, topY);
  ctx.quadraticCurveTo(cx + 44 * scale, (topY + baseY) / 2, cx + 26 * scale, baseY);
  ctx.closePath(); ctx.fill();
  // stacked rings climbing the column (animated rising)
  const span = baseY - topY;
  for (let i = 0; i < 7; i++) {
    const f = ((i / 7 + t * 0.14) % 1);
    const y = baseY - f * span;
    const rx = (30 + f * 34) * scale;
    ctx.strokeStyle = `rgba(255,${150 + Math.round(f * 70)},50,${0.95 - f * 0.55})`;
    ctx.lineWidth = 5 - f * 2;
    ctx.beginPath(); ctx.ellipse(cx, y, rx, rx * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function gateRing(ctx, cx, cy, r, label, color, pulse = 0) {
  const rr2 = r + pulse;
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(5, r * 0.11);
  ctx.shadowColor = color; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(cx, cy, rr2, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(cx, cy, rr2 - r * 0.11, 0, Math.PI * 2); ctx.stroke();
  // tick flags around the ring
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = i % 2 ? YELLOW : color;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2, Math.max(3.5, r * 0.07), 0, Math.PI * 2);
    ctx.fill();
  }
  // label pill
  const w = Math.max(64, label.length * 11);
  rr(ctx, cx - w / 2, cy - rr2 - 34, w, 26, 8);
  ctx.fillStyle = NAVY; ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, cx, cy - rr2 - 20, 16, WHITE, "center");
}

function runway(ctx, s) {
  // perspective strip bottom center-right, threshold "27"
  ctx.fillStyle = "#23233a";
  ctx.beginPath();
  ctx.moveTo(648, 618); ctx.lineTo(1010, 618); ctx.lineTo(936, 540); ctx.lineTo(742, 540);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#f5f5f5"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(648, 618); ctx.lineTo(742, 540); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1010, 618); ctx.lineTo(936, 540); ctx.stroke();
  // centerline dashes
  ctx.fillStyle = WHITE;
  for (let i = 0; i < 5; i++) {
    const f = i / 5, y = 608 - f * 58, wdt = 9 - f * 5;
    ctx.fillRect(829 - wdt / 2, y, wdt, 12 - f * 6);
  }
  text(ctx, "27", 829, 596, 30, WHITE, "center");
  // threshold bars
  for (let i = 0; i < 6; i++) ctx.fillRect(686 + i * 52, 612, 26, 5);
  // PAPI lights: red / white dots beside threshold
  const papis = [WHITE, WHITE, RED, RED];
  papis.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.shadowColor = c; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(1112 + i * 22, 592, 7, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  });
  text(ctx, "PAPI", 1145, 612, 12, MUTED, "center");
}

function glider(ctx, s, cx, cy, scale = 1) {
  const bob = Math.sin(s.t * 1.7) * 6;               // gentle bob (animated)
  const bank = (s.bank * Math.PI) / 180;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.rotate(bank * 0.55);
  ctx.scale(scale, scale);
  // long salmon-pink wing
  const wing = ctx.createLinearGradient(-190, 0, 190, 0);
  wing.addColorStop(0, "#ff8fa3"); wing.addColorStop(0.5, "#ffb3a0"); wing.addColorStop(1, "#ff8fa3");
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-196, 16); ctx.quadraticCurveTo(-90, -8, 0, -4);
  ctx.quadraticCurveTo(90, -8, 196, 16);
  ctx.quadraticCurveTo(90, 12, 0, 12);
  ctx.quadraticCurveTo(-90, 12, -196, 16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#c94f6d"; ctx.lineWidth = 2.5; ctx.stroke();
  // winglets + nav lights
  ctx.fillStyle = "#ff5d8f";
  ctx.beginPath(); ctx.moveTo(-196, 16); ctx.lineTo(-184, -16); ctx.lineTo(-172, 10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(196, 16); ctx.lineTo(184, -16); ctx.lineTo(172, 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(-192, 12, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = GREEN; ctx.shadowColor = GREEN;
  ctx.beginPath(); ctx.arc(192, 12, 6, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  // white fuselage oval
  const fus = ctx.createLinearGradient(0, -26, 0, 30);
  fus.addColorStop(0, "#ffffff"); fus.addColorStop(1, "#cfd8f2");
  ctx.fillStyle = fus;
  ctx.beginPath(); ctx.ellipse(0, 4, 92, 25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8fa3cc"; ctx.lineWidth = 2; ctx.stroke();
  // blue canopy
  const can = ctx.createLinearGradient(0, -24, 0, 2);
  can.addColorStop(0, "#7fd4ff"); can.addColorStop(1, "#1c5fd6");
  ctx.fillStyle = can;
  ctx.beginPath(); ctx.ellipse(16, -9, 40, 15, -0.08, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath(); ctx.ellipse(2, -17, 16, 5, -0.3, 0, Math.PI * 2); ctx.fill();
  // red tail fin + stripe + registration
  ctx.fillStyle = "#e63946";
  ctx.beginPath(); ctx.moveTo(-78, -6); ctx.lineTo(-104, -44); ctx.lineTo(-80, -46); ctx.lineTo(-58, -10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = ORANGE; ctx.fillRect(-88, 10, 150, 6);
  text(ctx, s.glider.id, -34, 2, 17, NAVY, "center");
  ctx.restore();
}

function cockpit(ctx, s) {
  // dark nose arc + pink nameplate, cockpit view
  ctx.fillStyle = "#1b1738";
  ctx.beginPath();
  ctx.ellipse(640, 760, 430, 210, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3d3570"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(640, 760, 430, 210, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  // canopy frame struts
  ctx.strokeStyle = "rgba(20,16,46,0.9)"; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(258, 628); ctx.quadraticCurveTo(330, 330, 520, 150); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1022, 628); ctx.quadraticCurveTo(950, 330, 760, 150); ctx.stroke();
  // pink nameplate
  rr(ctx, 552, 566, 176, 38, 10);
  ctx.fillStyle = "#ff5d8f"; ctx.fill();
  ctx.strokeStyle = WHITE; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, s.glider.name, 640, 586, 21, WHITE, "center");
  // gunsight-style flight path marker
  ctx.strokeStyle = TEAL; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(640, 348, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(592, 348); ctx.lineTo(614, 348); ctx.moveTo(666, 348); ctx.lineTo(688, 348);
  ctx.moveTo(640, 322); ctx.lineTo(640, 334);
  ctx.stroke();
}

function ashMotes(ctx, s) {
  // streaming ash particles (animated)
  for (let i = 0; i < 70; i++) {
    const speed = 90 + rand(i + 700) * 130;
    const x = ((rand(i + 800) * 1400 - s.t * speed) % 1400 + 1400) % 1400 - 60;
    const y = 84 + ((rand(i + 900) * 520 + s.t * (14 + rand(i) * 22)) % 520);
    ctx.fillStyle = i % 5 ? "rgba(60,50,70,0.55)" : "rgba(255,170,90,0.8)";
    ctx.beginPath(); ctx.arc(x, y, 1.6 + rand(i + 950) * 2.6, 0, Math.PI * 2); ctx.fill();
  }
}

function topBar(ctx, s) {
  ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = ORANGE; ctx.fillRect(0, 64, W, 3);
  text(ctx, "CALDERA GLIDER", 18, 24, 30, YELLOW);
  text(ctx, "ENGINE OFF · RIDE THE THERMALS", 19, 50, 14, ORANGE);
  text(ctx, `SORTIE ${s.sortie}/${s.sortiesTotal} · STAGE ${s.stage}/${s.stagesTotal}`, 640, 20, 18, WHITE, "center");
  text(ctx, `${s.caldera} — ${s.lane}`, 640, 45, 15, MUTED, "center");
  text(ctx, "ASH WALL IN", 812, 32, 13, PINK, "center");
  text(ctx, fmtClock(s.ashSec), 902, 32, 34, PINK, "center");
  text(ctx, `SCORE ${num(s.score)}`, 1262, 20, 20, WHITE, "right");
  text(ctx, `GATES ${s.gatesDone}/${s.gatesTotal} · BEST ${num(s.best)}`, 1262, 45, 15, MUTED, "right");
  // status pills + combo, under score
  const pills = ["STEADY", "SMOOTH", "SOARING"];
  let px = 958;
  for (const p of pills) {
    const w = p.length * 8.4 + 18;
    rr(ctx, px, 72, w, 24, 12);
    ctx.fillStyle = "rgba(16,14,44,0.82)"; ctx.fill();
    ctx.strokeStyle = TEAL; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, p, px + w / 2, 85, 13, TEAL, "center");
    px += w + 8;
  }
  rr(ctx, px, 70, 58, 28, 14);
  ctx.fillStyle = ORANGE; ctx.fill();
  text(ctx, `x${s.combo}`, px + 29, 85, 19, NAVY, "center");
}

function headingTape(ctx, s) {
  const x = 490, y = 76, w = 300, h = 34;
  rr(ctx, x, y, w, h, 9);
  ctx.fillStyle = "rgba(16,14,44,0.88)"; ctx.fill();
  ctx.strokeStyle = "#5a5296"; ctx.lineWidth = 1.6; ctx.stroke();
  for (let d = -60; d <= 60; d += 10) {
    const hd = ((Math.round(s.heading) + d) % 360 + 360) % 360;
    const tx = x + w / 2 + d * 2.3;
    ctx.strokeStyle = MUTED; ctx.lineWidth = d % 30 === 0 ? 2.4 : 1.2;
    ctx.beginPath(); ctx.moveTo(tx, y + 5); ctx.lineTo(tx, y + (d % 30 === 0 ? 15 : 11)); ctx.stroke();
    if (d % 30 === 0 && d !== 0) text(ctx, String(hd), tx, y + 24, 12, MUTED, "center");
  }
  rr(ctx, x + w / 2 - 36, y + 3, 72, 28, 6);
  ctx.fillStyle = YELLOW; ctx.fill();
  text(ctx, `${Math.round(s.heading)}°`, x + w / 2, y + 18, 19, NAVY, "center");
}

function leftPanel(ctx, s) {
  panel(ctx, 14, 140, 262, 204);
  text(ctx, `SORTIE ${s.sortie} · ${s.lane.toUpperCase()}`, 28, 160, 17, YELLOW);
  text(ctx, "12 sorties · 5 gliders · 36 gates", 28, 184, 14.5, WHITE);
  text(ctx, "24 refits · 21 medals · 4 calderas", 28, 204, 14.5, MUTED);
  ctx.strokeStyle = "#5a5296"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(28, 220); ctx.lineTo(262, 220); ctx.stroke();
  s.objectives.forEach((o, i) => {
    const y = 240 + i * 21;
    rr(ctx, 28, y - 8, 15, 15, 3);
    ctx.fillStyle = o.done ? GREEN : "transparent"; ctx.fill();
    ctx.strokeStyle = o.done ? GREEN : MUTED; ctx.lineWidth = 1.8; ctx.stroke();
    if (o.done) text(ctx, "✓", 35.5, y, 13, NAVY, "center");
    text(ctx, o.text, 52, y, 13.5, o.done ? GREEN : WHITE);
    if (o.note) text(ctx, o.note, 262, y, 13.5, TEAL, "right");
  });
}

function speedAltBoxes(ctx, s) {
  panel(ctx, 14, 356, 128, 92, TEAL);
  text(ctx, "SPEED KT", 78, 374, 13, MUTED, "center");
  text(ctx, num(s.speed), 78, 406, 42, WHITE, "center");
  text(ctx, `GLIDE ${Math.round(s.glideRatio || 86)}`, 78, 434, 14, TEAL, "center");
  panel(ctx, 1138, 356, 128, 92, TEAL);
  text(ctx, "ALT FT", 1202, 374, 13, MUTED, "center");
  text(ctx, num(s.alt), 1202, 406, 38, WHITE, "center");
  text(ctx, `V/S ${signed(s.vs)}`, 1202, 434, 15, s.vs >= 0 ? TEAL : PINK, "center");
}

function rightPanel(ctx, s) {
  panel(ctx, 1004, 140, 262, 204);
  text(ctx, `AIRFRAME ${Math.round(s.airframe)}%`, 1018, 160, 16, WHITE);
  text(ctx, `HEAT ${Math.round(s.heat)}%`, 1018, 186, 16, s.heat > 80 ? RED : ORANGE);
  rr(ctx, 1106, 178, 146, 15, 7);
  ctx.fillStyle = "#2c2757"; ctx.fill();
  rr(ctx, 1106, 178, 146 * Math.min(1, s.heat / 100), 15, 7);
  const hg = ctx.createLinearGradient(1106, 0, 1252, 0);
  hg.addColorStop(0, YELLOW); hg.addColorStop(1, "#ff4d4d");
  ctx.fillStyle = hg; ctx.fill();
  text(ctx, `BATTERY ${Math.round(s.battery)}% · ENGINE OFF`, 1018, 214, 15, TEAL);
  text(ctx, `WIND ${Math.round(s.windDir)}° ${Math.round(s.windKt)} KT`, 1018, 240, 15, WHITE);
  text(ctx, `THERMAL ${s.thermal >= 0 ? "+" : ""}${s.thermal.toFixed(1)} m/s`, 1018, 266, 16, YELLOW);
  text(ctx, `REFITS ${s.refits}/${s.refitsTotal} · MEDALS ${s.medals}/${s.medalsTotal}`, 1018, 292, 15, MUTED);
  text(ctx, `${s.glider.id} ${s.glider.name}`, 1018, 318, 15, PINK);
}

function decisionPanel(ctx, s) {
  panel(ctx, 1004, 456, 262, 112, RED);
  text(ctx, "YOUR CALL — ASH CLOSING", 1018, 474, 15.5, RED);
  text(ctx, "1  LAND 27 NOW", 1018, 498, 15, WHITE);
  text(ctx, "safe · skips 4 gates", 1042, 517, 13, MUTED);
  text(ctx, "2  RIDE ONE MORE THERMAL", 1018, 538, 15, YELLOW);
  text(ctx, "+900/gate · heat +18%", 1042, 557, 13, MUTED);
}

function logPanel(ctx, s) {
  panel(ctx, 1004, 460, 262, 96, "#5a5296");
  text(ctx, "FLIGHT LOG", 1018, 478, 14, YELLOW);
  s.log.slice(-3).forEach((line, i) => {
    text(ctx, line, 1018, 502 + i * 20, 13, i === 2 ? WHITE : MUTED);
  });
}

function chartAndRadio(ctx, s) {
  // circular chart bottom-left
  const cx = 76, cy = 534, r = 62;
  ctx.fillStyle = "#07303a";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = TEAL; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = "rgba(46,230,200,0.35)"; ctx.lineWidth = 1.2;
  for (const rr2 of [22, 42]) { ctx.beginPath(); ctx.arc(cx, cy, rr2, 0, Math.PI * 2); ctx.stroke(); }
  // green island blob
  ctx.fillStyle = "#2e7d46";
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy + 18);
  ctx.quadraticCurveTo(cx - 38, cy - 22, cx - 4, cy - 26);
  ctx.quadraticCurveTo(cx + 30, cy - 24, cx + 26, cy + 8);
  ctx.quadraticCurveTo(cx + 20, cy + 30, cx - 10, cy + 28);
  ctx.quadraticCurveTo(cx - 30, cy + 28, cx - 34, cy + 18);
  ctx.fill();
  // orange thermal dot + dashed cyan route + tiny glider
  ctx.fillStyle = ORANGE;
  ctx.beginPath(); ctx.arc(cx - 6, cy - 10, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#57d7ff"; ctx.lineWidth = 2.2; ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(cx + 40, cy + 34);
  ctx.quadraticCurveTo(cx + 18, cy + 6, cx - 6, cy - 10);
  ctx.quadraticCurveTo(cx - 26, cy - 20, cx - 44, cy + 6);
  ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = PINK;
  ctx.beginPath();
  ctx.moveTo(cx + 18, cy + 16); ctx.lineTo(cx + 30, cy + 22); ctx.lineTo(cx + 16, cy + 26);
  ctx.closePath(); ctx.fill();
  text(ctx, "N", cx, cy - r + 13, 13, TEAL, "center");
  text(ctx, "CHART 2.5 NM", cx, cy + r + 14, 13, MUTED, "center");
  // radio panel
  panel(ctx, 152, 492, 330, 84, TEAL);
  text(ctx, `📻 ${s.radioTitle}`, 166, 510, 14, TEAL);
  const words = s.radio.split(" ");
  let line = "", ly = 534;
  for (const w of words) {
    if ((line + " " + w).trim().length > 44) {
      text(ctx, line.trim(), 166, ly, 13.5, WHITE); ly += 19; line = "";
    }
    line += " " + w;
  }
  if (line.trim()) text(ctx, line.trim(), 166, ly, 13.5, WHITE);
}

function gauge(ctx, cx, cy, r, label, value, min, max, unit) {
  ctx.fillStyle = "#1d1942";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#5a5296"; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    const inner = i % 5 === 0 ? r - 11 : r - 7;
    ctx.strokeStyle = MUTED; ctx.lineWidth = i % 5 === 0 ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3));
    ctx.stroke();
  }
  const f = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const a = Math.PI * 0.75 + f * Math.PI * 1.5;
  ctx.strokeStyle = YELLOW; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(a) * (r - 9), cy + Math.sin(a) * (r - 9)); ctx.stroke();
  ctx.fillStyle = ORANGE;
  ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
  text(ctx, label, cx, cy + r + 13, 11.5, MUTED, "center");
  text(ctx, unit, cx, cy + r * 0.52, 13, WHITE, "center");
}

function bottomStrip(ctx, s) {
  ctx.fillStyle = NAVY; ctx.fillRect(0, 628, W, 172);
  ctx.fillStyle = ORANGE; ctx.fillRect(0, 628, W, 3);
  const pills = [
    ["ENGINE OFF", TEAL], ["GEAR " + (s.gearDown ? "DOWN" : "UP"), s.gearDown ? GREEN : MUTED],
    [`FLAPS ${s.flaps}`, WHITE], ["ASH WARN", RED],
    ["THERMAL", s.inThermal || s.thermal > 0 ? ORANGE : MUTED],
    [`STALL ${s.glider.stall}`, s.stalled ? RED : MUTED],
  ];
  let px = 16;
  for (const [label, color] of pills) {
    const w = label.length * 8.6 + 22;
    rr(ctx, px, 640, w, 26, 13);
    ctx.fillStyle = "rgba(255,255,255,0.07)"; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, label, px + w / 2, 654, 13.5, color, "center");
    px += w + 9;
  }
  text(ctx, "MOUSE aim · W/S pitch · A/D roll", 1264, 648, 13.5, MUTED, "right");
  text(ctx, "F flaps · G gear · 1/2 decide · C view", 1264, 668, 13.5, MUTED, "right");
  // 7 round gauges
  const gy = 726, gr = 40;
  const gauges = [
    ["SPEED KT", s.speed, 0, 160, num(s.speed)],
    ["BANK", s.bank, -45, 45, `${Math.round(s.bank)}°`],
    ["ALT FT", s.alt, 0, 3000, num(s.alt)],
    ["VERT SPEED", s.vs, -1500, 1500, signed(s.vs)],
    ["HEADING", s.heading, 0, 360, `${Math.round(s.heading)}°`],
    ["HEAT %", s.heat, 0, 100, `${Math.round(s.heat)}%`],
    ["BATTERY", s.battery, 0, 100, `${Math.round(s.battery)}%`],
  ];
  gauges.forEach((g, i) => gauge(ctx, 66 + i * 104, gy, gr, g[0], g[1], g[2], g[3], g[4]));
  // right bars
  const bx = 822, bw = 196;
  text(ctx, "THERMAL LIFT", bx, 700, 13, MUTED);
  text(ctx, `+${s.thermal.toFixed(1)} m/s`, bx + bw, 700, 14, YELLOW, "right");
  rr(ctx, bx, 710, bw, 14, 7); ctx.fillStyle = "#2c2757"; ctx.fill();
  rr(ctx, bx, 710, bw * Math.min(1, s.thermal / 5), 14, 7);
  ctx.fillStyle = ORANGE; ctx.fill();
  text(ctx, "GLIDE TO 27", bx, 742, 13, MUTED);
  text(ctx, "IN RANGE ✓", bx + bw, 742, 14, GREEN, "right");
  rr(ctx, bx, 752, bw, 14, 7); ctx.fillStyle = "#2c2757"; ctx.fill();
  rr(ctx, bx, 752, bw * 0.82, 14, 7);
  ctx.fillStyle = GREEN; ctx.fill();
  text(ctx, `ASH ${fmtClock(s.ashSec)}`, 1150, 700, 15, PINK, "center");
  text(ctx, `COMBO x${s.combo}`, 1150, 726, 15, ORANGE, "center");
  text(ctx, `${s.glider.name}`, 1150, 752, 14, MUTED, "center");
}

function touchdownPanel(ctx, s) {
  panel(ctx, 390, 196, 500, 196, GREEN);
  text(ctx, "🏆 TOUCHDOWN — STRIP 27!", 640, 232, 30, GREEN, "center");
  text(ctx, `Score ${num(s.score)} · Gates ${s.gatesDone}/${s.gatesTotal} · Heat ${Math.round(s.heat)}%`, 640, 272, 19, WHITE, "center");
  text(ctx, `Soft landing 180 fpm · ash wall beaten by ${fmtClock(s.ashSec)}`, 640, 302, 17, MUTED, "center");
  text(ctx, "Medal earned: Strip Sniper · Refits +2", 640, 332, 17, YELLOW, "center");
  text(ctx, "ENTER next sortie · R refit hangar", 640, 364, 15, TEAL, "center");
}

export function drawScene(ctx, s) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, s);
  drawSea(ctx, s);
  // islands + volcanoes
  volcano(ctx, 1058, 512, 330, 150, 7);          // second island, right
  volcano(ctx, 432, 522, 560, 300, 3);           // main caldera, left-center
  thermalColumn(ctx, 432, 138, 248, s.t, 1);     // big column over crater
  thermalColumn(ctx, 300, 316, 436, s.t + 1.3, 0.45);
  thermalColumn(ctx, 1058, 292, 398, s.t + 2.1, 0.5);
  runway(ctx, s);

  const nextGate = s.gatesDone + 1;
  if (s.scene === "ring") {
    gateRing(ctx, 640, 362, 140, `GATE ${s.gatesDone}`, TEAL, Math.sin(s.t * 3) * 7);
    gateRing(ctx, 940, 238, 40, `${nextGate}`, YELLOW);
    glider(ctx, s, 640, 362, 0.92);
  } else if (s.view === "cockpit") {
    gateRing(ctx, 792, 306, 72, `GATE ${nextGate}`, TEAL, Math.sin(s.t * 3) * 6);
    gateRing(ctx, 945, 222, 36, `${nextGate + 1}`, YELLOW);
    cockpit(ctx, s);
  } else if (s.touchdown) {
    glider(ctx, s, 762, 556, 0.75);
  } else {
    // target gate right of volcano, pulsing; later gates smaller
    gateRing(ctx, 812, 306, 80, `GATE ${nextGate}`, TEAL, Math.sin(s.t * 3) * 7);
    gateRing(ctx, 945, 218, 38, `${nextGate + 1}`, YELLOW);
    gateRing(ctx, 972, 336, 25, `${nextGate + 2}`, YELLOW);
    glider(ctx, s, 586, 356, 1);
  }
  ashMotes(ctx, s);

  if (s.coverText) {
    rr(ctx, 196, 572, 888, 46, 12);
    ctx.fillStyle = "rgba(16,14,44,0.72)"; ctx.fill();
    ctx.save();
    ctx.shadowColor = "rgba(20,16,46,0.85)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
    text(ctx, "EVERY GATE IS A THERMAL — CLIMB OR LAND!", 640, 596, 34, YELLOW, "center");
    ctx.restore();
  }
  if (s.touchdown) touchdownPanel(ctx, s);

  topBar(ctx, s);
  headingTape(ctx, s);
  if (s.banner) {
    const w = Math.max(320, s.banner.length * 15.5 + 48);
    rr(ctx, 640 - w / 2, 118, w, 40, 12);
    ctx.fillStyle = ORANGE; ctx.fill();
    ctx.strokeStyle = WHITE; ctx.lineWidth = 2.4; ctx.stroke();
    text(ctx, s.banner, 640, 139, 22, NAVY, "center");
  }
  leftPanel(ctx, s);
  rightPanel(ctx, s);
  speedAltBoxes(ctx, s);
  if (s.decision) decisionPanel(ctx, s); else logPanel(ctx, s);
  chartAndRadio(ctx, s);
  bottomStrip(ctx, s);
}
