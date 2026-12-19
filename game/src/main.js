// CALDERA GLIDER — browser entry: playable loop + ?shot=<scene> stills.
// Controls: mouse aim · W/S pitch · A/D roll · F flaps · G gear ·
// 1/2 decide · C cockpit/chase · Enter next sortie · R refit hangar.

import { createSortie, stepFlight, refreshObjectives } from "./world.js";
import { drawScene } from "./render.js";
import { SCENES } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

if (shot && SCENES[shot]) {
  drawScene(ctx, SCENES[shot]());          // still frame, t fixed at 2.5
} else {
  let state = createSortie(7);
  state.banner = "THERMAL +900 — CLIMBING!";
  refreshObjectives(state);
  const keys = {};
  let mouseX = 640, mouseY = 400, useMouse = false;

  addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;
    if (e.key === "f" || e.key === "F") state.flaps = (state.flaps + 1) % 3;
    if (e.key === "g" || e.key === "G") state.gearDown = !state.gearDown;
    if (e.key === "c" || e.key === "C") state.view = state.view === "cockpit" ? "chase" : "cockpit";
    if (e.key === "1") { state.decided = 1; state.decision = false; state.banner = "LANDING 27 — SKIP THE GATES"; state.bannerT = 3; }
    if (e.key === "2") { state.decided = 2; state.decision = false; state.banner = "ONE MORE THERMAL — HEAT RISING"; state.bannerT = 3; }
    if (e.key === "Enter" && state.landed) {
      const next = Math.min(12, state.sortie + 1);
      state = createSortie(next);
      refreshObjectives(state);
    }
    if (e.key === "r" || e.key === "R") {
      state.refits = Math.min(state.refitsTotal, state.refits + 1);
      state.heat = Math.max(20, state.heat - 12);
      state.banner = `REFIT FITTED — ${state.refits}/${state.refitsTotal}`;
      state.bannerT = 3;
    }
  });
  addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width) * 1280;
    mouseY = ((e.clientY - r.top) / r.height) * 800;
    useMouse = true;
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let pitch = (keys["w"] ? 0.7 : 0) + (keys["s"] ? -0.7 : 0);
    let roll = (keys["d"] ? 0.8 : 0) + (keys["a"] ? -0.8 : 0);
    if (useMouse && !keys["w"] && !keys["s"] && !keys["a"] && !keys["d"]) {
      roll = Math.max(-1, Math.min(1, (mouseX - 640) / 420));
      pitch = Math.max(-1, Math.min(1, (400 - mouseY) / 320));
    }
    // ash closing + gates left => decision call
    state.decision = !state.landed && state.ashSec < 260
      && state.gatesDone < state.gatesTotal && state.decided === 0;
    stepFlight(state, { pitch, roll, flaps: state.flaps, gear: state.gearDown }, dt);
    if (state.landed && state.safeLanding) state.touchdown = true;
    drawScene(ctx, state);                  // state.t advances: all motion lives
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
