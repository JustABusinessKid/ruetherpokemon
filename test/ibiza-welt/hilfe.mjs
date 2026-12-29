// Ibiza-Welt: gemeinsame Prüfungen für die Pakete. Jedes Paket ruft pruefePaket('<paket>') in seinem Stub-Test; eigene Tests kommen in
// weitere Dateien test/ibiza-welt/<paket>-*.test.mjs. Pakete ändern diese Datei nie.
// Der allgemeine Teil steht als Fabrik in test/welt-hilfe.mjs (für jede offene Welt derselbe). Hier wird nur Ibiza gebunden: Füllung, Karten,
// Startstelle, Startdatum, Missionskennung, Pfade. Die Füllung steht als erster Import: Sie hängt die Pakete ein, bevor die Fabrik die Laufzeit lädt.
import { ORTE } from '../../js/ibiza/index.js';
import { weltHilfe } from '../welt-hilfe.mjs';
import { RUETHER_BY_ID } from '../../js/data.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import AUSSEN, { INTERIORS } from '../../js/quest/ibiza.js';
import { KARTEN as ZUSATZKARTEN } from '../../js/quest/karten/index.js';

export const HOTEL = { out: AUSSEN, ...INTERIORS }; // das Resort: Außenkarte und die Innenkarten aus js/quest/ibiza.js
export const KARTEN = { ...HOTEL, ...ZUSATZKARTEN }; // alle Karten der Welt, auch die Zusatzkarten (js/quest/karten/index.js)
export { ZUSATZKARTEN };
export const { datei, testWelt, kleide, ohneZufall, fakeG, verweise, pruefePaket, pruefeNaehte } = weltHilfe({
  orte: ORTE, orteDatei: 'js/ibiza/orte.gen.js', karten: KARTEN,
  start: ['out', 60, 60], t: Date.UTC(2027, 7, 3, 9, 0), // die Gruppe steht auf der Außenkarte, am 3.8.2027 um 9 Uhr UTC
  mission: karte => (karte === 'out' ? 'ibiza-preview' : `ibiza-${karte}`),
  pfade: id => [`js/ibiza/${id}/index.js`, `css/ibiza/${id}.css`, `docs/ibiza/${id}.md`],
  gesichter: [...Object.keys(RUETHER_BY_ID), 'moshe', 'maita'], missionen: EVENT_BY_ID,
});
