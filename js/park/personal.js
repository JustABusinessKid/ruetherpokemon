// Park-Welt: Posten in den Bereichen, in die nur das Personal darf (Merkmal nur-personal, im Hafenhotel verboten). Gehört zum Grundpaket (basis.js).
// An jeder ersten Stelle personal eines solchen Bereichs und an jeder Stelle [x, y, 'posten'] steht rund um die Uhr jemand, Tag- und Nachtdienst. Von dort sieht man jedes Feld
// der Bereiche (test/park/personal.test.mjs). Wer ohne Generalschlüssel erwischt wird, wird angesprochen und hinausgebracht; der Chef wird gegrüßt.
// Ein neuer Bereich braucht nur sein Merkmal und eine Stelle personal, deren Rolle in DIENST steht, eine neue Karte dazu eine Zeile in RAUS.
import { ZUSATZ_ORTE as ORTE } from './orte/index.js';

const ZU = Object.entries(ORTE).filter(([, o]) => o.tags?.includes('nur-personal') || o.tags?.includes('verboten'));
// Wohin man gebracht wird: je Karte eine Stelle, an der Gäste stehen dürfen
const RAUS = {
  'park-eiskiosk': ['park-eiskiosk.abholfenster', 'abholung'], 'park-hafenkneipe': ['park-hafenkneipe.abholfenster', 'abholung'], 'park-kapitaenskajuete': ['park-kapitaenskajuete.abholfenster', 'abholung'],
  'park-markthalle': ['park-markthalle.abholung', 'abholung'], 'park-leuchtturm': ['park-leuchtturm.wartebereich', 'schlange'], 'park-leuchtturm-og1': ['park-leuchtturm.wartebereich', 'schlange'],
  'park-schmugglergrotte': ['park-schmugglergrotte.wartebereich', 'schlange'], 'park-polarhotel': ['park-polarhotel.empfang', 'treff'], 'park-hafenhotel': ['park-hafenhotel.lobby', 'treff'],
  ...Object.fromEntries([1, 2, 3].map(n => [`park-polarhotel-og${n}`, [`park-polarhotel-og${n}.deckhalle`, 'treff']])),
  ...Object.fromEntries([1, 2, 3, 4, 5].map(n => [`park-hafenhotel-og${n}`, [`park-hafenhotel-og${n}.halle`, 'treff']])),
};

const D = (name, hemd, hand, tut, gruss, sagt, look = {}) => ({ name, look: { hemd, hand, ...look }, tut, gruss, sagt });
const KOCH = D('Küche', '#FFFFFF', 'teller', 'steht am Herd', 'Chef. Vorsicht, heiß.', 'Vorn wollen sie es schnell, hinten dauert es. Dazwischen stehe ich.', { hut: 'kappe' });
const SPUELE = D('Spülküche', '#3FC1B0', 'teller', 'spült', 'Chef. Der Boden ist nass.', 'Vorn kommt es leer zurück. Das ist das beste Lob.');
const WAESCHE = D('Wäscherei', '#F4EFE4', 'handtuch', 'legt Handtücher zusammen', 'Tag, Chef. Handtücher sind da.', 'Hundertfünfzig Zimmer, zwei Handtücher je Nase. Rechnen Sie nicht, ich habe es getan.');
const ZIMMER = D('Etagenservice', '#28282F', 'tuete', 'richtet den Putzwagen', 'Tag, Chef. Ihre Suite ist gemacht.', 'Die meisten vergessen Ladekabel. Einer vergisst jedes Jahr die Schwiegermutter.');
const TECHNIK = D('Haustechnik', '#2F6FB0', 'klemmbrett', 'liest den Druck ab', 'Chef. Druck steht, alles dicht.', 'Wenn keiner an die Heizung denkt, habe ich meine Arbeit gemacht.', { hut: 'kappe' });
const BUERO = D('Büro', '#E8E0D0', 'buch', 'schreibt', 'Guten Tag, Herr Direktor.', 'Ich schreibe auf, was war. Was wird, schreiben andere auf.', { brille: true });
const LAGER = D('Lager', '#F2994A', 'klemmbrett', 'zählt Kisten', 'Chef. Fehlt nichts. Fast nichts.', 'Was hier nicht auf der Liste steht, gibt es nicht. Auch wenn man darüber stolpert.');
const PAUSE = D('Pause', '#7FB069', 'zeitung', 'hat Pause', 'Ich habe Pause, Chef. Noch vier Minuten.', 'Vier Minuten. Danach bin ich wieder freundlich.');
const DIENST = { eis: KOCH, koch: KOCH, ausgabe: KOCH, abholung: KOCH, spuelkueche: SPUELE, spueler: SPUELE, waesche: WAESCHE, etagenservice: ZIMMER, putzkolonne: ZIMMER, zimmer: ZIMMER, hausdame: ZIMMER, technik: TECHNIK,
  hausmeister: TECHNIK, direktion: BUERO, buchhaltung: BUERO, rezeption: BUERO, nachtportier: BUERO, fundbuero: BUERO, funker: BUERO, lager: LAGER, pause: PAUSE, umkleide: PAUSE };
const POSTEN = { // Stellen „posten“ heißen nach ihrem Haus
  'park-schmugglergrotte': D('Kulissenwart', '#28282F', 'klemmbrett', 'passt auf, dass keiner durchs Bild läuft', 'Leise, Chef. Gleich kommt ein Boot.', 'Von vorn ist das eine Schmugglerhöhle. Von hier ist es Sperrholz und Feierabend um acht.', { hut: 'kappe' }),
  'park-leuchtturm': D('Leuchtturmwärter', '#2B4C7E', 'schluessel', 'steht an der Wendeltreppe', 'Die Treppe ist frei, Chef.', 'Oben brennt das Feuer. Hinauf geht nur, wer einen Schlüssel hat.', { hut: 'kappe' }),
  'park-leuchtturm-og1': D('Leuchtturmwärter', '#2B4C7E', 'handtuch', 'putzt die Linse', 'Nicht hineinsehen, Chef.', 'Einmal am Tag putzen. Das Licht findet jeden Fingerabdruck.', { hut: 'kappe' }),
  'park-polarhotel': D('Stationshelfer', '#D9542B', 'koffer', 'schiebt Vorräte', 'Chef. Der Flur ist geräumt.', 'Offiziell ist das eine Forschungsstation. Geforscht wird vor allem nach dem Frühstück.'),
  'park-hafenhotel': D('Hausdiener', '#7A1F2B', 'tablett', 'trägt etwas von hier nach dort', 'Herr Direktor.', 'Vorn ist das Haus von achtzehnhundertirgendwas. Hier hinten ist es von Dienstag.', { hut: 'kappe' }),
};

// [Ort, Merkmal der Stelle, Zahl, Dienst]: „kapitaen-sturmwind“ ist die Stelle des Kapitäns, kein Posten
const PLAETZE = ZU.flatMap(([ort, o]) => {
  const l = o.spots?.personal || [], n = l.filter(p => p[2] === 'posten').length, erste = l.find(p => DIENST[p[2]]);
  return [...(erste ? [[ort, erste[2], 1, DIENST[erste[2]]]] : []), ...(n ? [[ort, 'posten', n, POSTEN[o.map]]] : [])];
});
const figur = (id, ort, was, n, Q, tag) => ({ id, n, name: Q.name, nachts: true, tags: ['personal', 'posten'], look: Q.look, versatz: 0, tag,
  nah: [{ r: 3, wenn: { hat: 'generalschluessel' }, sagt: Q.gruss }], rede: [{ sagt: Q.sagt }] });
export const figuren = PLAETZE.flatMap(([ort, was, n, Q]) => {
  const id = `posten-${ort.slice(5).replace('.', '-')}${was === 'posten' ? '-p' : ''}`, da = { ort, platz: 'personal', was, tut: Q.tut };
  // Ablösung um sechs: Der Nachtdienst kommt, bevor der Tagdienst geht, und nimmt erst dessen Platz, wenn er frei ist
  return [figur(id, ort, was, n, Q, [{ von: '05:30', ...da }, { von: '18:15', weg: true }]),
    figur(`${id}-nacht`, ort, was, n, Q, [{ von: '05:30', weg: true }, { von: '17:50', ort, tut: Q.tut }, { von: '18:16', ...da }])];
});
export const wachen = [...new Set(ZU.map(([, o]) => o.map))].map(karte => {
  const [ort, platz] = RAUS[karte], raus = { versetze: { ort, platz } };
  return { id: `posten-${karte.slice(5)}`, name: 'Nur für Personal', tags: ['posten'], orte: ZU.filter(([, o]) => o.map === karte).map(([k]) => k), ausser: { hat: 'generalschluessel' }, r: 9, frist: 1, pause: 5,
    ruft: 'Halt. Da dürft ihr nicht hinein.',
    folge: { rede: [{ sagt: 'Hier darf nur das Personal hinein. Kommt, ich bringe euch hinaus.', wahl: [{ text: 'Schon gut.', wirkung: raus }, { text: 'Wir suchen die Toilette.', sagt: 'Die suchen hier alle. Draußen, den Schildern nach.', wirkung: raus }] }] } };
});
