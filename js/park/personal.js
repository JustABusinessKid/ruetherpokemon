// Park-Welt: Posten in den Bereichen, in die nur das Personal darf (Merkmal nur-personal, im Hafenhotel verboten). Gehört zum Grundpaket (basis.js).
// An jeder ersten Stelle personal eines solchen Bereichs und an jeder Stelle [x, y, 'posten'] steht rund um die Uhr jemand, Tag- und Nachtdienst. Von dort sieht man jedes Feld
// der Bereiche (test/park/personal.test.mjs). Wer ohne Generalschlüssel erwischt wird, wird angesprochen und hinausgebracht; der Chef wird gegrüßt.
// Ein neuer Bereich braucht nur sein Merkmal und eine Stelle personal, deren Rolle in DIENST steht, eine neue Karte dazu eine Zeile in RAUS.
import { ZUSATZ_ORTE as ORTE } from './orte/index.js';
import { PARKTAG } from './oeffnung.js';

const ZU = Object.entries(ORTE).filter(([, o]) => o.tags?.includes('nur-personal') || o.tags?.includes('verboten'));
// Wohin man gebracht wird: je Karte eine Stelle, an der Gäste stehen dürfen
const RAUS = {
  'park-eiskiosk': ['park-eiskiosk.abholfenster', 'abholung'], 'park-hafenkneipe': ['park-hafenkneipe.abholfenster', 'abholung'], 'park-kapitaenskajuete': ['park-kapitaenskajuete.abholfenster', 'abholung'],
  'park-markthalle': ['park-markthalle.abholung', 'abholung'], 'park-leuchtturm': ['park-leuchtturm.wartebereich', 'schlange'], 'park-leuchtturm-og1': ['park-leuchtturm.wartebereich', 'schlange'],
  'park-schmugglergrotte': ['park-schmugglergrotte.wartebereich', 'schlange'], 'park-polarhotel': ['park-polarhotel.empfang', 'treff'], 'park-hafenhotel': ['park-hafenhotel.lobby', 'treff'],
  ...Object.fromEntries([1, 2, 3].map(n => [`park-polarhotel-og${n}`, [`park-polarhotel-og${n}.deckhalle`, 'treff']])),
  ...Object.fromEntries([1, 2, 3, 4, 5].map(n => [`park-hafenhotel-og${n}`, [`park-hafenhotel-og${n}.halle`, 'treff']])),
};

// Dienst: Name, Hemd, Hand, dann je [was er tut, Gruß an den Chef, Antwort] für den Betrieb und für die Stunden danach
const D = (name, hemd, hand, tag, nacht, look = {}) => ({ name, look: { hemd, hand, ...look }, tag, nacht });
const KOCH = D('Küchenkraft', '#FFFFFF', 'teller', ['steht am Herd', 'Chef. Vorsicht, heiß.', 'Vorn wollen sie es schnell, hinten dauert es. Dazwischen stehe ich.'],
  ['schrubbt den Herd', 'Chef. Die Küche ist zu, der Herd ist sauber.', 'Nachts wird hier nicht gekocht. Nachts wird geschrubbt.'], { hut: 'kappe' });
const EIS = D('Eisverkäufer', '#FFFFFF', 'eis', ['füllt die Eiswannen auf', 'Chef. Vorsicht, kalt.', 'Alle fragen nach der Sorte, die gerade aus ist. Dann nehmen sie Vanille.'],
  ['wischt die Eistheke', 'Chef. Das Eis schläft. Bei minus achtzehn.', 'Die Kühlung läuft die ganze Nacht. Einer muss danebenstehen und zuhören.'], { hut: 'kappe' });
const SPUELE = D('Spülkraft', '#3FC1B0', 'teller', ['spült', 'Chef. Der Boden ist nass.', 'Vorn kommt es leer zurück. Das ist das beste Lob.'],
  ['poliert Gläser', 'Chef. Der Boden ist nass.', 'Nachts kommen die Töpfe dran, die tagsüber keiner gewesen sein will.']);
const WAESCHE = zimmer => D('Wäschekraft', '#F4EFE4', 'handtuch', ['legt Handtücher zusammen', 'Chef. Handtücher sind da.', `${zimmer} Zimmer, zwei Handtücher je Nase. Rechnen Sie nicht, ich habe es getan.`],
  ['legt Laken zusammen', 'Chef. Die Laken für morgen liegen.', 'Nachts ist das Haus still. Nur die Wäsche wird nicht weniger.']);
const ZIMMER = gemacht => D('Etagenservice', '#28282F', 'tuete', ['richtet den Putzwagen', `Chef. ${gemacht}`, 'Die meisten vergessen Ladekabel. Einer vergisst jedes Jahr die Schwiegermutter.'],
  ['füllt den Putzwagen auf', 'Leise, Chef. Auf dem Flur schlafen sie.', 'Nachts wollen sie Kissen. Immer noch eins. Keiner weiß, wofür.']);
const TECHNIK = D('Haustechnik', '#2F6FB0', 'klemmbrett', ['liest den Druck ab', 'Chef. Druck steht, alles dicht.', 'Wenn keiner an die Heizung denkt, habe ich meine Arbeit gemacht.'],
  ['liest den Druck ab', 'Chef. Druck steht, alles dicht.', 'Nachts hört man jedes Rohr. Eins davon meint es ernst.'], { hut: 'kappe' });
const BUERO = D('Bürokraft', '#E8E0D0', 'buch', ['schreibt', 'Herr Direktor. Alles abgelegt.', 'Ich schreibe auf, was war. Was wird, schreiben andere auf.'],
  ['schreibt', 'Herr Direktor. Sie sind noch wach. Ich auch.', 'Nachts ruft keiner an. Darum wird nachts etwas fertig.'], { brille: true });
const LAGER = D('Lagerkraft', '#F2994A', 'klemmbrett', ['zählt Kisten', 'Chef. Fehlt nichts. Fast nichts.', 'Was hier nicht auf der Liste steht, gibt es nicht. Auch wenn man darüber stolpert.'],
  ['zählt Kisten', 'Chef. Fehlt nichts. Fast nichts.', 'Nachts zähle ich nach. Morgens stimmt es wieder nicht.']);
const PAUSE = D('Pausenkraft', '#7FB069', 'zeitung', ['hat Pause', 'Ich habe Pause, Chef. Noch vier Minuten.', 'Vier Minuten. Danach bin ich wieder freundlich.'],
  ['hat Pause', 'Ich habe Pause, Chef. Noch vier Minuten.', 'Nachts ist die Pause genauso kurz. Sie kommt einem nur länger vor.']);
const DIENST = { eis: EIS, koch: KOCH, ausgabe: KOCH, abholung: KOCH, spuelkueche: SPUELE, spueler: SPUELE, waesche: WAESCHE('Hundertfünfzig'), technik: TECHNIK, hausmeister: TECHNIK,
  ...Object.fromEntries(['etagenservice', 'putzkolonne', 'zimmer', 'hausdame'].map(r => [r, ZIMMER('Ihre Suite ist gemacht.')])),
  direktion: BUERO, buchhaltung: BUERO, rezeption: BUERO, nachtportier: BUERO, fundbuero: BUERO, funker: BUERO, lager: LAGER, pause: PAUSE, umkleide: PAUSE };
// Das Polarhotel hat achtzig Zimmer, und die Suite der Eigentümer liegt im Hafenhotel
const POLAR = { waesche: WAESCHE('Achtzig'), zimmer: ZIMMER('Das Deck ist gemacht.') };
const dienst = (karte, rolle) => (karte.startsWith('park-polarhotel') && POLAR[rolle]) || DIENST[rolle];
const POSTEN = { // Stellen „posten“ heißen nach ihrem Haus
  'park-schmugglergrotte': D('Kulissenwart', '#28282F', 'klemmbrett', ['passt auf, dass keiner durchs Bild läuft', 'Leise, Chef. Gleich kommt ein Boot.', 'Von vorn ist das eine Schmugglerhöhle. Von hier ist es Sperrholz und Feierabend nach dem letzten Boot.'],
    ['sieht nach den Kulissen', 'Chef. Die Boote liegen fest, hier fährt keins mehr.', 'Mit dem letzten Gast gehen die Schmuggler aus. Dann ist es nur noch Sperrholz und ich.'], { hut: 'kappe' }),
  'park-leuchtturm': D('Leuchtturmwärter', '#2B4C7E', 'schluessel', ['steht an der Wendeltreppe', 'Die Treppe ist frei, Chef.', 'Oben brennt das Feuer. Hinauf geht nur, wer einen Schlüssel hat.'],
    ['steht an der Wendeltreppe', 'Die Treppe ist frei, Chef. Aber dunkel.', 'Unten ist zu. Oben brennt das Feuer weiter, das kennt keine Öffnungszeiten.'], { hut: 'kappe' }),
  'park-leuchtturm-og1': D('Leuchtturmwärter', '#2B4C7E', 'handtuch', ['putzt die Linse', 'Nicht hineinsehen, Chef.', 'Einmal am Tag putzen. Das Licht findet jeden Fingerabdruck.'],
    ['sieht nach dem Feuer', 'Nicht hineinsehen, Chef.', 'Einmal herum, dann von vorn. Mehr macht ein Leuchtturm nachts nicht.'], { hut: 'kappe' }),
  'park-polarhotel': D('Stationshelfer', '#D9542B', 'koffer', ['schiebt Vorräte', 'Chef. Der Flur ist geräumt.', 'Offiziell ist das eine Forschungsstation. Geforscht wird vor allem nach dem Frühstück.'],
    ['schiebt Vorräte', 'Chef. Der Flur ist geräumt.', 'Nachts kommt das Frühstück an. Es weiß nur noch keiner.']),
  'park-hafenhotel': D('Hausdiener', '#7A1F2B', 'tablett', ['trägt etwas von hier nach dort', 'Herr Direktor.', 'Vorn ist das Haus von achtzehnhundertirgendwas. Hier hinten ist es von Dienstag.'],
    ['sieht nach, ob die Türen zu sind', 'Herr Direktor. Alles ruhig.', 'Nachts trage ich nichts. Nachts trage ich Verantwortung.'], { hut: 'kappe' }),
};
// Betrieb: Der Park hat von neun bis acht offen (und wandert mit: anker), Hotels und Kapitänskajüte haben bis elf zu tun. Danach gelten die Sätze der Nacht
const HAUS = /hotel|kapitaenskajuete/, offen = karte => (HAUS.test(karte) ? ['06:00', '23:00'] : ['09:00', '20:00']);
export const ABLOESUNG = '18:00';

// [Ort, Merkmal der Stelle, Zahl, Dienst]: „kapitaen-sturmwind“ ist die Stelle des Kapitäns, kein Posten
const PLAETZE = ZU.flatMap(([ort, o]) => {
  const l = o.spots?.personal || [], n = l.filter(p => p[2] === 'posten').length, erste = l.find(p => DIENST[p[2]]);
  return [...(erste ? [[ort, erste[2], 1, dienst(o.map, erste[2])]] : []), ...(n ? [[ort, 'posten', n, POSTEN[o.map]]] : [])];
});
const figur = (id, ort, n, Q, auf, tag) => ({ id, n, name: Q.name, nachts: true, tags: ['personal', 'posten'], look: Q.look, versatz: 0, tag, ...(!HAUS.test(ORTE[ort].map) && { anker: PARKTAG }),
  nah: [[{ zeit: auf }, Q.tag], [{ nicht: { zeit: auf } }, Q.nacht]].map(([wann, l]) => ({ r: 3, wenn: { hat: 'generalschluessel', ...wann }, sagt: l[1] })), rede: [{ wenn: { zeit: auf }, sagt: Q.tag[2] }, { sagt: Q.nacht[2] }] });
export const figuren = PLAETZE.flatMap(([ort, was, n, Q]) => {
  const id = `posten-${ort.slice(5).replace('.', '-')}${was === 'posten' ? '-p' : ''}`, auf = offen(ORTE[ort].map), da = { ort, platz: 'personal', was }, tags = { ...da, tut: Q.tag[0] }, nachts = { ...da, tut: Q.nacht[0] };
  // Ablösung auf die Minute: Der Nachtdienst steht da, wo der Tagdienst eben noch stand. So ist kein Posten leer und keiner doppelt besetzt
  return [figur(id, ort, n, Q, auf, [{ von: '05:30', ...nachts }, { von: auf[0], ...tags }, { von: ABLOESUNG, weg: true }]),
    figur(`${id}-nacht`, ort, n, Q, auf, [{ von: '05:30', weg: true }, { von: ABLOESUNG, ...tags }, { von: auf[1], ...nachts }])];
});
export const wachen = [...new Set(ZU.map(([, o]) => o.map))].map(karte => {
  const [ort, platz] = RAUS[karte], raus = { versetze: { ort, platz } };
  return { id: `posten-${karte.slice(5)}`, name: 'Nur für Personal', tags: ['posten'], orte: ZU.filter(([, o]) => o.map === karte).map(([k]) => k), ausser: { hat: 'generalschluessel' }, r: 9, frist: 1, pause: 5,
    ruft: 'Halt. Da dürft ihr nicht hinein.',
    folge: { rede: [{ sagt: 'Hier darf nur das Personal hinein. Kommt, ich bringe euch hinaus.', wahl: [{ text: 'Schon gut.', wirkung: raus }, { text: 'Wir suchen die Toilette.', sagt: 'Die suchen hier alle. Draußen, den Schildern nach.', wirkung: raus }] }] } };
});
