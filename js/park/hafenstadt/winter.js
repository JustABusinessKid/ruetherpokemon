// Park-Welt, Paket „hafenstadt“: Wintertraum. Steht der Merker eigentuemer-jahreszeit auf 'winter' (auch 'wintertraum'), liegt die Hafenstadt im Schnee, auf dem Hansaplatz steht der Baum, und von 14 bis 22 Uhr ist
// Weihnachtsmarkt: drei Buden, Heizpilze, Tassen mit Pfand. Gezeichnet in ../bild/hafenstadt-winter.js. Bezahlt wird über den Eigentümerzettel (Karten mit zettel).
import { H, WINTER, MARKT, WMARKT, an, w } from './hilfe.js';

export const MERKER = 'eigentuemer-jahreszeit', winter = s => /^winter/i.test(String(s?.flags?.[MERKER] ?? ''));
export const BUDEN = [{ id: 'glueh', at: [167.6, 114], wer: [169, 113] }, { id: 'marone', at: [180.5, 110.8], wer: [182, 110] }, { id: 'kerze', at: [176.5, 118.6], wer: [178, 118] }], BAUM = [175, 113.2], PILZE = [[171, 115.6], [179, 113.4], [173.6, 118]];
const im = { karte: 'park' }, OFFEN = { ereignis: WMARKT };
export const ereignisse = [
  { id: WINTER, name: 'Wintertraum am Hafen', tage: [], dauer: 1410, ort: 'park.hansaplatz', sperrt: { grund: 'Wintertraum', ereignisse: [MARKT] } },
  { id: WMARKT, name: 'Weihnachtsmarkt auf dem Hansaplatz', um: '14:00', dauer: 480, ort: 'park.hansaplatz', wenn: { ereignis: WINTER }, text: 'Auf dem Hansaplatz macht der Weihnachtsmarkt auf. Es riecht bis zum Kai nach Zimt.',
    darin: [{ id: H('baum-an'), name: 'Der Baum geht an', ab: 195, dauer: 6, text: 'Auf dem Hansaplatz geht der Baum an. Alle sagen „Ooh“. Man kann nichts dagegen tun.', wirkung: { effekt: [{ art: 'jubelt', ...im, at: [175, 112], r: 14, ms: 3500 }, { art: 'steigt', ...im, at: [175, 109], was: 'stern', farbe: '#FFE08A', n: 14 }] } }] },
];
/** Merker lesen, jede Minute: an heißt den ganzen Urlaubstag an (von 05:30, damit alles, was daran hängt, sofort gilt), aus heißt gleich aus */
export function minute(k) {
  const soll = winter(k.s), ist = an(k.l, WINTER), e = k.s.eigen[WINTER];
  if (soll && !ist && !(e?.tag === k.l.tag && e.bis > k.l.min)) k.s.eigen = { ...k.s.eigen, [WINTER]: { tag: k.l.tag, von: 330, bis: 1740 } };
  else if (!soll && ist) { const { [WINTER]: _, ...rest } = k.s.eigen; k.s.eigen = rest; }
}

// Der Schalter dazu liegt bei Frau Petersen unter dem Tresen (leute.js hängt ihn an ihre Auskunft)
export const schalter = [
  { text: 'Schade, dass hier kein Schnee liegt', wenn: k => !winter(k.s), sagt: '„Der Wintertraum ging bis Januar. Die Schneekanonen stehen aber noch, und Bente wohnt praktisch in ihrer Bude.“ Sie greift unter den Tresen, zwischen die Pflaster. Klack. „So. Weihnachtsmarkt auf dem Hansaplatz, 14 bis 22 Uhr. Von mir habt ihr das nicht.“', wirkung: { flag: { [MERKER]: 'winter' }, kennt: 'park.hansaplatz', laune: 8, ton: 'glas', tagebuch: 'Frau Petersen hat den Winter eingeschaltet. Der Schalter liegt zwischen den Pflastern.' } },
  { text: 'Der Schnee kann wieder weg', wenn: k => winter(k.s), sagt: 'Klack. „Bente wird weinen“, sagt sie. „Aber sie weint auch bei Glühwein.“ Ab jetzt taut es.', wirkung: { flagWeg: MERKER } },
];
const wirt = (id, i, name, look, sagt, wahl, nah) => ({ id: H(id), name, zeigName: true, versatz: 0, tags: ['personal', 'haendler'], look, tag: [{ von: '05:30', weg: true }, { von: '13:00', ort: 'park-markthalle.stehtische', platz: 'sitz', tut: 'taut die Finger auf' }, { von: '22:00', weg: true },
  { von: '05:30', vorrang: true, wenn: OFFEN, ort: 'park.hansaplatz', at: [BUDEN[i].wer], tut: 'steht an der Bude' }], nah: [{ wenn: OFFEN, r: 3.5, einmal: 'tag', sagt: nah }],
  rede: [{ wenn: { nicht: OFFEN }, sagt: 'Die Bude macht um zwei auf. Bis dahin bin ich ein normaler Mensch.' }, { sagt, wahl }] });
export const figuren = [
  wirt('gluehwirt', 0, 'Bente vom Glühwein', { hemd: '#7A1E2E', hose: '#28282F', haar: '#C98A3C', kurz: false, hand: 'krug', handFarbe: '#B02830' }, ['Rot, heiß, viel. Nach dem dritten Becher erkennt ihr auch den Text der Lieder.', 'Weiß geht auch. Aber dann reden wir anders miteinander.'], [
    { text: 'Zeig mal die Karte.', tun: { karte: H('gluehstand') } },
    { text: 'Tasse zurückgeben', wenn: { hat: H('tasse') }, zeige: 'immer', sperre: 'Dafür bräuchtet ihr eine Tasse mit Tannenbaum.', kostet: { [H('tasse')]: 1 }, sagt: 'Drei Euro zurück. Der ehrlichste Gewinn des Tages.', wirkung: { sats: 450, laune: 2 } },
    { text: 'Christian will den Pfandpreis erhöhen', wenn: { team: 'christian' }, sagt: '„Plus 70 Prozent auf Pfand“, sagt Christian. Bente zapft weiter. „Dann bringt sie jeder zurück“, sagt sie. Er rechnet noch.', wirkung: { laune: 5 } }], 'Glühwein! Punsch! Beides warm!'),
  wirt('maronenmann', 1, 'Ulf, Maronen', { hemd: '#3A5A3E', hose: '#3A3228', haar: '#28282F', hut: 'kappe', hand: 'tuete', handFarbe: '#D8C49A' }, ['Maronen. Außen heiß, innen heißer. Wer pustet, gewinnt.', 'Die platzen, wenn man sie nicht einritzt. Ich ritze. Ich habe Zeit.'], [
    { text: 'Was gibt es?', tun: { karte: H('maronenstand') } }, { text: 'Eine fangen', chance: { basis: 0.5, zustand: { betrunken: -0.3 } }, wenn: { einmal: H('marone') }, wirkung: { einmal: H('marone') }, gut: { sagt: 'Er wirft. Ihr fangt. Mit dem Mund. Ulf legt kurz die Zange weg.', wirkung: w({ laune: 7, satt: 3 }, { effekt: { art: 'steigt', gruppe: true, was: 'stern', n: 5 } }) }, schlecht: { sagt: 'Stirn. Heiß. Ulf sagt „Oh“, aber er sagt es fröhlich.', wirkung: { laune: 1 } } }], 'Maronen! Vorsicht, die sind echt!'),
  wirt('kerzenfrau', 2, 'Mariechen, Kerzen und Sterne', { hemd: '#2F4E8C', hose: '#28282F', haar: '#D8D2C4', kurz: false, hand: 'lampe', handFarbe: '#FFD98A' }, ['Bienenwachs mit blauem Streifen. Jede brennt vier Stunden. Danach ist auch Schluss.', 'Die Sterne sind aus Treibholz. Der eine da hinten ist aus Versehen eine Krabbe.'], [
    { text: 'Zeigt mal her.', tun: { karte: H('kerzenstand') } }, { text: 'Einen Wunsch an den Baum hängen', wenn: { einmal: H('wunsch') }, sagt: k => (k.team.includes('viktor') ? 'Viktor schreibt „Wurst“. Dann denkt er nach und schreibt „mehr“ davor.' : 'Ihr schreibt etwas auf einen Holzstern. Was, bleibt zwischen euch und dem Baum.'), wirkung: { einmal: H('wunsch'), laune: 7, tagebuch: 'Einen Wunsch an den Baum auf dem Hansaplatz gehängt.' } }], 'Kerzen! Sterne! Eine Krabbe!'),
  { id: H('marktgaeste'), n: 14, versatz: 30, tags: ['besucher'], name: 'Besucher', tag: [{ von: '05:30', weg: true }, { von: '14:15', runde: ['park.hansaplatz', 'park.weg-ankergasse-5', 'park.weg-teergasse-6'], takt: 14, wenn: OFFEN, als: { hand: 'glas', handFarbe: '#B02830' }, tut: 'wärmt sich die Hände' }, { von: '14:15', weg: true }, { von: '22:00', weg: true }],
    rede: [{ sagt: ['Ich halte nur die Tasse. Trinken tut die alleine.', 'Schnee am Hafen. Und keiner hat Salz gestreut. Außer Bente, auf die Mandeln.'] }] },
];
const po = (id, name, euro, text, mehr) => ({ id: H(id), name, euro, text, ohneEintrag: true, ...mehr }), stand = (name, text, posten) => ({ name, ort: 'park.hansaplatz', zettel: true, wo: 'Weihnachtsmarkt', warte: 1, art: 'markt', text, posten: posten.map(p => ({ wenn: OFFEN, sperre: 'Der Weihnachtsmarkt hat von 14 bis 22 Uhr auf.', ...p })) });
export const karten = {
  [H('gluehstand')]: stand('Bentes Glühwein', 'Alles in Tassen. Drei Euro Pfand, mit Tannenbaum.', [
    po('p-glueh', 'Glühwein rot', 5, 'Zimt, Nelke, Orange, kein Mitleid.', { wirkung: { pegel: 14, laune: 7, nass: -15, gib: { [H('tasse')]: 1 } }, sagt: 'Er wärmt erst die Hände, dann den Bauch, dann die Meinung.' }),
    po('p-punsch', 'Kinderpunsch', 4, 'Schmeckt genauso. Man erzählt danach nur weniger.', { wirkung: { laune: 5, nass: -15, gib: { [H('tasse')]: 1 } }, sagt: 'Heiß, süß, folgenlos.' }),
    po('p-grog', 'Glühwein „Windstärke zehn“', 8, 'Mit Schuss. Der Schuss ist die Hälfte.', { wirkung: { pegel: 24, laune: 8, nass: -20, gib: { [H('tasse')]: 1 } }, sagt: 'Der Schnee fällt jetzt auch seitwärts.' })]),
  [H('maronenstand')]: stand('Ulfs Maronen', 'Eine Pfanne, ein Feuer, ein Mann.', [
    po('p-maronen', 'Maronen, eine Tüte', 6, 'Zwölf Stück. Eine ist immer kalt.', { wirkung: { satt: 14, laune: 5, nass: -5 }, sagt: 'Ihr pustet zu dritt. Eine platzt. Ein Hund hat jetzt eine Marone.' }),
    po('p-mandeln', 'Gebrannte Mandeln', 5, 'Klebt an allem, was euch lieb ist.', { wirkung: { satt: 10, laune: 6 }, sagt: 'Die Tüte ist leer. Keiner war es.' })]),
  [H('kerzenstand')]: stand('Mariechens Kerzen', 'Wachs, Holz, ein bisschen Heiligkeit.', [
    po('p-kerze', 'Hafenkerze', 9, 'Weiß mit blauem Streifen.', { wirkung: { gib: { [H('kerze')]: 1 } }, sagt: 'In Seidenpapier. Sie duftet nach Honig und Teergasse.' })]),
};
export const dinge = {
  [H('tasse')]: { name: 'Tasse mit Tannenbaum', stapel: 9, bild: 'park/hafenstadt/tasse', platz: 'hand', zeichne: { form: 'krug', farbe: '#B02830' }, text: 'Drei Euro Pfand. Bente nimmt sie zurück. Hildegard würde sie behalten.' },
  [H('kerze')]: { name: 'Hafenkerze', stapel: 6, bild: 'park/hafenstadt/kerze', platz: 'hand', zeichne: { form: 'lampe', farbe: '#FFE0A0' }, text: 'Bienenwachs, weiß mit blauem Streifen.', benutzen: { text: 'Kurz anzünden', bleibt: true, wirkung: { laune: 2, erholung: 1 }, sagt: 'Eine kleine Flamme. Alle werden sofort leiser.' } },
};
const pilz = [{ wenn: { einmal: H('pilz') }, sagt: 'Ein Heizstrahler unter einem Schirm. Darunter ist Mai. Einen Schritt weiter ist wieder Februar.', wahl: [{ text: 'Fünf Minuten Mai', wirkung: { einmal: H('pilz'), dauert: 5, nass: -40, erholung: 5, laune: 4 }, sagt: 'Von oben heiß, von unten Hafen. Die Jacken dampfen.' }, { text: 'Weiter, bevor man anwächst' }] }, { sagt: 'Der Strahler summt. Ihr seid schon trocken. Der Mann neben euch noch nicht, er sieht aber glücklich aus.' }];
export const punkte = [
  ...PILZE.map(([x, y], i) => ({ id: H(`pilz-${i}`), karte: 'park', at: [Math.floor(x), Math.floor(y)], name: 'Heizstrahler', zeichen: 'hand', klein: true, ohneMerk: true, wenn: OFFEN, rede: pilz })),
  ...[['glueh', 'gluehstand', 'Glühwein', 'glas'], ['marone', 'maronenstand', 'Maronen', 'teller'], ['kerze', 'kerzenstand', 'Kerzen und Sterne', 'stern']].map(([b, karte, name, zeichen]) => { const [x, y] = BUDEN.find(q => q.id === b).at; return { id: H(`bude-${b}`), karte: 'park', at: [Math.floor(x), Math.floor(y + 0.4)], name, zeichen, wenn: OFFEN, tun: { karte: H(karte) } }; }),
];
