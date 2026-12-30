// Park-Welt: die Füllung der zweiten offenen Welt. Laufzeit ist dieselbe wie auf Ibiza (js/ibiza/*.js), alles andere liegt hier: Weltregeln, Karten, Orte,
// Pakete (docs/park/welt.md). Wer den Park braucht, lädt diese Datei (js/app.js beim Einstieg, test/park/hilfe.mjs). Nie zusammen mit js/ibiza/index.js:
// Beide Füllungen hängen „basis“ ein, das zweite Laden wirft (kern.js installPaket). Pakete fassen diese Datei nie an.
import { installPaket, setOrte, setKarten, setWelt } from '../ibiza/kern.js';
import { SCHICHTEN } from '../ibiza/bild/index.js';
import { KARTEN as ZUSATZKARTEN } from './karten/index.js';
import { ZUSATZ_ORTE as ORTE } from './orte/index.js';
import { fest } from './bild/licht.js';
import { horizont } from './bild/himmel.js';
import { wetter, FEST, gewitterZeiten } from './wetter.js';
import { mehr, dichte } from './ansicht.js';
import { gewitter } from './gewitter.js';
import basis from './basis.js';
import sim from './simwelt.js';
import { haengeAn } from './oeffnung.js';
import einzug from './einzug/index.js';
import eigentuemer from './eigentuemer/index.js';
import bahnen from './bahnen/index.js';
import sicherheit from './sicherheit/index.js';
import besucher from './besucher/index.js';
import belegschaft from './belegschaft/index.js';
import gaenge from './gaenge/index.js';
import maschinen from './maschinen/index.js';
import hafenstadt from './hafenstadt/index.js';
import dschungel from './dschungel/index.js';
import polar from './polar/index.js';
import betriebshof from './betriebshof/index.js';
import kueche from './kueche/index.js';
import shops from './shops/index.js';
import hotels from './hotels/index.js';
import leitstand from './leitstand/index.js';
import parkapp from './parkapp/index.js';
import jahreszeit from './jahreszeit/index.js';
import phase2 from './phase2/index.js';
import bekannte from './bekannte/index.js';
import nacht from './nacht/index.js';
import lounge from './lounge/index.js';
import eigenleben from './bekannte/leben.js'; // was die Familie tut, wenn man sie stehen lässt

// Weltregeln (docs/ibiza-welt.md „Zweite Welt: Haken“): Was hier nicht steht, gilt wie auf Ibiza
export const WELT = {
  id: 'park', stand: 'park', haupt: 'park', // stand: Schlüssel im Spielstand (save.park), haupt: Kennung der Hauptkarte (js/app.js)
  // Die Kennungen bleiben (phase: 'pool' in Bedingungen); hier heißen sie nach der Tageszeit. Der Park öffnet um 9 und schließt um 20 Uhr
  phasen: { frueh: 'Früher Morgen', fruehstueck: 'Morgen', pool: 'Vormittag', mittag: 'Mittag', siesta: 'Nachmittag', nachmittag: 'Später Nachmittag', abendessen: 'Abend', show: 'Feierabend', nacht: 'Nacht', tief: 'Tiefe Nacht' },
  mahlzeiten: [], themenOrt: [null, null], fern: ['park-lounge'] /* Frankfurt: Was der Park durchsagt, hört man dort nicht */,
  netz: { nieDurch: ['park-gaenge', 'park-wc', ...Object.keys(ZUSATZKARTEN).filter(k => k.startsWith('park-u-'))] }, // Türnetz (figuren.js baueNetz): die nächste Tür statt der ersten; durch Servicegänge, Toiletten und Unterkünfte führt kein Weg anderswohin
  deckungsgleich: { 'park-gaenge': 'park' }, // die Servicegänge liegen in denselben Feldern unter dem Park: Der Plan zeigt, wo man wirklich ist
  // Februar nach eigenem Plan (./wetter.js): Schauer, Schnee, Frostnebel, einmal die Woche das große Gewitter, nie Hochwasser. Das Bild geht mit (welt.js himmel)
  mehr, dichte, // Blatt „Mehr“: Oberfläche ausblenden, Bildstufe, Bildschirmfoto (./ansicht.js)
  wetter, festwetter: FEST, gewitter: gewitter(gewitterZeiten),
  licht: { becken: false, tag: { auf: 465, unter: 1050 }, fest, horizont, kante: 166 }, // Februar: Aufgang 07:45, Untergang 17:30; der Kanal leuchtet nicht als Schwimmbecken; eigene Lichtkarten, Wald am Horizont
  eigenleben,
  // Zweiundzwanzig Pakete, eine Handyseite (docs/park/welt.md „Was gleichzeitig zu sehen ist“). Knöpfe im Kopf neben den festen: höchstens zwei, das Dringende zuerst.
  // Was dahinter zurücksteht, geht auch anders: App, Leitstand und Röntgenblick liegen in der Tasche
  knoepfe: { hoechstens: 2, reihe: ['gaenge-lift', 'gaenge-wohin', 'sicherheit-entscheiden', 'einzug-weiter', 'leitstand-dringend', 'sicherheit-funk', 'parkapp-neu', 'leitstand-offen', 'parkapp-knopf', 'gaenge-roentgen'] },
  heute: { zeilen: 23, breite: 33, vorn: ['einzug'] },
  ruhe: 180, // derselbe Satz kommt frühestens nach drei Parkstunden wieder
  stumm: s => !!s.flags['ankunft-schritt'], // in der Lounge am Flughafen hört man die Durchsagen des Parks nicht
  worte: {
    tasche: 'Tasche', band: 'Ausweis', tagebuch: 'Parkbuch', plan: 'Parkplan', neuerTag: 'Ein neuer Tag im Park.',
    'programm-leer': 'Feste Termine stehen heute keine mehr an. Der Park läuft trotzdem.', warteorte: 'Auf einer Bank, einem Stuhl oder am Tresen.', 'kein-warteort': 'Zum Warten fehlt ein Platz: Bank, Stuhl oder Tresen.',
    'abreisen-text': 'Der Park läuft ohne euch weiter. Beim nächsten Mal geht es an derselben Stelle weiter.',
    'plan-suche': 'Ort suchen',
    ort: 'Imaginelane', gespeichert: 'Euer Stand ist gespeichert.',
  },
  heisst: (id, s) => (id === 'park' && s?.flags['eigentuemer-umbenannt'] ? 'Rütherland' : null), // Ortsschild und Plan, sobald die Urkunde unterschrieben ist
};
// Hat Christian umgetauft, heißt der Ort „Rütherland“, sofort und auch für den, der ohne Charterflug kommt (Raumcode): Das Wort folgt dem laufenden
// Spielstand (mitStand: js/ibiza/welt.js createWelt). Er kann fehlen oder kaputt sein; zuweisen lässt sich das Wort nicht.
let stand = () => null;
WELT.mitStand = lies => { stand = lies; };
Object.defineProperty(WELT.worte, 'ort', { enumerable: true, get: () => (stand()?.flags?.['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane'), set() {} });
export const PAKETE = [basis, sim /* vor den anderen: Ihr on.minute liest die Simulation dieser Minute */, einzug, eigentuemer, bahnen, sicherheit, besucher, belegschaft, gaenge, maschinen, hafenstadt, dschungel, polar, betriebshof, kueche, shops, hotels, leitstand, parkapp, jahreszeit, phase2, lounge, bekannte, nacht];
export const FREI = {}; // Felder, die einer Karte erst in der freien Welt dazugegeben werden (auf Ibiza das Hochwasser in der Lobby): im Park keine
export { ORTE, ZUSATZKARTEN };

// Der Pflichtausgang des Baukastens heißt in jedem Geschoss „Ausgang“. Führt er in ein anderes Geschoss desselben Hauses, ist er eine Treppe
for (const [id, M] of Object.entries(ZUSATZKARTEN)) if (/-(og|ug)\d?$/.test(id) && M.legend.x?.name === 'Ausgang' && M.legend.x.enter !== 'back') { M.legend.x.name = 'Treppe'; for (const l of M.labels) if (l[2] === 'Ausgang') l[2] = 'Treppe'; }
setWelt(WELT);
setOrte(ORTE);
setKarten(ZUSATZKARTEN);
SCHICHTEN.length = 0; // die Bildschichten des Resorts gehören nicht hierher; ein Park-Paket bringt seine als schichten: […] mit (Form: js/ibiza/bild/index.js)
for (const p of PAKETE) {
  if (p.quest || p.online) throw new Error(`Park-Paket ${p.id}: quest und online hängt der Park noch nicht ein (docs/park/welt.md, Offen)`); // sonst fehlten sie still
  haengeAn(p); installPaket(p);
  SCHICHTEN.push(...(p.schichten || []));
}
SCHICHTEN.sort((a, b) => !!a.zuletzt - !!b.zuletzt); // Der Blitz liegt über allem
export * from '../ibiza/kern.js';
