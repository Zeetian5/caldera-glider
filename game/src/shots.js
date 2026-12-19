// Screenshot scenes: fully-populated states for the 4 store shots.
// Each scene is a real sortie state with the HUD numbers set for the shot.

import { createSortie, refreshObjectives } from "./world.js";

function base(overrides) {
  // deterministic rng so shots never drift between renders
  let seed = 42;
  const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const s = createSortie(7, rng);
  Object.assign(s, {
    t: 2.5, score: 18450, best: 18450, gatesDone: 7, gatesTotal: 11,
    speed: 86, alt: 1240, vs: 620, heading: 274, bank: -14,
    heat: 62, battery: 78, airframe: 91,
    windDir: 310, windKt: 14, thermal: 3.4, inThermal: true,
    gearDown: true, flaps: 2, combo: 5, ashSec: 247,
    refits: 9, medals: 13, peakAlt: 1680,
    banner: "THERMAL +900 — CLIMBING!",
    log: [
      "07:41 launch winch release, engine off",
      "07:44 gate 7 clean x5, heat 62%",
      "07:46 thermal +3.4 m/s over the rim",
    ],
  }, overrides);
  refreshObjectives(s);
  return s;
}

export const SCENES = {
  cover: () => base({
    scene: "cover", view: "chase", decision: true, coverText: true,
  }),
  cockpit: () => base({
    scene: "cockpit", view: "cockpit", decision: false,
    gatesDone: 9, speed: 74, alt: 980, vs: -240, heading: 261, bank: 6, glideRatio: 68,
    heat: 71, ashSec: 132, combo: 5,
    banner: "FINAL 27 — ON GLIDE PATH",
    radio: "Sera Tower: wind 310 at 14, strip 27 clear. Ash at the rim in two minutes, land now.",
    log: [
      "07:44 gate 8 clean x6, heat 68%",
      "07:46 gate 9 threaded, turning final",
      "07:47 gear down, flaps 2, PAPI 2W 2R",
    ],
  }),
  ring: () => base({
    scene: "ring", view: "chase", decision: false,
    score: 19530, best: 19530, gatesDone: 8, speed: 102, alt: 1510, glideRatio: 94,
    vs: 880, heading: 288, bank: -32, heat: 62, ashSec: 205, combo: 6,
    banner: "GATE 8 CLEAN x6 +1080!",
    log: [
      "07:43 gate 7 clean x5, climbing",
      "07:45 dove for speed, 102 kt at the ring",
      "07:46 gate 8 clean x6 +1080, thermal lift",
    ],
  }),
  landing: () => base({
    scene: "landing", view: "chase", decision: false, touchdown: true,
    landed: true, safeLanding: true,
    score: 21930, best: 21930, gatesDone: 11, speed: 58, alt: 0, glideRatio: 58,
    vs: -180, heading: 270, bank: 0, heat: 74, ashSec: 47, combo: 6,
    thermal: 0, inThermal: false, banner: "",
    radio: "Sera Tower: touchdown strip 27, beautiful. Ash wall beaten, taxi clear of the strip.",
    log: [
      "07:47 final 27, gear down, flaps 2",
      "07:48 touchdown 180 fpm, soft",
      "07:48 medal earned: Strip Sniper",
    ],
  }),
};
