// CALDERA GLIDER — world data + engine-off glide simulation.
// 12 sorties · 5 gliders · 36 gates · 24 refits · 21 medals · 4 calderas.
// Hook: every gate ring sits on a thermal column — thread it to climb,
// or spend your altitude and land strip 27 before the ash wall arrives.

export const CALDERAS = [
  { name: "Mount Sera", lanes: ["Ember Shelf", "Ash Lane", "Cinder Pass"] },
  { name: "Mount Vahl", lanes: ["Sulfur Steps", "Glass Ridge", "Smoke Hollow"] },
  { name: "Mount Orin", lanes: ["Basalt Teeth", "Steam Veil", "Obsidian Run"] },
  { name: "Mount Kessa", lanes: ["Red Rim", "Pumice Drift", "Last Light"] },
];

export const GLIDERS = [
  { id: "CG-03", name: "SPARROW-1", stall: 40, glide: 24, heatShield: 0.8 },
  { id: "CG-07", name: "PHOENIX-2", stall: 42, glide: 27, heatShield: 1.0 },
  { id: "CG-11", name: "KESTREL-3", stall: 44, glide: 30, heatShield: 0.9 },
  { id: "CG-15", name: "ALBATROSS-4", stall: 41, glide: 33, heatShield: 1.1 },
  { id: "CG-21", name: "VULCAN-5", stall: 46, glide: 29, heatShield: 1.4 },
];

export const MEDALS = [
  "First Thermal", "Gate Runner", "Strip Sniper", "Ash Dodger", "High Climber",
  "Silent Wing", "Heat Walker", "Combo x5", "Combo x8", "Soft Hands",
  "Rim Rider", "Cloud Kisser", "No Engine", "Perfect Lane", "Caldera Ace",
  "Wind Reader", "Night Ash", "Gate Master", "Feather Landing", "Sky Cartographer",
  "Engine Off Legend",
];

export const REFITS = [
  "Longer wing tips", "Ceramic heat skin", "Low-drag canopy", "Bigger battery",
  "Reinforced spar", "Thermal sniffer", "Ash filters", "Split flaps",
  "Carbon tail", "Heated pitot", "Ballast trim", "Solar trickle cells",
  "Vortex generators", "Sealed gear doors", "Light seats", "Rim altimeter",
  "Gust dampers", "Polished leading edge", "Emergency chute", "Wide rudder",
  "Heat sink fins", "Glass cockpit", "Feather brakes", "Legend paint",
];

// 12 sorties, gates per sortie summing to 36 thermal gates.
// Sortie 7 is the showcase: Mount Sera, Ash Lane, stage 2, PHOENIX-2.
export const SORTIES = [
  { gates: 2, ash: 300, caldera: 0, lane: 0, stage: 1, glider: 0 },
  { gates: 2, ash: 300, caldera: 0, lane: 1, stage: 1, glider: 0 },
  { gates: 3, ash: 320, caldera: 1, lane: 0, stage: 1, glider: 1 },
  { gates: 3, ash: 320, caldera: 1, lane: 1, stage: 2, glider: 1 },
  { gates: 3, ash: 330, caldera: 2, lane: 0, stage: 2, glider: 2 },
  { gates: 3, ash: 330, caldera: 2, lane: 1, stage: 2, glider: 2 },
  { gates: 11, ash: 360, caldera: 0, lane: 1, stage: 2, glider: 1 },
  { gates: 2, ash: 300, caldera: 3, lane: 0, stage: 2, glider: 3 },
  { gates: 2, ash: 310, caldera: 3, lane: 1, stage: 3, glider: 3 },
  { gates: 2, ash: 310, caldera: 1, lane: 2, stage: 3, glider: 4 },
  { gates: 2, ash: 320, caldera: 2, lane: 2, stage: 3, glider: 4 },
  { gates: 1, ash: 300, caldera: 3, lane: 2, stage: 3, glider: 4 },
];

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const wrapDeg = (d) => ((d % 360) + 360) % 360;
export function angleDiff(a, b) {
  let d = wrapDeg(a - b);
  return d > 180 ? d - 360 : d;
}

function makeGates(count, rng) {
  const gates = [];
  let x = 0, y = 0;
  for (let i = 0; i < count; i++) {
    x -= 0.38;                       // gates march west toward strip 27
    y += (rng() - 0.5) * 0.22;
    gates.push({
      n: i + 1, x, y,
      // gate altitudes step down toward the strip so the glide home works
      alt: Math.round(1180 - (count > 1 ? (i / (count - 1)) * 380 : 0) + rng() * 140),
      threaded: false,
    });
  }
  return gates;
}

export function createSortie(n = 7, rng = Math.random) {
  const idx = clamp(n - 1, 0, 11);
  const spec = SORTIES[idx];
  const caldera = CALDERAS[spec.caldera];
  const lane = caldera.lanes[spec.lane];
  const gates = makeGates(spec.gates, rng);
  const strip = { x: gates[gates.length - 1].x - 2.3, y: gates[gates.length - 1].y };
  return {
    t: 0,
    sortie: idx + 1, sortiesTotal: 12,
    stage: spec.stage, stagesTotal: 3,
    caldera: caldera.name, lane,
    glider: GLIDERS[spec.glider],
    // position / flight state (x east nm, y north nm)
    x: 0, y: 0, heading: 274, bank: 0,
    speed: 86, alt: 1220 + rng() * 220, vs: 0, glideRatio: 86,
    heat: 34, battery: 86, airframe: 96,
    windDir: 300 + Math.round(rng() * 30), windKt: 9 + Math.round(rng() * 9),
    thermal: 0, inThermal: false, stalled: false,
    gearDown: false, flaps: 0,
    gates, gatesTotal: spec.gates, gatesDone: 0, targetGate: 0,
    strip, landed: false, safeLanding: false, crashed: false,
    ashSec: spec.ash, ashTotal: spec.ash,
    score: 0, best: 18450, combo: 1,
    refits: 9, refitsTotal: 24, medals: 13, medalsTotal: 21,
    banner: "", bannerT: 0,
    view: "chase", decision: false, coverText: false, touchdown: false,
    radioTitle: "SERA TOWER",
    radio: "Sera Tower: ash wall at the rim in four minutes. Ride the big column, then land 27.",
    log: ["07:41 launch winch release, engine off", "07:43 gate 6 clean, combo building", "07:45 thermal +3.4 m/s over the rim"],
    objectives: [],
    decided: 0, elapsed: 0,
  };
}

export function refreshObjectives(s) {
  s.objectives = [
    { text: `Thread ${s.gatesTotal} thermal gates`, note: `${s.gatesDone}/${s.gatesTotal}`, done: s.gatesDone >= s.gatesTotal },
    { text: "Climb above 1,500 ft", note: s.alt >= 1500 || s.peakAlt >= 1500 ? "done" : "", done: (s.peakAlt || 0) >= 1500 },
    { text: "Land strip 27 before ash", note: "", done: s.landed },
    { text: "Bonus: no engine restart", note: "+600", done: s.landed },
    { text: "Bonus: heat under 80%", note: `${Math.round(s.heat)}%`, done: s.heat < 80 },
  ];
  return s.objectives;
}

// One physics step. input: {pitch -1..1 (up +), roll -1..1, flaps 0..2, gear bool}
export function stepFlight(s, input, dt) {
  if (s.landed || s.crashed) return s;
  s.t += dt; s.elapsed += dt;
  s.ashSec = Math.max(0, s.ashSec - dt);
  s.peakAlt = Math.max(s.peakAlt || 0, s.alt);
  const stall = s.glider.stall;

  // --- thermal columns: every gate ring sits on one ---
  const gate = s.gates[s.targetGate];
  s.inThermal = false; s.thermal = 0;
  if (gate) {
    const d = Math.hypot(s.x - gate.x, s.y - gate.y);
    if (d < 0.18) {
      s.inThermal = true;
      s.thermal = 3.4 * (1 - d / 0.18) + 0.6;      // m/s lift in the column
      s.heat = clamp(s.heat + dt * 0.55 / s.glider.heatShield, 0, 100);
    }
  }
  if (!s.inThermal) s.heat = clamp(s.heat - dt * 0.35, 18, 100);

  // --- pitch trades speed for altitude (engine off, always) ---
  const pitch = clamp(input.pitch || 0, -1, 1);
  const targetSpeed = 88 - pitch * 48 - (input.flaps || 0) * 7 - (input.gear ? 5 : 0);
  s.speed += (targetSpeed - s.speed) * Math.min(1, dt * 0.55);
  s.stalled = s.speed < stall;
  const sink = 240 + Math.pow(Math.max(0, s.speed - 72), 2) * 0.32
    + (input.flaps || 0) * 55 + (input.gear ? 45 : 0) + (s.stalled ? 650 : 0);
  const thermalFpm = s.inThermal ? s.thermal * 185 : 0;
  s.vs = (88 - s.speed) * 11 - sink + thermalFpm + 60;
  s.alt += (s.vs / 60) * dt;

  // --- roll banks the wing, bank turns the heading ---
  const roll = clamp(input.roll || 0, -1, 1);
  s.bank += (roll * 38 - s.bank) * Math.min(1, dt * 2.2);
  s.heading = wrapDeg(s.heading + (s.bank / 38) * 13 * dt * (86 / Math.max(45, s.speed)));

  // --- move over the ground, wind pushes ---
  const rad = (s.heading * Math.PI) / 180;
  const windRad = ((s.windDir + 180) * Math.PI) / 180;
  const vx = Math.sin(rad) * s.speed + Math.sin(windRad) * s.windKt * 0.35;
  const vy = Math.cos(rad) * s.speed + Math.cos(windRad) * s.windKt * 0.35;
  s.x += (vx / 3600) * dt;
  s.y += (vy / 3600) * dt;

  s.gearDown = !!input.gear;
  s.flaps = input.flaps || 0;
  s.battery = clamp(s.battery - dt * 0.02, 0, 100);
  if (s.bannerT > 0) { s.bannerT -= dt; if (s.bannerT <= 0) s.banner = ""; }

  // --- gate threading ---
  if (gate) {
    const d = Math.hypot(s.x - gate.x, s.y - gate.y);
    if (d < 0.12 && Math.abs(s.alt - gate.alt) < 650) {
      gate.threaded = true;
      s.gatesDone += 1; s.targetGate += 1;
      s.combo = Math.min(8, s.combo + 1);
      const pts = 180 * s.combo;
      s.score += pts;
      s.banner = `GATE ${gate.n} CLEAN x${s.combo} +${pts}!`;
      s.bannerT = 3;
      s.log = [...s.log.slice(-2), `gate ${gate.n} threaded, thermal climb`];
    } else if (s.x < gate.x - 0.3) {
      // flew past it low/wide — gate missed, move on
      s.targetGate += 1; s.combo = 1;
      s.banner = `GATE ${gate.n} MISSED — SPEND ALTITUDE WISELY`;
      s.bannerT = 3;
    }
  }

  // --- touchdown on strip 27 ---
  const dStrip = Math.hypot(s.x - s.strip.x, s.y - s.strip.y);
  if (s.alt <= 0) {
    s.alt = 0; s.landed = true;
    const aligned = Math.abs(angleDiff(s.heading, 270)) < 28;
    s.safeLanding = dStrip < 0.4 && s.gearDown && aligned
      && s.speed < 82 && s.vs > -620 && s.ashSec > 0;
    s.crashed = !s.safeLanding;
    if (s.safeLanding) {
      s.score += 600 + Math.round(s.ashSec) * 4;
      s.banner = "TOUCHDOWN — STRIP 27!";
    }
  }
  if (s.ashSec <= 0 && !s.landed) { s.crashed = true; s.landed = true; }
  s.best = Math.max(s.best, s.score);
  refreshObjectives(s);
  return s;
}

// Autopilot used by the sim test (and demo mode): steer gate to gate,
// ride each thermal, then glide down to strip 27.
export function autopilotStep(s) {
  const gate = s.gates[s.targetGate];
  const target = gate || s.strip;
  // on final, never turn back: hold runway heading 270 past the threshold
  const bearing = (!gate && s.x < s.strip.x + 0.05)
    ? 270
    : wrapDeg((Math.atan2(target.x - s.x, target.y - s.y) * 180) / Math.PI);
  const err = angleDiff(bearing, s.heading);
  const roll = clamp(err / 26, -1, 1);

  const dist = Math.hypot(target.x - s.x, target.y - s.y);
  let wantAlt, gear = false, flaps = 0;
  if (gate) {
    wantAlt = gate.alt + 60;
  } else {
    // glide slope by along-track distance remaining (never climbs past strip)
    const remaining = Math.max(0, s.x - (s.strip.x + 0.4)); // aim short, float onto strip
    wantAlt = clamp(remaining * 360, 0, 1400);
    gear = dist < 1.3;
    flaps = dist < 0.9 ? 2 : dist < 1.3 ? 1 : 0;
  }
  // pitch: climb if below wantAlt (or inside a thermal, milk it), dive if high.
  // On final, gentle inputs only — a hard dive spends altitude you cannot buy back.
  let pitch = gate
    ? clamp((wantAlt - s.alt) / 380, -0.9, 0.62)
    : clamp(-0.38 + (wantAlt - s.alt) / 900, -0.65, 0.15);
  if (s.inThermal && gate) pitch = Math.max(pitch, 0.3);
  if (s.speed < 52) pitch = Math.min(pitch, -0.15);   // stall guard
  if (!gate && s.alt < 50) pitch = 0.05;              // flare
  return { pitch, roll, gear, flaps };
}

export function fmtClock(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
