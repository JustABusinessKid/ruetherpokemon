// Park-Simulation, Eingang für die Welt (js/park/simwelt.js): der Verbund der sechs Rechenkerne aus bund.js. Vertrag: docs/park/sim.md, Übergabe: docs/park/sim-bund.md.
//   simulation({ PARK, modus, seed?, stand?, melde?, lies? }) → { z, tick(t), lies(modul), befehl(modul, b), pruefe(), speichern() }
export { alle as simulation, MODULE, REIHENFOLGE } from './bund.js';
