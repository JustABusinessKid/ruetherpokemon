// Park-Welt: gemeinsame Prüfungen für die Pakete. Jedes Paket ruft pruefePaket('<paket>') in seinem Stub-Test; eigene Tests kommen in weitere Dateien
// test/park/<paket>-*.test.mjs. Pakete ändern diese Datei nie. Der allgemeine Teil steht als Fabrik in test/welt-hilfe.mjs, hier wird nur der Park gebunden.
// Die Füllung steht als erster Import: Sie hängt die Pakete ein, bevor die Fabrik die Laufzeit lädt. Nie zusammen mit test/ibiza-welt/hilfe.mjs.
import { ORTE as ECHTE_ORTE, ZUSATZKARTEN, setOrte, setKarten } from '../../js/park/index.js';
import { weltHilfe } from '../welt-hilfe.mjs';
import { RUETHER_BY_ID } from '../../js/data.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';

export const PROBE = !ZUSATZKARTEN.park; // die Karten sind noch nicht umgezogen (docs/park/karten-umzug.md): drei kleine Probekarten stehen für sie
const { KARTEN, ORTE } = PROBE ? await import('./probe/welt.mjs') : { KARTEN: ZUSATZKARTEN, ORTE: ECHTE_ORTE };
if (PROBE) { setOrte(ORTE); setKarten(KARTEN); }
export { KARTEN, ORTE };
// Bekannte Marken, die einem Freizeitpark naheliegen, zusätzlich zu denen in test/welt-hilfe.mjs: Freizeitparks, Filmreihen, Bahnhersteller, Getränke, Funkgeräte.
// Eine Liste findet nur, was darin steht. „Gaffel“ allein ist ein Teil am Mast und bleibt erlaubt
export const MARKEN = new RegExp([
  /phantasialand|rookburgh|klugheim|\btaron\b|europa.?park|disney|heide.?park\b|movie.?park|hansa.?park\b|holiday.?park\b|legoland|efteling|toverland|tripsdrill|plopsa|walibi|tivoli|alton towers|portaventura|gardaland|six flags|cedar point|universal studios|busch gardens|seaworld/,
  /star wars|star trek|jurassic|indiana jones|harry potter|hogwarts|marvel|avengers|fluch der karibik|pirates of the caribbean|jack sparrow|herr der ringe|tomb raider|lara croft|eiskönigin|polarexpress|minions|james bond|king kong/,
  /intamin|vekoma|mack rides|bolliger|mabillard|\bb&m\b|gerstlauer|zamperla|zierer|rocky mountain|\bhuss\b|premier rides|schwarzkopf|maurer rides|hafema|doppelmayr/,
  /warsteiner|krombacher|bitburger|veltins|\bjever\b|gaffel.?kölsch|reissdorf|früh.?kölsch|erdinger|paulaner|augustiner|radeberger|hasseröder|\bbeck['’]s\b|guinness|schweppes|capri.?sun|bionade|fritz.?kola|club.?mate|monster energy|gerolsteiner|apollinaris|volvic|\bevian\b|vittel|sinalco|afri.?cola|mezzo.?mix|dr\.? pepper|nespresso|nescaf|dallmayr|tchibo|lavazza|jack daniel|johnnie walker|captain morgan|baileys|campari|gorbatschow/,
  /motorola|hytera|sepura|kenwood|baofeng|\bicom\b|\bmidland\b|\byaesu\b/,
].map(r => r.source).join('|'), 'i');
export const { datei, testWelt, kleide, ohneZufall, fakeG, verweise, pruefePaket, pruefeNaehte } = weltHilfe({
  orte: ORTE, orteDatei: 'js/park/orte/index.js', karten: KARTEN,
  start: ['park', ...KARTEN.park.layouts[0].gate], t: Date.UTC(2027, 1, 3, 9, 0), // die Gruppe steht am Startfeld der Hauptkarte, am 3.2.2027 um 9 Uhr UTC
  pfade: id => [`js/park/${id}/index.js`, `css/park/${id}.css`, `docs/park/${id}.md`],
  gesichter: [...Object.keys(RUETHER_BY_ID), 'moshe', 'maita'], missionen: EVENT_BY_ID, wetterlagen: ['schoen', 'regen'], /* Hochwasser gibt es im Park nicht */ marken: MARKEN,
});
