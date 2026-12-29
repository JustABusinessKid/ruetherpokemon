// Park-Welt, Paket sicherheit: Störfälle kommen von selbst (js/park/sim/sicherheit), sind auf der Karte zu sehen und lassen sich lenken. Übergabe: docs/park/sicherheit.md
//   lage.js: Fälle lesen, entscheiden, mitschreiben, Akten für morgen · szene.js: wer wo steht, Schritt für Schritt · buehne.js: stellt die Leute · bild.js: malt Dinge, Fahrzeuge, Strom
//   figuren.js: Besetzung der Bühne · funk.js: Gespräch, Mithelfen, Knopf „Funk“ · zentrale.js: Lagewand, fünf Plätze, Bereitschaft, Sanitäter, Plan-Ebenen · drohnen.js
import { EREIGNIS, MELDER, RAEUMT, minute, clean } from './lage.js';
import { ABLAEUFE } from '../sim/sicherheit/ablaeufe.js';
import { aktivitaeten, knoepfe, wachen } from './funk.js';
import { buehnenleute } from './figuren.js';
import { besatzung, punkte, planEbenen } from './zentrale.js';
import bild, { DUNKEL } from './bild.js';

// Wird geräumt, findet auf der Karte nichts statt: alles mit Ort draußen, dazu die Termine ohne festen Ort
const DRAUSSEN = ['dschungel-', 'maschinen-wagen-weg', 'belegschaft-rundgang'];

export default {
  id: 'sicherheit',
  figuren: [...besatzung, ...buehnenleute], punkte, aktivitaeten, knoepfe, wachen, planEbenen, clean,
  // Sie stehen nie auf dem Programm: lage.js löst sie aus, solange der Ablauf der Zentrale läuft. Andere Pakete fragen sie ab (docs/park/welt.md „Feste Kennungen“)
  ereignisse: [...Object.entries(EREIGNIS).map(([art, id]) => ({ id, name: ABLAEUFE[art].name, chance: 0, still: true, ...(id === RAEUMT && { sperrt: { grund: 'Räumung', orte: ['park'], ereignisse: DRAUSSEN } }) })), { id: MELDER, name: 'Rauchmelder', chance: 0, still: true }, { id: DUNKEL, name: 'Kein Strom', chance: 0, still: true, ohneStrom: true }],
  on: { minute },
  schichten: [bild],
};
