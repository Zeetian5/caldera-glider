// Sim test: autopilot flies 1000 sorties (sortie 7 profile, 11 gates).
// Reports gate-thread % and safe-landing % from the real physics.
import { createSortie, stepFlight, autopilotStep } from "./game/src/world.js";

const N = 1000;
let gatesThreaded = 0, gatesTotal = 0, safe = 0, ashOut = 0, crashes = 0;
let scoreSum = 0;

for (let i = 0; i < N; i++) {
  const s = createSortie(7);
  let steps = 0;
  while (!s.landed && steps < 4000) {
    stepFlight(s, autopilotStep(s), 0.5);
    steps++;
  }
  gatesThreaded += s.gatesDone;
  gatesTotal += s.gatesTotal;
  if (s.safeLanding) safe++;
  else if (s.ashSec <= 0) ashOut++;
  else crashes++;
  scoreSum += s.score;
}

console.log(`sorties:        ${N}`);
console.log(`gates threaded: ${gatesThreaded}/${gatesTotal} = ${(100 * gatesThreaded / gatesTotal).toFixed(1)}%`);
console.log(`safe landings:  ${safe}/${N} = ${(100 * safe / N).toFixed(1)}%`);
console.log(`ash timeouts:   ${ashOut}, other crashes: ${crashes}`);
console.log(`avg score:      ${Math.round(scoreSum / N)}`);
