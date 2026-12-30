// Park-Welt, Paket „hotels“: die Eigentümersuite als Zuhause. Schlafen, umziehen, Minibar, Etagenservice, Abendshow vom Fenster, Swantje und ihr Betthupferl.
import { HAUS, SUITE, P, bucht, ausgeschlafen, nachtVon, jeTag, fuerAlle } from './gemein.js';
import { wirke, hat, hhmm } from '../../ibiza/kern.js';
import { schluss } from '../simwelt.js';
import { showDa, an, RAEUM, ZU, LICHT } from '../hafenstadt/hilfe.js';
import { showIn } from './bild.js';
import { STUECK, ZETTEL } from '../kueche/bau.js';

const RAUM = n => `${HAUS}-og5.suite-${n}`, SCHILD = 'hotels-schild';
export const inSuite = k => k.orte.has(SUITE);

// ---------- Schlafen: drei Weckzeiten, jede mit eigenem Morgen ----------
const schlafen = (um, text) => ({ text, wenn: { zeit: ['20:00', '05:00'] }, wirkung: k => bucht(k, 'suite', um, { haltung: 'liegt', ort: RAUM('schlafraum'), platz: 'bett' }) });
const NACHT = [{ text: 'Durchgeschlafen. Der Hafen hat geatmet, das Bett hat mitgemacht.', erholung: 4 }, { um: '03:00', text: 'Um drei hat Viktor die Minibar gesucht. Im Schrank. Er hat lange gesucht.', laune: 3 }, { text: 'Micha hat im Schlaf geredet. Es ging um eine Achterbahn und eine Tante.', laune: 3 },
  { um: '04:00', text: 'Gegen vier hat unten ein Boot geklopft. Es wollte nichts Bestimmtes.', erholung: -2 }, { text: 'Hildegard hat um halb sechs die Handtücher gefaltet. Alle. Auch die benutzten.', laune: 2 }];
const HUPFERL = ['Auf dem Kopfkissen liegt ein Papierboot aus der Rechnung von gestern.', 'Auf dem Kopfkissen liegt ein Schokotaler mit einem Anker. Christian hat geprüft, ob er echt ist.', 'Auf dem Kopfkissen liegt ein Zettel: „Ihr Haarföhn ist jetzt sauber. Swantje.“', 'Aus zwei Handtüchern ist ein Schwan geworden. Er sieht müde aus.'];
export function tag(k) {
  const N = P(k).nacht;
  if (N?.tag !== k.l.tag - 1 || N.wo !== 'suite') return;
  const { h, plus } = ausgeschlafen(k, 46), { text, um, ...w } = jeTag(k, nachtVon(k, NACHT), 'suite');
  wirke([{ wirkung: { erholung: plus, tagebuch: `Eigentümersuite: ${text}`, zaehle: 'hotels-suite' } }, { wirkung: w }, { wirkung: h < 6 ? { tagebuch: 'Zu kurz geschlafen. Das Bett hätte noch gekonnt.' } : k.l.min <= 390 ? { zustand: { 'hotels-fruehwach': 300 }, tagebuch: 'Um sechs wach. Unten fegt jemand den ganzen Hafen, allein.' } : k.l.min >= 600 ? { laune: 5, tagebuch: 'Bis zehn geschlafen. Das Frühstück ist vorbei, das Leben nicht.' } : { tagebuch: 'Um acht geht unten das Hafenwasser an. Es klingt wie Applaus, nur nasser.' } }], k);
}

// ---------- Schrank ----------
const KLEID = { 'hotels-jacke': ['Direktorenjacke', 'Marineblau, goldene Knöpfe. Man wird darin sofort um eine Unterschrift gebeten.', 'oben', 'hemd', '#2B2F4A'], 'hotels-muetze': ['Kapitänsmütze', 'Aus dem Fundus des Hafens. Wer sie trägt, hat keine Ahnung und das Kommando.', 'kopf', 'kappe', '#F4EFE4'], 'hotels-hausschuhe': ['Hausschuhe', 'Filz. Auf dem Teppich lautlos, auf der Straße mutig.', 'fuss', 'schuhe', '#7A1F2B'] };
const schrank = { id: 'hotels-schrank', ort: RAUM('schlafraum'), platz: 'geraet', was: 'schrank', name: 'Schrank', zeichen: 'tuch', rede: [{ sagt: 'Der Schrank der Direktion. Links Christian, rechts alles andere.', wahl: [
  ...Object.entries(KLEID).map(([id, [name]]) => ({ text: `${name} anziehen`, wenn: k => hat(k.s, id) < (k.team.length || 1), wirkung: fuerAlle(id), sagt: { 'hotels-jacke': 'Sitzt. Ab jetzt grüßt man euch zuerst.', 'hotels-muetze': 'Eine für jeden. Es kann nur einen Kapitän geben. Es gibt jetzt mehrere.', 'hotels-hausschuhe': 'Weich. Keiner hört euch kommen.' }[id] })),
  { text: 'Alles zurückhängen', wenn: k => Object.keys(KLEID).some(id => hat(k.s, id)), wirkung: k => { for (const id of Object.keys(KLEID)) if (hat(k.s, id)) wirke({ nimm: { [id]: hat(k.s, id) } }, k); }, sagt: 'Auf Bügel. Hildegard hängt nach.' }, { text: 'Schrank zu' }] }] };
const dinge = Object.fromEntries(Object.entries(KLEID).map(([id, [name, text, platz, form, farbe]]) => [id, { name, text, platz, stapel: 6, tags: id === 'hotels-jacke' ? ['hotels-amtlich', 'schick'] : [], zeichne: { form, farbe } }]));
const zustaende = { 'hotels-direktion': { name: 'Im Amt', art: 'gut', erklaert: 'In der Direktorenjacke bedient man euch schneller. Man weiß ja nie.', wenn: { traegt: { tag: 'hotels-amtlich' } }, warte: 0.85, sprueche: { christian: ['Ich unterschreibe heute alles. Außer Rechnungen.'], hildegard: ['Junge, du siehst aus wie dein eigener Pförtner.'] } } };

// ---------- Minibar und Etagenservice: Beides steht abends auf dem Eigentümerzettel ----------
const MB = 2, bar = (id, name, text, euro, w) => ({ id: `hotels-mb-${id}`, name, text, euro, wenn: k => (P(k).bar[`hotels-mb-${id}`] || 0) < MB, sperre: 'Leer. Swantje füllt morgen früh nach.', wirkung: [{ wirkung: w }, { wirkung: k => { const p = P(k), key = `hotels-mb-${id}`; p.bar[key] = (p.bar[key] || 0) + 1; } }] });
const posten = (id, name, text, euro, w, x) => ({ id: `hotels-es-${id}`, name, text, euro, wirkung: w, ...x });
const karten = {
  'hotels-minibar': { name: 'Minibar der Suite', ort: SUITE, ...STUECK, warte: 0, art: 'minibar', posten: [bar('nuesse', 'Nüsse', 'Elf Stück. Einzeln begrüßt.', 9, { satt: 8 }), bar('wasser', 'Stilles Wasser', 'Es schweigt über den Preis.', 7, { pegel: -8 }), bar('pikkolo', 'Pikkolo', 'Für einen kleinen Anlass oder einen großen Durst.', 14, { pegel: 12, laune: 4 }), bar('schokolade', 'Schokolade', 'Mit Meersalz. Vom Hafen hat sie das nicht.', 8, { satt: 7, laune: 4 }), bar('schnaps', 'Fläschchen, klar', 'Ohne Etikett. Viktor kennt es trotzdem.', 11, { pegel: 16 })] },
  'hotels-etage': { name: 'Etagenservice', ort: `${HAUS}-og5`, ...ZETTEL, warte: 6, ruf: 'hotel', art: 'essen', bringt: ['hotels-janosch'], posten: [
    posten('fruehstueck', 'Frühstück ans Bett', 'Ei, Brötchen, Saft, ein kleines Messer für die große Butter. Bis elf.', 22, { satt: 50, laune: 6 }, { wenn: { zeit: ['06:30', '11:00'] }, sperre: 'Frühstück gibt es von halb sieben bis elf.' }),
    posten('suppe', 'Hafensuppe', 'Heiß, mit Einlage. Der Einlage geht es gut.', 14, { satt: 24, erholung: 2 }), posten('platte', 'Kalte Platte', 'Käse, Schinken, Gürkchen in Rautenform. Für jeden eine, das spart Streit.', 19, { satt: 42, laune: 4 }), posten('eis', 'Eisbecher „Elf Uhr“', 'Kommt nur bis elf. Schmilzt danach auch.', 12, { satt: 12, laune: 7 }), posten('kaffee', 'Kännchen Kaffee', 'Schwarz wie der Kanal nach acht.', 9, { pegel: -10, laune: 3 })] },
};

// ---------- Abendshow vom Fenster, Klavier, Schild an der Tür ----------
// Es ist die Show des Pakets hafenstadt, von oben: Das Bild dazu malt bild.js nach derselben Minute. Zugesehen wird, bis es vorbei ist, egal wann man dazukommt
const TUER = [8, 130]; // das Feld hinter der Suitentür: Von dort kommt, wer klopft
const AKTE = ['Der Leuchtturm erlischt. Auf den Häusern steht Kapitän Sturmwind, vier Stockwerke hoch, und ruft den Sturm.', 'Er kommt. Das Wasser schießt hoch, und Wellen laufen über die Fassaden.', 'Ein Schiff fährt quer über die Häuser. Unten ducken sich welche.', 'Das Wasser wird still und golden. Drüben gehen die Fenster wieder an, dann der Leuchtturm.'];
const GESEHEN = { einmal: 'hotels-abendshow', zaehle: 'hotels-abendshow', ton: 'win', tagebuch: 'Die Abendshow von oben gesehen, in Socken. Erst der Sturm, dann ein Schiff über den Dächern. Beim Applaus haben wir uns verbeugt. Es ist ja unser Hafen.', effekt: { art: 'steigt', was: 'stern', n: 8, gruppe: true } }, AUS = 'Schluss für heute. Unten gehen die Lichter an, und alle laufen gleichzeitig los.'; // gilt auch, wenn ein Gewitter sie beendet
const LAEUFT = k => showDa(k, 4), show = { alle: [LAEUFT, { einmal: 'hotels-abendshow' }] }, BLITZ = 'Es blitzt. Die Abendshow fällt aus. Der Himmel macht seine eigene, und die ist umsonst.';
const aktivitaeten = {
  'hotels-abendshow': { form: 'dauer', name: 'Abendshow aus der Suite', text: 'Licht aus, Vorhang auf.', min: 20, sek: 36, haltung: 'steht', platz: 'fenster', ort: RAUM('buero'), blick: { karte: `${HAUS}-og5`, at: [23, 146] }, wenn: show, solange: LAEUFT, abbruch: k => { if (k.l.min >= 1184) wirke(GESEHEN, k); }, umzug: AUS, sperre: 'Die Abendshow beginnt um halb acht.', wirkt: { laune: 56, erholung: 24 }, stand: k => (k.l.min < 1170 ? 'Noch ist alles ruhig. Drüben brennt jedes Fenster, der Leuchtturm dreht seine Runden.' : AKTE[showIn(k.l)?.akt ?? 3]),
    ende: GESEHEN, fertig: AUS },
  'hotels-klavier': { form: 'dauer', name: 'Vierhändig', text: 'Christian links, wer will rechts. Es soll ein Walzer sein.', min: 12, sek: 12, haltung: 'steht', ort: SUITE, wirkt: { laune: 45 }, ende: k => { wirke({ zaehle: 'hotels-klavier', ton: [{ f: 262, t: 0.2 }, { f: 330, t: 0.2 }, { f: 392, t: 0.2 }, { f: 370, t: 0.4 }], effekt: { art: 'steigt', was: 'note', n: 8, gruppe: true } }, k);
    if (k.l.min < 1320 && k.l.min >= 420) return;
    wirke({ ruf: { hotel: -2 }, tagebuch: 'Nach zehn Klavier gespielt. Drei Etagen wissen jetzt, was wir können. Und was nicht.' }, k);
    const klopft = wer => [{ sagt: `${wer}: „Es war sehr schön. Zimmer 527, 526 und 412 fragen, ob es noch lange schön ist.“`, wahl: [{ text: 'Deckel zu', wirkung: { ruf: { hotel: 2 } }, sagt: 'Er schließt die Tür so leise, dass es ein Vorwurf ist.' }, { text: 'Eine Zugabe noch', wirkung: { ruf: { hotel: -4 }, laune: 5 }, sagt: 'Aus 412 wird mitgesungen. Falsch.' }] }];
    if (k.l.min < 1390 && k.l.min >= 390) wirke({ komm: ['hotels-janosch'], tun: { frei: true, gleich: true, rede: { name: 'Klopfen an der Tür', rede: klopft('Janosch vom Etagenservice') } } }, k);
    else wirke({ besuch: { figur: 'hotels-nachtportier', von: TUER, ruft: 'Es klopft.', rede: klopft('Herr Voss, im Mantel') } }, k); } }, // Janosch schläft ab elf, dann steigt der Nachtportier fünf Treppen hoch
};
const punkte = [
  { id: 'hotels-suite-bett', ort: RAUM('schlafraum'), platz: 'bett', name: 'Das eigene Bett', zeichen: 'bett', rede: [
    { wenn: k => P(k).gemacht === k.l.tag && P(k).hupferl !== k.l.tag, sagt: k => jeTag(k, HUPFERL, 'hupferl'), wahl: [{ text: 'Wie nett', wirkung: k => { P(k).hupferl = k.l.tag; wirke({ laune: 4, zaehle: 'hotels-hupferl' }, k); }, weiter: 'bett' }] },
    { id: 'bett', sagt: k => (k.l.min >= 1200 ? 'Groß genug für alle, wenn sich keiner bewegt. Wann soll der Page klopfen?' : 'Frisch gemacht. Zum Schlafen ist es noch zu früh, zum Liegen nie.'), wahl: [
      schlafen('08:00', 'Schlafen, wecken um 8'), schlafen('06:00', 'Schlafen, wecken um 6 (vor allen anderen)'), schlafen('10:00', 'Ausschlafen bis 10'), { text: 'Eine Stunde hinlegen', wenn: { zeit: ['05:30', '20:00'] }, tun: { aktivitaet: 'hotels-nickerchen' } }, { text: 'Noch nicht' }] }] },
  schrank,
  { id: 'hotels-suite-minibar', ort: RAUM('wohnraum'), platz: 'minibar', name: 'Minibar', zeichen: 'dose', tun: { karte: 'hotels-minibar' } },
  { id: 'hotels-suite-klingel', ort: RAUM('wohnraum'), platz: 'tisch', i: 0, name: 'Klingel für den Etagenservice', zeichen: 'teller', rede: [{ wenn: { zeit: ['06:30', '23:00'] }, sagt: 'Einmal drücken, dann steht Janosch vor der Tür. Zweimal drücken ändert daran nichts.', wahl: [{ text: 'Klingeln', tun: { karte: 'hotels-etage' } }, { text: 'Doch nicht' }] }, { sagt: 'Es klingelt irgendwo ganz weit unten. Keiner kommt. Von elf bis halb sieben schläft auch Janosch.', wahl: [{ text: 'Dann die Minibar', tun: { karte: 'hotels-minibar' } }, { text: 'Lassen' }] }] },
  { id: 'hotels-suite-show', ort: RAUM('buero'), platz: 'fenster', name: 'Fenster zum Hafen', zeichen: 'stern', rede: [{ wenn: show, sagt: k => (k.l.min < 1170 ? 'Gleich geht unten das Licht aus. Beste Reihe.' : 'Unten läuft es schon. Beste Reihe.'), wahl: [{ text: 'Abendshow ansehen', tun: { aktivitaet: 'hotels-abendshow' } }, { text: 'Später' }] }, { wenn: { zeit: ['19:26', '19:45'], nicht: LAEUFT }, sagt: k => (an(k.l, RAEUM) ? 'Unten wird geräumt. Kein Sturm heute. Der Kapitän zählt, ob alle von Bord sind.' : an(k.l, ZU) || schluss(k.s) <= 1170 ? 'Unten ist es dunkel und leer. Der Park hat schon geschlossen, da ruft keiner den Sturm.' : BLITZ), wahl: [{ text: 'Weiter' }] },
    { wenn: { zeit: ['05:30', '19:26'] }, sagt: k => (schluss(k.s) > 1170 ? 'Von hier sieht man den ganzen Hafen. Um halb acht läuft unten die Abendshow.' : `Von hier sieht man den ganzen Hafen. Um ${hhmm(schluss(k.s))} Uhr schließt der Park, eine Abendshow gibt es dann nicht.`), wahl: [{ text: 'Warten bis zur Show', wenn: [k => schluss(k.s) > 1170, { zeit: ['16:00', '19:26'] }], wirkung: { warte: { bis: '19:27' } } }, { text: 'Hinaussehen', sagt: k => (k.l.wetter.schnee ? 'Schnee fällt ins Hafenbecken und ist sofort weg. Wie das Geld im Januar.' : k.l.wetter.regen ? 'Regen auf Wasser. Es wird nicht nasser.' : 'Boote, Wasser, Leute. Alle zahlen Eintritt. Christian seufzt vor Glück.') }, { text: 'Weiter' }] },
    { sagt: k => (an(k.l, LICHT) ? 'Der Hafen liegt schwarz da. Bis Viertel vor elf malt der Projektor jede Viertelstunde noch ein Bild auf die Häuser. Morgen um halb acht wieder alles.' : 'Der Hafen liegt schwarz da. Nur der Leuchtturm arbeitet noch.') }] },
  { id: 'hotels-suite-klavier', ort: RAUM('wohnraum'), platz: 'geraet', was: 'klavier', name: 'Klavier', zeichen: 'musik', tun: { aktivitaet: 'hotels-klavier' } },
  { id: 'hotels-suite-schild', ort: RAUM('diele'), platz: 'geraet', was: 'garderobe', name: 'Türschild', zeichen: 'hand', klein: true, rede: [{ wenn: { flag: SCHILD }, sagt: 'Draußen am Griff hängt „Bitte nicht stören“. Es wird auch nichts aufgefüllt.', wahl: [{ text: 'Schild umdrehen', wirkung: { flagWeg: SCHILD }, sagt: '„Bitte aufräumen.“ Mutig.' }, { text: 'So lassen' }] }, { sagt: 'Ein Schild mit zwei Seiten. Draußen hängt gerade „Bitte aufräumen“. Swantje kommt gegen elf.', wahl: [{ text: '„Bitte nicht stören“ hinaushängen', wirkung: { flag: SCHILD }, sagt: 'Ruhe. Ab jetzt auch Staub.' }, { text: 'So lassen' }] }] },
];

// Gegen elf macht Swantje die Suite: Minibar voll, Betthupferl. Ist jemand da, kommt sie und fragt
export function macheSuite(k) { const p = P(k); p.gemacht = k.l.tag; p.bar = {}; }
const FRAGT = [{ sagt: 'Zimmerservice. Ich kann auch später. Später heißt bei mir morgen.', wahl: [{ text: 'Kommen Sie herein', wirkung: k => { macheSuite(k); wirke({ ruf: { hotel: 1 }, dauert: 15 }, k); }, sagt: 'Eine Viertelstunde, dann ist das Bett glatt, die Minibar voll und Viktors zweiter Socken wieder da.' }, { text: 'Heute nicht', wirkung: { ruf: { hotel: 1 } }, sagt: 'Dann bis morgen. Die Nüsse bleiben alle.' }] }];
export function minute(k) {
  const m = Math.floor(k.l.min);
  if (m < 650 || m > 800 || k.s.einmal['hotels-swantje'] === k.l.tag || k.s.flags[SCHILD]) return;
  const da = inSuite(k); if (da && m < 795 && k.gerade().some(g => g.akt || g.blatt)) return; // sie wartet, bis ihr gerade nichts tut
  wirke({ einmal: 'hotels-swantje' }, k);
  if (da) wirke({ besuch: { figur: 'hotels-maid-5', von: TUER, ruft: 'Es klopft.', rede: FRAGT } }, k); else macheSuite(k);
}
export const HINWEIS = { id: 'hotels-suite-zettel', ort: RAUM('diele'), platz: 'geraet', was: 'seekiste', name: 'Brief der Hoteldirektion', zeichen: 'ausruf', wenn: { nie: 'hotels-brief' }, rede: [{ sagt: 'Willkommen in Zimmer 528. Schlafen im Schlafraum, umziehen am Schrank, essen per Klingel, die Abendshow um halb acht vom Fenster im Büro. Bezahlt wird hier nichts: Minibar und Klingel stehen abends auf Ihrem Eigentümerzettel. PS: An der Rezeption hängt ein Brett mit elf Haken. Fragen Sie nicht. Sehen Sie nach.', wahl: [{ text: 'Verstanden', wirkung: { nie: 'hotels-brief', kennt: HAUS } }] }] };
export default { punkte: [...punkte, HINWEIS], karten, aktivitaeten, dinge, zustaende, tag, minute, orte: { [SUITE]: { wirkt: { erholung: 5 }, klang: [{ wenn: { ...LAEUFT, zeit: ['19:30', '19:45'] }, musik: { bpm: 104, noten: [60, 67, 72, 76, 74, 72, 67, 64], form: 'triangle', laut: 0.22 }, rauschen: { laut: 0.22, tief: 700, welle: 0.3 } }, { rauschen: { laut: 0.08, tief: 500, welle: 0.12 } }] } } };

