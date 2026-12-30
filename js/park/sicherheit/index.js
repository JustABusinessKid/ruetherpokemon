// Park-Welt, Paket sicherheit: Störfälle kommen von selbst (js/park/sim/sicherheit), sind auf der Karte zu sehen und lassen sich lenken. Übergabe: docs/park/sicherheit.md
//   lage.js: Fälle lesen, entscheiden, mitschreiben, Akten für morgen · szene.js: wer wo steht, Schritt für Schritt · buehne.js: stellt die Leute · bild.js: malt Dinge, Fahrzeuge, Strom
//   figuren.js: Besetzung der Bühne · funk.js: Gespräch, Mithelfen, Knopf „Funk“ · streife.js: zwei Patrouillenwagen auf der Ringstraße · stege.js: feste Stege an den Bahnen · zentrale.js: Lagewand, fünf Plätze, Bereitschaft, Sanitäter, Plan-Ebenen · drohnen.js
import { EREIGNIS, MELDER, RAEUMT, minute, clean } from './lage.js';
import { ABLAEUFE } from '../sim/sicherheit/ablaeufe.js';
import { aktivitaeten, knoepfe, wachen, orte, ausDemHaus } from './funk.js';
import { buehnenleute } from './figuren.js';
import { besatzung, punkte, planEbenen } from './zentrale.js';
import bild, { DUNKEL } from './bild.js';
import streife, { fahrer, zweite, mitfahren } from './streife.js';
import stege from './stege.js';

// Wird geräumt, findet auf der Karte nichts statt: alles mit Ort draußen, dazu die Termine ohne festen Ort
const DRAUSSEN = ['dschungel-', 'maschinen-wagen-weg', 'belegschaft-rundgang'];

// Wer im Paket bekannte keinen eigenen Eintrag für die Räumung hat
const DRAUSSEN_BEI = { vater: 'hat bei der Räumung den besten Stehplatz', mutter: 'hat die Stullen gerettet', joerg: 'hat die Rechnung noch in der Hand', jana: 'filmt, wie nichts passiert', finn: 'hat seinen Teller mitgenommen', ramona: 'hat alle Tüten dabei', viktor: 'hat es von Anfang an gesagt', micha: 'sucht Empfang' };

export default {
  id: 'sicherheit',
  figuren: [...besatzung, ...buehnenleute, ...fahrer, ...zweite], punkte, aktivitaeten: [...aktivitaeten, mitfahren], knoepfe, wachen, planEbenen, clean,
  // Sie stehen nie auf dem Programm: lage.js löst sie aus, solange der Ablauf der Zentrale läuft. Andere Pakete fragen sie ab (docs/park/welt.md „Feste Kennungen“)
  ereignisse: [...Object.entries(EREIGNIS).map(([art, id]) => ({ id, name: ABLAEUFE[art].name, chance: 0, still: true, ...(id === RAEUMT && { sperrt: { grund: 'Räumung', orte: ['park'], ereignisse: DRAUSSEN } }) })), { id: MELDER, name: 'Rauchmelder', chance: 0, still: true }, { id: DUNKEL, name: 'Kein Strom', chance: 0, still: true, ohneStrom: true }],
  // Alle gehen: auch wer in einem anderen Paket ansteht oder Tee trinkt. Das Personal bleibt auf seinem Posten, die Bekannten sammeln sich bei Hildegard am Verteilerplatz
  anhang: [{ tags: ['gast', 'besucher', 'hotels-gast', 'kaeufer', 'kind', 'bahnen-gast'], tag: [{ weg: true, wenn: { ereignis: RAEUMT } }] }, ...Object.entries(DRAUSSEN_BEI).map(([wer, tut]) => ({ figur: `bekannte-${wer}`, tag: [{ ort: 'park.verteilerplatz', tut, wenn: { ereignis: RAEUMT } }] }))],
  orte, on: { minute: k => { minute(k); ausDemHaus(k); } },
  schichten: [bild, stege, streife],
};
