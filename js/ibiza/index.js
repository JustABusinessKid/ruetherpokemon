// Ibiza-Welt: die Pakete, fest verdrahtet. Wer die Welt braucht, lädt diese Datei (js/app.js beim Einstieg, tools/online-sync.mjs,
// test/ibiza-welt/*): Sie hängt das Grundpaket, die neun Inhalts-Pakete und „ankunft“ (erster Tag, Bedienung) über kern.js ein, meldet ihre Online-Arten an und trägt die
// Missionen der Startpunkte in die Quest-Engine ein. Pakete fassen diese Datei nie an.
import { installPaket, setOrte, setKarten } from './kern.js';
import { ORTE } from './orte.gen.js';
import { KARTEN as ZUSATZKARTEN } from '../quest/karten/index.js';
import { registerKind } from '../online-merge.js';
import { addEnemyTypes } from '../quest/engine.js';
import { THEMES } from '../quest/draw.js';
import { MISSION_BY_ID } from '../quest/missions.js';
import { EVENT_BY_ID } from '../quest/advent-missions.js';
import basis from './basis.js';
import familie from './familie/index.js';
import gaeste from './gaeste/index.js';
import gastro from './gastro/index.js';
import zimmer from './zimmer/index.js';
import entdecken from './entdecken/index.js';
import strand from './strand/index.js';
import weltlauf from './weltlauf/index.js';
import liegen from './liegen/index.js';
import missionen from './missionen/index.js';
import fahndung from './fahndung/index.js';
import coup from './coup/index.js';
import markt from './markt/index.js';
import rollen from './rollen/index.js';
import fahrt from './fahrt/index.js';
import gegner from './gegner/index.js';
import nachts from './nachts/index.js';
import chaos from './chaos/index.js';
import laeden from './laeden/index.js';
import lokale from './lokale/index.js';
import hafen from './hafen/index.js';
import stadtleute from './stadtleute/index.js';
import einbruch from './einbruch/index.js';
import dach from './dach/index.js';
import tunnel from './tunnel/index.js';
import ankunft from './ankunft/index.js';
import stadt from './stadt/index.js';
import ausflug from './ausflug/index.js';
import nachtleben from './nachtleben/index.js';
import tauchen from './tauchen/index.js';
import wetten from './wetten/index.js';
import altstadt from './altstadt/index.js';

// Ein Paket einhängen (auch das Probe-Paket der Tests): Daten in die Registry, Online-Arten in den Merge, Missionen in die Engine.
// quest = { missions: [Missionsdaten wie in docs/jahr-2027.md (3)], enemies: { … }, themes: { … } }; Kennungen beginnen mit „iw-“
// (nicht „ibiza-“: So heißen die Karten der Welt, die Ansicht hängt daran Wetter und Tür-Editor).
export function installiere(p) {
  installPaket(p);
  for (const [name, def] of Object.entries(p.online?.kinds || {})) registerKind(name, def);
  const q = p.quest || {};
  for (const id of [...Object.keys(q.enemies || {}), ...Object.keys(q.themes || {}), ...(q.missions || []).map(m => m.id)]) if (!String(id).startsWith('iw-')) throw new Error(`Ibiza-Paket ${p.id}: Quest-Kennung ${id} muss mit „iw-“ beginnen`);
  addEnemyTypes(q.enemies);
  for (const [id, t] of Object.entries(q.themes || {})) { if (THEMES[id] && THEMES[id] !== t) throw new Error(`Ibiza-Paket ${p.id}: Schauplatz ${id} gibt es schon`); THEMES[id] = t; }
  for (const m of q.missions || []) { if (MISSION_BY_ID[m.id] || (EVENT_BY_ID[m.id] && EVENT_BY_ID[m.id] !== m)) throw new Error(`Ibiza-Paket ${p.id}: Mission ${m.id} gibt es schon`); EVENT_BY_ID[m.id] = m; }
  return p;
}
export const PAKETE = [basis, familie, gaeste, gastro, zimmer, entdecken, strand, weltlauf, liegen, fahndung, coup, markt, rollen, fahrt, gegner, nachts, chaos, ankunft, missionen]; // ankunft vor missionen: sich selbst zu treffen geht vor einem Missionshinweis
PAKETE.splice(PAKETE.indexOf(ankunft), 0, lokale); // Runde vom 26.12.2026: eine Zeile je Paket
PAKETE.splice(PAKETE.indexOf(ankunft), 0, hafen); // Runde vom 26.12.2026: eine Zeile je Paket
PAKETE.splice(PAKETE.indexOf(ankunft), 0, einbruch); // Runde vom 26.12.2026: eine Zeile je Paket
PAKETE.splice(PAKETE.indexOf(ankunft), 0, dach); // Runde vom 26.12.2026: eine Zeile je Paket
PAKETE.splice(PAKETE.indexOf(ankunft), 0, tunnel); // Runde vom 26.12.2026: eine Zeile je Paket
setOrte(ORTE); // das Ortsverzeichnis für Stellen, Regeln nach Art und Merkmal, Teilbereiche
setKarten(ZUSATZKARTEN); // Eigenschaften der Zusatzkarten (welt: frei, massstab, name): gelten auch ohne laufende Welt
for (const p of PAKETE) installiere(p);
installiere(stadt); // Runde vom 26.12.2026: eine Zeile je Paket (nach der Schleife: Die Liste der ersten Runde und ihr Test bleiben, wie sie sind)
installiere(ausflug); // Runde vom 26.12.2026: eine Zeile je Paket (nach der Schleife: Die Liste der ersten Runde und ihr Test bleiben, wie sie sind)
installiere(laeden); // Runde vom 26.12.2026: eine Zeile je Paket (nach der Schleife: Die Liste der ersten Runde und ihr Test bleiben, wie sie sind)
installiere(nachtleben); // Runde vom 26.12.2026: eine Zeile je Paket (nach der Schleife: Die Liste der ersten Runde und ihr Test bleiben, wie sie sind)
installiere(stadtleute); // Runde vom 26.12.2026: eine Zeile je Paket (nach der Schleife: Die Liste der ersten Runde und ihr Test bleiben, wie sie sind)
installiere(altstadt); // Runde vom 26.12.2026: eine Zeile je Paket
installiere(wetten); // Runde vom 26.12.2026: eine Zeile je Paket
installiere(tauchen); // Runde vom 26.12.2026: eine Zeile je Paket (nach der Schleife: Die Liste der ersten Runde und ihr Test bleiben, wie sie sind)
export * from './kern.js';
export { ORTE, ZUSATZKARTEN }; // ZUSATZKARTEN: Karten außerhalb von js/quest/ibiza.js (js/app.js legt sie zu den Innenkarten)
export { FREI } from './missionen/regen/frei.js'; // Innenkarten, die bei Hochwasser volllaufen (js/app.js)
