// Ibiza-Welt, Paket „dach“ (Punkt 42): die Dachlandschaft des ganzen Resorts als eigene Karte (js/quest/karten/dach.gen.js, gebacken von tools/ibiza/dach.py).
// wege.js: hinauf, hinunter, hinüber, hinein · oben.js: was oben gilt und was es nur dort gibt · plan.gen.js: alle Felder (erzeugt). Übergabe: docs/ibiza/dach.md.
// Jede Kennung beginnt mit „dach-“.
import { clean } from './hilfe.js';
import * as wege from './wege.js';
import oben from './oben.js';

export default { id: 'dach', clean, ...oben, daten: wege.daten, punkte: [...wege.punkte, ...oben.punkte], zustaende: { ...wege.zustaende, ...oben.zustaende } };
