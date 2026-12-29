// Park-Welt, Paket „bekannte“: Stefan und seine Eltern, die Rubberts, haben Jahreskarten und stehen überall zuerst an: Einer steht schon beim nächsten Fahrgeschäft vorn, während Stefan
// am vorigen den Schoßbügel als Trainingsgerät benutzt. Projektregel: Stefan redet nie darüber, wie Viktor daherkommt.
import { plan, figur, bild, bilder, SCHOEN, TSCHUESS, leitung, preis, zahl, teurer, billiger, stoert } from './hilfe.js';
import { schlange, offen } from '../simwelt.js';
import { wirke } from '../../ibiza/kern.js';
import { Z } from './fuehrung.js';

export const ST = 'bekannte-stefan', VA = 'bekannte-vater', MU = 'bekannte-mutter';
const BAHNEN = [['bahnen-dive', 'park.warte-dive', '„Der Sturz der Maschine“'], ['bahnen-mlc', 'park.warte-mlc', '„Volldampf“'], ['bahnen-inka', 'park.inka-station', '„Die Rache der Inka“'], ['bahnen-familie', 'park.familien-station', 'Die Familienachterbahn'],
  ['bahnen-schweber', 'park.schweber-station', '„Der Dschungel-Schweber“'], ['bahnen-rafting', 'park.rafting-station', '„Sturmbucht“'], ['bahnen-turm', 'park.leuchtturm', 'Der „Leuchtturm der Winde“']];
// Wo ist es gerade am leersten? Aus der Simulation, nur was fährt: { ort, name, min } oder null
export const leerste = k => BAHNEN.map(([id, ort, name]) => ({ ort, name, min: offen(k, id)?.offen ? schlange(k, id)?.minuten : null })).filter(q => Number.isFinite(q.min)).sort((a, b) => a.min - b.min)[0] || null;

const AM_BUEGEL = ['trainiert am Bügel von „Der Sturz der Maschine“', 'macht am Bügel von „Volldampf“ den zweiten Satz', 'zieht am Bügel von „Die Rache der Inka“ den dritten Satz'];
const VORN = ['steht als Erster vor dem Tor', 'steht ganz vorn bei „Der Sturz der Maschine“', 'steht ganz vorn bei „Volldampf“', 'steht ganz vorn bei „Die Rache der Inka“'];
const stefanWahl = [
  { text: 'Lass mich auch mal an den Bügel.', wenn: { tut: AM_BUEGEL, heute: { 'bekannte-buegel': { bis: 1 } } }, sagt: 'Neunzig Sekunden. Er drückt runter, du drückst hoch. Der Computer denkt, da sitzt einer mit Bauch. Los.', tun: { aktivitaet: 'bekannte-buegel' } },
  { text: 'Wo ist es gerade am leersten?', wenn: k => !!leerste(k), sagt: k => { const q = leerste(k); return `${q.name}. ${q.min < 1 ? 'Da steht keiner' : `${zahl(q.min)} Minuten`}. Papa steht da gleich vorn, aber hinter Papa ist noch was frei.`; }, wirkung: k => { const q = leerste(k); if (q) wirke({ flag: { 'ziel-ort': q.ort } }, k); }, wahl: [{ text: 'Dann mal los.', wirkung: k => { const o = k.s.flags['ziel-ort']; if (o) wirke({ reise: o }, k); } }, { text: 'Danke.' }] },
  { text: 'Darf ich vor?', wenn: { tut: VORN, einmal: 'bekannte-vor' }, chance: { kunst: 'ausdauer', basis: 0.35, zustand: { 'bekannte-buegelfest': 0.4 } }, wirkung: { einmal: 'bekannte-vor' }, gut: { sagt: 'Eine Schlange ist ein Kollektiv. Du bist jetzt drin. Vorn stehen wir trotzdem zusammen.', wirkung: { laune: 5, ruf: { familie: 1 }, sammle: { 'bekannte-album': 'bekannte-a-platz' }, tagebuch: 'Vor Stefan gestanden. Also neben. Er zählt das als vor.' } },
    schlecht: { sagt: 'Vor? Ich steh hier seit Viertel nach acht. Das ist erarbeitet. Mach zehn Kniebeugen, dann reden wir.', wirkung: { laune: -1 } } },
  { text: 'Fährst du auch mal mit?', sagt: ['Fahren? Fahren kann jeder. Ich steig ein, drück den Bügel, steig aus. Das Fahren ist die Pause zwischen den Sätzen.', 'Einmal. Bei „Volldampf“. Vier Komma was g. Ich hab gegengehalten.'] },
  TSCHUESS,
];
const buegel = { ansicht: 'buegel', bewegt: 'wippt' };
const stefan = figur({
  id: ST, name: 'Stefan', bild: bild('stefan'), bilder: bilder('stefan-sitzt', 'stefan-buegel', 'stefan-kaffee'), zeigName: true, tags: ['stefan'], wahl: stefanWahl, sonst: 'Haltung. Im Februar erst recht.',
  tag: plan([
    ['05:30', { weg: true }],
    ['08:00', { ort: 'park.tor', at: [280, 389], als: { ansicht: 'kaffee' }, tut: VORN[0], spruch: ['Um neun macht das Tor auf. Um acht steh ich. Der frühe Vogel kriegt den kalten Bügel.', 'Jahreskarte, Butterkaffee, erste Reihe. Mehr braucht der Mensch nicht. Mehr hat er meistens auch nicht.'] }],
    ['09:00', { ort: 'park.warte-dive', platz: 'schlange', nr: 0, tut: VORN[1], spruch: ['Hinter mir sind vierzig Leute. Vor mir ist ein Bügel. Ich hab mich entschieden.', 'Neunzig Grad geht der runter. Senkrecht. Ich geh ja nur zum Drücken hin.'] }],
    ['09:45', { ort: 'park-giesshalle.einstieg', platz: 'einstieg', nr: 0, als: buegel, tut: AM_BUEGEL[0], spruch: ['Neunzig Sekunden gegen den Bügel. Hydraulik. Die gibt nicht nach. Endlich ein ehrlicher Gegner.', 'Die Dame sagt, ich soll loslassen. Ich sage: noch elf Sekunden.', 'Kieser mit Aussicht. Und die Maschine gehört sogar der Familie. Also fast dem Volk.'] }],
    ['11:45', { ort: 'park.warte-mlc', platz: 'schlange', nr: 0, tut: VORN[2], spruch: ['Papa hat seit neun hier gestanden. Jetzt steh ich. Das nennt man Schichtarbeit.', 'Der Schornstein qualmt, die Kolben laufen. Hier wird noch gearbeitet. Schöne Kulisse.'] }],
    ['12:40', { ort: 'park-turbinenhalle.bahnsteig', platz: 'einstieg', nr: 0, als: buegel, tut: AM_BUEGEL[1], spruch: ['Satz zwei. Andere Bahn, anderer Winkel. Der hier geht mehr auf die Schultern.', 'Die Bahn heißt „Volldampf“. Ich auch.'] }],
    ['14:15', { ort: 'park-kesselhaus.gastraum', platz: 'sitz', nr: 30, als: { ansicht: 'sitzt' }, tut: 'isst im Kesselhaus zwölf Eier', spruch: ['Zwölf Eier, kein Brot. Der Kollege an der Ausgabe nickt nur noch. Wir verstehen uns.', 'Mama hat Stullen dabei. Ich ess den Belag. Das Brot kriegt Papa.'] }],
    ['15:20', { ort: 'park.inka-station', platz: 'schlange', nr: 0, tut: VORN[3], spruch: ['Das Kissen hat seit neun gestanden. Jetzt lös ich es ab. Wir sind wie ein Staffellauf. Nur im Stehen.', 'Der Wagen da macht siebenundsiebzig Sachen. Ich mach siebenundsiebzig Kilo. Extra.'] }],
    ['16:15', { ort: 'park-inka-station.einstieg', platz: 'einstieg', nr: 0, als: buegel, tut: AM_BUEGEL[2], spruch: ['Dritter Satz. Danach zittern die Arme. Das ist das Zeichen, dass man noch welche hat.', 'Der Bügel ist aus Stahl, ich bin aus Eiern. Mal sehen.'] }],
    ['17:45', { ort: 'park.tempelplatz', platz: 'sitz', nr: 3, als: { ansicht: 'sitzt' }, tut: 'dehnt sich am Tempelplatz', spruch: ['Dehnen. Die da stehen an, ich sitz schon. So verteilt sich das.', 'Der Mann mit dem Schild wollte mir ein Paket verkaufen. Ich hab gesagt: Genosse, das ist Vertrieb ohne Ware. Er war gerührt.'] }],
    ['18:40', { ort: 'park.hafenbecken', at: [181, 217], als: { ansicht: 'kaffee' }, tut: 'wartet auf der anderen Seite vom Hafen auf die Abendshow', spruch: ['Von hier sieht man die Fontänen von hinten. Von hinten sieht man die Arbeit.', k => (k.l.wetter.schoen ? 'Drüben hat eine Dame eine ganze Reihe Stühle belegt. Mama hat Respekt. Mama hat sonst vor nichts Respekt.' : 'Bei Regen sitzen alle drinnen. Ich steh. Das bisschen Wasser hat auch keiner bestellt.')] }],
    ['19:50', { ort: 'park.tor', als: { ansicht: 'kaffee' }, tut: 'geht als Letzter', spruch: ['Erster rein, Letzter raus. Das ist keine Jahreskarte, das ist eine Anstellung.', 'Morgen wieder. Um acht. Bring Butter mit.'] }],
    ['20:45', { weg: true }],
  ], [
    { ab: '09:00', bis: '19:50', ort: 'park.verteilerplatz', als: { ansicht: 'kaffee' }, wenn: { ereignis: 'sicherheit-raeumung' }, tut: 'steht bei der Räumung auch vorn', spruch: ['Alle raus? Ich war zuerst draußen. Falls einer fragt.', 'So stelle ich mir das vor: alle auf einem Platz, keiner zahlt.'] },
  ]),
  vorweg: [
    { wenn: { zaehler: { 'bekannte-buegel': 3 } }, einmal: 'immer', sagt: 'Dreimal neunzig Sekunden. Der Bügel kennt dich jetzt. Hier, von mir. Das ist kein Geld, das ist Anerkennung. In Sats.', wirkung: { sats: 240, ruf: { familie: 2 }, sammle: { 'bekannte-album': 'bekannte-a-buegel' } }, wahl: stefanWahl },
    { wenn: stoert('stillstand', 'gewitter'), einmal: 'tag', sagt: 'Alles steht? Dann ist der Bügel ja frei. Den ganzen Nachmittag. Das nenn ich mal Betriebsratszeit.', wahl: stefanWahl },
    { wenn: teurer('jahreskarte'), einmal: 'tag', sagt: k => `Die Jahreskarte kostet jetzt ${zahl(preis(k, 'jahreskarte'))} Euro? Christian! Das ist der Mindestlohn von hinten gerechnet!`, wahl: stefanWahl },
  ],
  nah: [{ wenn: { zustand: 'bekannte-buegelfest' }, sagt: 'Man sieht es. Von der Seite.' }, { r: 2.5, sagt: ['Brust raus. Du stehst wie ein Fragezeichen.', 'Neunzig Sekunden. Alles darunter ist Kino.'] }],
  plausch: [['Wie lange stehst du schon?', 'Seit neun.', 'Heute?'], ['Junge, iss eine Stulle.', 'Ohne Brot, Mama.', 'Dann ist es keine Stulle.'], { wenn: { eins: ['park-giesshalle.einstieg', 'park-turbinenhalle.bahnsteig', 'park-inka-station.einstieg'].map(bei => ({ bei })) }, zeilen: ['Bitte den Bügel loslassen.', 'Noch acht.', 'Bitte JETZT.', 'Sieben.'] }],
});

// ---------- Vater und Mutter Rubbert: einer steht immer schon ----------
const rechnung = k => { const n = 31 + Z(k).tage, e = leitung(k)?.listenpreise?.jahreskarte ?? 150, p = e / n; return `Jahreskarte, ${zahl(e)} Euro. Heute sind wir zum ${n}. Mal da. Macht ${p.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Euro am Tag. Morgen wird es noch billiger.`; };
const vaterWahl = [
  { text: 'Lohnt sich die Jahreskarte?', sagt: rechnung },
  { text: 'Warum stehen Sie hier allein?', sagt: 'Ich steh für drei. Wenn Stefan kommt, geh ich zum Nächsten. Mutter steht schon beim Übernächsten. Wir haben einen Plan. Laminiert.' },
  { text: 'Die Karte ist billiger geworden.', wenn: [billiger('jahreskarte'), { einmal: 'bekannte-differenz' }], sagt: 'Billiger? JETZT? Ich will die Differenz. Für drei.', wahl: [
    { text: 'Hier. Und einen schönen Tag.', kostet: { sats: 120 }, zeige: 'immer', pleite: 'So viel habt ihr nicht dabei.', sagt: 'Bar? Ohne Antrag? … Mutter, das glaubst du nicht. Mutter!', wirkung: { einmal: 'bekannte-differenz', ruf: { gaeste: 3, familie: 1 }, laune: 3, tagebuch: 'Vater Rubbert die Differenz gezahlt. Er hat sie gezählt, gefaltet und gelächelt.' } },
    { text: 'Gekauft ist gekauft.', sagt: 'Das merk ich mir. Ich komm wieder. Morgen. Und übermorgen. Ich hab ja die Karte.', wirkung: { einmal: 'bekannte-differenz', ruf: { gaeste: -2 } } }] },
  TSCHUESS,
];
const vater = figur({
  id: VA, name: 'Vater Rubbert', bild: bild('vater'), bilder: bilder('vater-sitzt'), zeigName: true, tags: ['rubbert'], wahl: vaterWahl, sonst: 'Hinten anstellen, bitte. Hinter uns.',
  tag: plan([
    ['05:30', { weg: true }],
    ['08:00', { ort: 'park.kassen', platz: 'schlange', nr: 0, tut: 'steht vor der Kasse, obwohl er eine Jahreskarte hat', spruch: ['Ich brauch keine Karte. Ich steh hier, weil hier eine Schlange ist.', 'Vorn ist vorn. Wofür, sieht man dann.'] }],
    ['09:00', { ort: 'park.warte-mlc', platz: 'schlange', nr: 0, tut: 'hält bei „Volldampf“ den Platz für Stefan', spruch: ['Der Junge kommt um zwölf. Bis dahin bin ich er.', 'In der Kanne ist Kaffee. Butter ist auch drin. Frag nicht. Es ist sein Wunsch.'] }],
    ['11:45', { ort: 'park.rafting-station', platz: 'schlange', nr: 0, tut: 'steht bei „Sturmbucht“ vorn und will nicht nass werden', spruch: ['Da wird man nass. Im Februar. Ich steh hier nur, damit sonst keiner vorn steht.', 'Fünfzehn Grad hat das Wasser. Sagt die Tafel. Ich hab den Finger reingehalten. Der sagt was anderes.', 'Ich fahr das nicht. Mir wird schon beim Parken schlecht.'] }],
    ['14:15', { ort: 'park-kesselhaus.gastraum', platz: 'sitz', nr: 32, als: { ansicht: 'sitzt' }, tut: 'isst im Kesselhaus das Brot von allen dreien', spruch: ['Stefan isst den Belag. Ich ess, was übrig ist. Das nennt man Ehe. Und Kind.', 'Wir haben den Mann gefragt, ob man hier eigene Stullen essen darf. Er sagt, so was hat ihn noch keiner gefragt. Die anderen machen es einfach nicht.'] }],
    ['15:20', { ort: 'park.polarhalle', platz: 'schlange', nr: 0, tut: 'steht ganz vorn vor der Polarhalle', spruch: ['Drinnen ist Winter. Draußen auch. Aber drinnen ist er überdacht.', 'Hinter mir hat einer gefragt, ob ich vorgehe. Ich hab gesagt: Ich bin schon vorn.'] }],
    ['17:10', { ort: 'park-hafenkneipe.gastraum', platz: 'sitz', nr: 0, als: { ansicht: 'sitzt' }, tut: 'packt in der Hafenkneipe seine Stulle aus', spruch: ['Wir haben ein Wasser bestellt. Drei Strohhalme. Die Stullen sind von zu Hause.', 'Seit 1998 essen wir überall unsere eigenen Stullen. Hinausgeworfen hat uns noch keiner. Zweimal gebeten.'] }],
    ['18:40', { ort: 'park.hafenbecken', at: [185, 173], wenn: SCHOEN, tut: 'steht am Hafen für die Abendshow an', spruch: ['Es gibt gar keine Schlange. Noch nicht. Jetzt gibt es eine.', 'Gleich geht das Licht aus. Dann gibt es Kaffee.'] }],
    ['19:50', { ort: 'park.kassen', als: { ansicht: 'sitzt' }, platz: 'schlange', nr: 0, tut: 'steht schon für morgen an', spruch: ['Morgen um neun. Ich steh nur mal Probe.', 'Der Weg nach Hause ist zwölf Minuten. Dafür stell ich mich nicht extra um.'] }],
    ['20:45', { weg: true }],
  ]),
  vorweg: [
    { wenn: teurer('jahreskarte'), einmal: 'tag', sagt: k => `Die Jahreskarte kostet jetzt ${zahl(preis(k, 'jahreskarte'))}? Wir haben noch zum alten Preis. ZUM ALTEN PREIS! Mutter! Wir haben Geld verdient!`, wirkung: { laune: 3 }, wahl: vaterWahl },
    { wenn: stoert('gewitter'), einmal: 'tag', sagt: 'Gewitter. Alles steht. Wir auch. Wenn es weitergeht, stehen wir vorn. So muss man das sehen.', wahl: vaterWahl },
  ],
  nah: [{ r: 2.5, sagt: ['Hinten ist hinten!', 'Wir waren zuerst da. Immer.'] }],
  plausch: [['Seit wann stehen Sie hier?', 'Seit wann haben Sie auf?'], ['Ist das hier das Ende der Schlange?', 'Nein. Der Anfang.', 'Und wo ist das Ende?', 'Das interessiert uns nicht.']],
});
const KISSEN = { form: 'handtuch', farbe: '#B03B2B', name: 'Sitzkissen der Rubberts', nimm: { knopf: 'Einstecken', sagt: 'Rot-weiß kariert. Auf der Rückseite steht: RUBBERT, PLATZ 1.', wirkung: { gib: { 'bekannte-kissen': 1 }, merkeBei: { [MU]: { weg: 1 } }, ruf: { gaeste: -1 }, tagebuch: 'Das Sitzkissen der Rubberts eingesteckt. Es war noch warm.' } } };
const mutterWahl = [
  { text: 'Ist das Ihr Kissen?', wenn: { hat: 'bekannte-kissen' }, kostet: { 'bekannte-kissen': 1 }, sagt: 'Mein Kissen! Seit 1998 liegt das vorn. Einmal hat es allein eine ganze Seebrücke freigehalten. Hier, eine Stulle. Mit Belag. Den kriegt sonst nur Stefan.', wirkung: { merke: { weg: 0, zurueck: '+1' }, gib: { 'bekannte-stulle': 1 }, ruf: { gaeste: 2, familie: 1 }, laune: 3 } },
  { text: 'Wie schaffen Sie das, immer vorn?', sagt: ['Kissen hinlegen, freundlich gucken, nicht bewegen. Mehr ist es nicht.', 'Eine Frau mit Kissen fragt keiner. Eine Frau ohne Kissen hat Pech.'] },
  TSCHUESS,
];
const mutter = figur({
  id: MU, name: 'Mutter Rubbert', bild: bild('mutter'), bilder: bilder('mutter-sitzt'), zeigName: true, tags: ['rubbert'], wahl: mutterWahl, sonst: 'Da liegt schon was. Von uns.',
  tag: plan([
    ['05:30', { weg: true }],
    ['08:00', { ort: 'park.kassen', platz: 'schlange', nr: 1, tut: 'legt vor der Kasse ein Kissen hin', spruch: ['Falls einer fragt: Da sitzt schon jemand. Ich. Gleich.', 'Vater steht, ich lege. So kommt jeder zu seinem Recht.'] }],
    ['09:00', { ort: 'park.inka-station', platz: 'schlange', nr: 0, tut: 'hat bei „Die Rache der Inka“ schon das Kissen liegen', spruch: ['Der Junge fährt hier erst um vier. Das Kissen weiß das.', 'Ich strick solange. Der wievielte Schal das ist, sag ich nicht.'], legt: { ...KISSEN, bis: '15:20' } }],
    ['11:40', { ort: 'park.schweber-station', platz: 'schlange', nr: 0, tut: 'steht beim „Dschungel-Schweber“ vor allen Kindern', spruch: ['Hinter mir ist eine Schulklasse. Die sind klein. Die sehen auch von hinten.', 'Der Schwebesitz ist weich. Endlich mal ein Fahrgeschäft mit Verstand.'] }],
    ['14:15', { ort: 'park-kesselhaus.gastraum', platz: 'sitz', nr: 31, als: { ansicht: 'sitzt' }, tut: 'schmiert im Kesselhaus Stullen für drei', spruch: ['Die Teller hier sind gut. Da passen unsere Stullen drauf.', 'Stefan isst nur die Eier. Vater isst nur das Brot. Ich ess die Gurke.'] }],
    ['15:25', { ort: 'park.familien-station', platz: 'schlange', nr: 0, tut: 'steht bei der Familienachterbahn ganz vorn', spruch: ['Familienachterbahn. Wir sind eine Familie. Also ist das unsere.', 'Einmal bin ich gefahren. Ich hab die ganze Zeit an die Herdplatte gedacht.'] }],
    ['17:10', { ort: 'park-hafenkneipe.gastraum', platz: 'sitz', nr: 1, als: { ansicht: 'sitzt' }, tut: 'hält in der Hafenkneipe drei Stühle frei', spruch: ['Der hier ist für Stefan. Der da ist für die Kanne. Und der ist, damit keiner fragt.', 'Fensterplatz. Seit fünf Uhr. Die Show ist um halb acht. Man muss planen.'] }],
    ['18:40', { ort: 'park.hafenbecken', at: [182, 173], haltung: 'sitzt', wenn: SCHOEN, als: { ansicht: 'sitzt' }, tut: 'sitzt am Hafen in der Reihe hinter Maita', spruch: ['Die Dame da vorn hat eine ganze Reihe Stühle. Eine REIHE! Ich hab heute was gelernt.', 'Erste Reihe war weg. Um halb sechs! Mit wem haben wir es hier zu tun?'] }],
    ['19:50', { ort: 'park.kassen', platz: 'schlange', nr: 1, tut: 'legt das Kissen für morgen hin', spruch: ['Das bleibt liegen. Über Nacht. Es kennt das.', 'Bis morgen. Wir sind die Ersten. Das ist keine Drohung.'] }],
    ['20:45', { weg: true }],
  ]),
  vorweg: [
    { wenn: { merk: { weg: 1 }, nicht: { hat: 'bekannte-kissen' } }, einmal: 'tag', sagt: 'Unser Kissen ist weg. Rot, kariert, Platz eins. Seit 1998. Wer macht so was? Vater hat sich eine Stunde hingelegt, damit der Platz nicht leer ist.', wahl: mutterWahl },
    { wenn: { merk: { weg: 1 } }, einmal: 'tag', sagt: 'Unser Kissen ist weg. Rot, kariert. Sie haben da was unter dem Arm. Was ist das?', wahl: mutterWahl },
    { wenn: k => Z(k).tage >= 2, einmal: 'immer', sagt: 'Ich hab gestern mit der Dame von den sechs Stühlen gesprochen. Sie nimmt Taschen. Taschen! Seit heute hab ich zwei Kissen.', wahl: mutterWahl },
  ],
  nah: [{ r: 2.5, sagt: ['Da liegt schon ein Kissen!', 'Hinter Vater ist noch frei.'] }],
  plausch: [['Haben Sie den Platz reserviert?', 'Das Kissen hat reserviert.'], ['Ich hab die Stullen vergessen.', 'Welche?', 'Keine. Ich wollte nur mal sehen, wie du guckst.']],
});
export const RUBBERTS = [stefan, vater, mutter];
export const rubbertAkt = {
  'bekannte-buegel': { form: 'dauer', name: 'Neunzig Sekunden am Bügel', text: 'Der Bügel drückt nach unten, du nach oben. Stefan zählt. Er zählt langsam.', haltung: 'steht', min: 10, sek: 8, fertig: 'Neunzig. Langsam loslassen. Langsam!', wirkt: { satt: -30, erholung: -40 },
    ende: [{ wirkung: { zaehle: 'bekannte-buegel', laune: 6, ruf: { familie: 1 }, zustand: { 'bekannte-buegelfest': 180 }, tagebuch: 'Mit Stefan am Schoßbügel trainiert. Der Bügel hat nicht nachgegeben. Wir auch nicht.' } }], abbruch: { laune: -3, sagt: 'Stefan: „Achtundachtzig ist auch eine Zahl. Aber keine gute.“' } },
};
export const rubbertDinge = { 'bekannte-kissen': { name: 'Sitzkissen der Rubberts', text: 'Rot-weiß kariert. Hinten steht: RUBBERT, PLATZ 1.', stapel: 1, bild: bild('kissen') } };
export const rubbertZustaende = { 'bekannte-buegelfest': { name: 'Bügelfest', art: 'gut', tempo: 1.08, erklaert: 'Frisch von Stefans Training am Schoßbügel. Ihr steht gerader, lauft ein bisschen schneller, und Stefan lässt euch eher vor.' } };
