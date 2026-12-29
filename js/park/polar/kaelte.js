// Park-Welt, Paket „polar“: Kälte am Leib. Jeder friert für sich, 0 bis 100: im Dorf, in der Halle (13 Grad) und am schnellsten in der Eisbar. Es wärmen Feuerschalen, Öfen,
// jedes Haus, heiße Schokolade und der Umhang der Eisbar. Härte weich: Wer durchgefroren ist, geht langsamer und klettert schlechter, mehr nicht.
import { P, BILD, fund, fmt, st, summe, strich, konto, VOLL, imOrt, stelle, klemm, amFeuer, brennt, feuerAus, SCHALEN, beiMaschinen, grad, wirke } from './grund.js';

export const KALT = P('kaelte'), UMHANG = P('umhang');

// ---------- Klimaschleuse: 30 m, acht Schritte. 0 = Dschungel, 8 = Polarlichterwelt ----------
export const SCHLEUSE = [198, 223.5]; // y am warmen und am kalten Ende
export const anteil = y => klemm((y - SCHLEUSE[0]) / (SCHLEUSE[1] - SCHLEUSE[0]));
export const inSchleuse = k => k.karte === 'park' && imOrt(k, 'park.tor-eis');
export const schritt = k => { const q = stelle(k); return q ? Math.round(anteil(q[1]) * 8) : 0; };
export const gradSchleuse = (p, aussen = 0) => Math.round(24 + (aussen - 24) * p); // Schilder an der Wand
export const aussenGrad = l => (l.wetter?.frost || l.wetter?.schnee ? -4 : l.min < 480 || l.min > 1080 ? -1 : 2);

const draussen = k => k.karte === 'park' && imOrt(k, 'park.polar') && !imOrt(k, 'park.tor-eis') && !imOrt(k, 'park.tor-kohle') && !beiMaschinen(...(stelle(k) || [396, 240]));
const halle = k => imOrt(k, 'park-polarhalle') && !['hotelgang', 'flug-warte', 'legende-warte', 'eis-warte'].some(o => imOrt(k, `park-polarhalle.${o}`));
const inBar = k => imOrt(k, 'park-polarhalle.eisbar') && !imOrt(k, 'park-polarhalle.eisbar-einlass');
const w = n => ({ wirkt: { [KALT]: n } });

// Der Körper wärmt sich mit 60 je Stunde wieder auf; dagegen rechnen die kalten Orte
export const groessen = { [KALT]: { name: 'Kälte', leib: true, start: 0, h: -60 } };
export const umwelt = [
  { wenn: draussen, ...w(108) },
  { wenn: k => draussen(k) && aussenGrad(k.l) < 0, ...w(14) },
  ...Array.from({ length: 7 }, (_, i) => ({ wenn: k => inSchleuse(k) && schritt(k) > i, ...w(15) })), // Schritt für Schritt, nie auf einmal
  { wenn: k => halle(k) && grad(k) < 18, ...w(98) },
  { wenn: inBar, ...w(150) },
  { wenn: k => (draussen(k) || halle(k)) && k.s.werte.nass > 25, ...w(30) },
  { wenn: k => amFeuer(k), ...w(-330) },
];
export const zustaende = {
  [P('froestelt')]: { name: 'Fröstelt', art: 'schlecht', wenn: { wert: { [KALT]: [35, 69.999] } }, wirkt: { laune: -3 }, sicht: { saett: 0.92 }, staerke: { wert: KALT, von: 25, bis: 70 },
    erklaert: 'Fröstelt. Ein Feuer, ein Ofen, eine heiße Schokolade oder ein Umhang helfen. Drinnen gibt es sich von allein.', beginn: 'Es wird frisch.',
    sprueche: { alle: ['Man sieht den eigenen Atem.', 'Wo ist hier drinnen?'], christian: ['Dreizehn Grad. Das ist kein Wetter, das ist eine Kostenstelle.'], hildegard: ['Ich hab gesagt, nehmt Jacken mit.'], viktor: ['Kälte konserviert. Mich zum Beispiel.'], micha: ['Meine Daumen laden nicht mehr.'], ramona: ['Meine Nägel sind jetzt eisblau. Vorher waren sie rosa.'] } },
  [P('durchgefroren')]: { name: 'Durchgefroren', art: 'schlecht', wenn: { wert: { [KALT]: 70 } }, wirkt: { laune: -8, erholung: -3 }, tempo: 0.8, sicht: { saett: 0.72, kontrast: 1.04 }, tagebuch: 'Bis auf die Knochen durchgefroren. In einem Freizeitpark.',
    erklaert: 'Durchgefroren. Die Beine sind langsam, die Finger halten nichts mehr. Ans Feuer, an einen Ofen oder zu Bruna am Schokoladenwagen.', beginn: 'Durchgefroren. Zeit für etwas Heißes.',
    sprueche: { alle: ['Ich spüre meine Ohren nicht. Sind sie noch dran?', 'Schokolade. Jetzt. Heiß.'], christian: ['Mein Puls friert ein. Wie der Kurs.'], hildegard: ['Wer jetzt keine Unterhose trägt, ist selbst schuld.'], viktor: ['Ich verlange eine Decke. Schriftlich, sobald ich wieder schreiben kann.'], micha: ['Ich bin auf Stand-by.'], ramona: ['Zittern zählt als Sport, oder?'] } },
  [P('aufgewaermt')]: { name: 'Aufgewärmt', art: 'gut', wirkt: { laune: 5 }, mal: { [KALT]: 0.35 }, erklaert: 'Aufgewärmt. Die Kälte kommt eine Weile kaum an euch heran.', beginn: 'Warm bis in die Zehen.', sprueche: { alle: ['So. Jetzt darf es schneien.'] } },
};

// ---------- Umhang: Leihgabe der Eisbar, Runa hängt ihn um, am Tor kommt er zurück ----------
export const umhaengen = [1, 2, 3, 4, 5].map(n => ({ wenn: k => k.team.length === n || (n === 5 && k.team.length > 5), wirkung: { gib: { [UMHANG]: n }, trage: UMHANG } }));
export const zurueck = k => { const n = k.s.tasche[UMHANG] || 0; if (n) wirke({ nimm: { [UMHANG]: n } }, k); return n; };
const alleHaben = k => (k.s.tasche[UMHANG] || 0) >= Math.min(5, Math.max(1, k.team.length));
export const runaWahl = [
  { text: 'Umhänge anziehen', wenn: k => !alleHaben(k), wirkung: [...umhaengen, { wirkung: { ...fund('umhang'), zaehle: P('umhang'), laune: 2 } }], sagt: 'Einmal Königsfamilie. Steht Ihnen. Der Fellrand gehört nach oben, dann friert der Hals nicht.' },
  { text: 'Umhänge zurückgeben', wenn: { hat: UMHANG }, wirkung: zurueck, sagt: 'Danke. Die nächsten warten schon mit blauen Lippen.' },
  { text: 'Wie kalt ist es da drin?', sagt: 'Minus fünf. Die Gläser sind aus Eis, die Theke ist aus Eis, und wer zu lange sitzt, gehört dazu. Mit Umhang hält man es einen Abend aus.' },
];

// ---------- Brunas Schokoladenwagen: alles auf den Deckel, bezahlt wird am Ende ----------
const po = (id, name, text, euro, wirkung, x = {}) => ({ id: P(`s-${id}`), name, text, euro, bild: BILD(x.bild || id), ...(x.wenn ? { wenn: { alle: [k => st(k).deckel.length < VOLL, x.wenn] } } : { wenn: k => st(k).deckel.length < VOLL }), sperre: x.sperre || 'Der Deckel ist voll. Erst zahlen, dann trinken.',
  sagt: x.sagt, wirkung: [{ wirkung }, { wirkung: { zaehle: P('schoko'), ...(x.fund && fund(x.fund)) } }, { wirkung: strich(name, euro) }] });
const HEISS = { zustand: { [P('aufgewaermt')]: 90 } };
export const karten = {
  [P('schokolade')]: { name: 'Brunas Schokoladenwagen', text: 'Alles heiß, nichts sofort zu zahlen: Bruna macht einen Strich auf den Deckel.', zettel: true, warte: 1.5, art: 'cafe',
    posten: [
      po('schoko', 'Heiße Schokolade', 'Mit Sahne. Die Tasse wärmt die Finger, der Rest den Rest.', 4.5, { satt: 6, laune: 5, [KALT]: -45, ...HEISS }, { fund: 'schokolade', sagt: 'Bruna macht einen Strich auf den Deckel. „Beide Hände an die Tasse. Das ist die halbe Wirkung.“' }),
      po('schoko-gross', 'Große Schokolade', 'Dieselbe in groß. Die Sahne steht über den Rand.', 6.5, { satt: 12, laune: 7, [KALT]: -70, ...HEISS }, { fund: 'schokolade', sagt: 'Bruna füllt nach, bis es sich wölbt. „Die erste Hälfte ist gegen die Kälte. Die zweite ist für Sie.“' }),
      po('schoko-schuss', 'Schokolade mit Schuss', 'Rum. Bruna sagt, es seien zwei Zentiliter. Bruna hat große Zentiliter.', 7.5, { satt: 6, pegel: 12, laune: 8, [KALT]: -60, ...HEISS }, { fund: 'schokolade', wenn: { ohne: 'voll' }, sperre: 'Für Sie heute nur noch ohne Schuss.', sagt: 'Der Dampf allein macht schon rote Backen.' }),
      po('punsch', 'Beerenpunsch', 'Ohne Alkohol, aus Beeren, die auch im Schnee wachsen. Behauptet Bruna.', 4.9, { satt: 3, laune: 4, [KALT]: -45, ...HEISS }, { sagt: 'Die Zunge ist jetzt blau. Diesmal nicht von der Kälte.' }),
      po('waffel', 'Herzwaffel mit Preiselbeeren', 'Fünf Herzen. Das Teilen klappt nie.', 5.5, { satt: 16, laune: 6, [KALT]: -15 }, { sagt: 'Fünf Herzen, und am Ende ist immer eins zu wenig da.' }),
    ] },
};
const liste = k => { const z = st(k).deckel, m = new Map(); for (const [n] of z) m.set(n, (m.get(n) || 0) + 1); return [...m].map(([n, x]) => `${x > 1 ? `${x} × ` : ''}${n}`).join(', '); };
const zahle = (k, mal, tip) => { const n = Math.round(summe(k) * mal); if (!n || konto(k) < n) return; st(k).deckel = []; wirke({ sats: -n, zaehle: P('gezahlt'), ...(tip && { ruf: { personal: 2 }, laune: 2 }), tagebuch: `Brunas Deckel gezahlt: ${fmt(n)} Sats.` }, k); };
export const brunaRede = [
  { id: 'erst', einmal: 'immer', sagt: 'Kommen Sie ran, hier zieht es weniger. Ich bin Bruna. Schokolade ist fertig, die Waffeln brauchen eine Minute. Gezahlt wird am Ende: Alles kommt auf den Deckel.', wirkung: { kennt: 'park.dorfplatz' }, wahl: [
    { text: 'Was haben Sie Heißes?', tun: { karte: P('schokolade') } }, { text: 'Erst mal schauen.' }] },
  { sagt: k => (summe(k) ? `Auf dem Deckel: ${liste(k)}. Macht ${fmt(summe(k))} Sats.` : k.s.zust[P('aufgewaermt')] ? 'Sie haben wieder Farbe. Vorhin waren Sie eher Halle.' : 'Der Deckel ist leer. Der Topf ist voll. Das lässt sich ausgleichen.'), wahl: [
    { text: 'Die Karte, bitte', tun: { karte: P('schokolade') } },
    { text: k => `Deckel zahlen (${fmt(summe(k))} Sats)`, wenn: k => summe(k) > 0 && konto(k) >= summe(k), wirkung: k => zahle(k, 1), sagt: 'Bruna wischt den Deckel mit dem Ärmel ab. „Wie neu.“' },
    { text: k => `Zahlen, stimmt so (${fmt(summe(k) * 1.15)} Sats)`, wenn: k => summe(k) > 0 && konto(k) >= summe(k) * 1.15, wirkung: k => zahle(k, 1.15, true), sagt: 'Bruna nickt. Beim nächsten Mal wird die Sahne höher.' },
    { text: 'Ich habe nicht genug dabei', wenn: k => summe(k) > 0 && konto(k) < summe(k), dauert: 40, wirkung: k => { st(k).deckel = []; wirke({ erholung: -6, [KALT]: -40, zaehle: P('gespuelt'), tagebuch: 'Brunas Deckel abgespült. Vierzig Tassen, warmes Wasser.' }, k); }, sagt: 'Vierzig Tassen später ist der Deckel leer. Das Spülwasser war das Wärmste am ganzen Tag.' },
    { text: 'Warum steht der Wagen draußen?', sagt: 'Drinnen friert keiner, und wer nicht friert, kauft Wasser. Hier draußen verkauft die Kälte für mich. Ich sage nur noch: mit Sahne?' },
    { text: 'Bis später' }] },
];

// ---------- Feuer und Öfen ----------
export const aktivitaeten = {
  [P('feuer')]: { form: 'dauer', name: 'Am Feuer', text: 'Hände hin, Rücken kalt. Dann umdrehen.', min: 20, /* ohne haltung: Sie bleiben, wo sie sind, vor der Schale statt darin */ wirkt: { [KALT]: -120, laune: 9, erholung: 15 }, wenn: k => amFeuer(k, 5), sperre: 'Da brennt gerade nichts.', solange: k => amFeuer(k, 5), umzug: 'Ole deckt die Schale ab. Feuerschluss.',
    fertig: 'Vorne gebraten, hinten gefroren. Im Mittel angenehm.', ende: { zustand: { [P('aufgewaermt')]: 60 }, ...fund('feuer') } },
  [P('ofen')]: { form: 'dauer', name: 'Am Ofen', text: 'Der Ofen knackt. Draußen in der Halle sind es dreizehn Grad.', min: 15, haltung: 'steht', wirkt: { [KALT]: -200, erholung: 15 }, fertig: 'Die Finger gehen wieder einzeln.', ende: { zustand: { [P('aufgewaermt')]: 45 }, ...fund('ofen') } },
};
const kaltRede = [{ wenn: k => k.l.min >= feuerAus(k), sagt: 'Asche, noch lauwarm. Ole hat sie gelöscht, eine halbe Stunde nach Parkschluss, wie jeden Abend. Morgen um sechs am Abend brennt sie wieder.' },
  { wenn: k => k.l.min >= 1080, sagt: 'Das Holz ist aufgeschichtet. Ole ist mit der Fackel schon unterwegs, eine Schale nach der anderen.' },
  { sagt: k => `Holz ist aufgeschichtet, angezündet wird um 18 Uhr. ${k.l.min > 1000 ? 'Das ist nicht mehr lang.' : 'Bis dahin wärmt Bruna am Schokoladenwagen, mitten auf dem Dorfplatz.'}`, wirkung: { kennt: 'park.dorfplatz' } }];
export const punkte = [
  ...SCHALEN.flatMap(([x, y, vor], i) => { const p = { karte: 'park', at: [x - 0.5, y - 0.5], vor, name: i === 3 ? 'Großes Feuer' : 'Feuerschale' }; return [ // jede für sich: Eine Liste in at wäre nur die erste
    { ...p, id: P(`schale-${i}`), zeichen: 'setzen', wenn: k => brennt(k, i), tun: { aktivitaet: P('feuer') } },
    { ...p, id: P(`schale-kalt-${i}`), zeichen: 'ansehen', klein: true, wenn: k => !brennt(k, i), ohneMerk: true, rede: kaltRede }]; }),
  ...[['flug-warte', 0], ['flug-warte', 1], ['legende-warte', 0], ['eis-warte', 0]].map(([o, i]) => ({ id: P(`ofen-${o}-${i}`), ort: `park-polarhalle.${o}`, platz: 'geraet', was: 'ofen', i, name: 'Ofen', zeichen: 'setzen', klein: true, tun: { aktivitaet: P('ofen') } })),
  { id: P('wagen') /* gezeichnet in js/park/bild/polar.js */, karte: 'park', at: [394, 236], name: 'Schokoladenwagen', zeichen: 'trinken', wenn: { zeit: ['09:30', '21:00'] }, tun: { karte: P('schokolade') } },
];
export const dinge = {
  [UMHANG]: { name: 'Umhang der Eisbar', text: 'Dick, blau, mit Fellrand. Leihgabe: Lauritz an der Klimaschleuse und Runa am Einlass nehmen ihn zurück.', stapel: 5, bild: BILD('umhang'), platz: 'oben', schutz: { [KALT]: 0.1 }, zeichne: { bild: BILD('umhang-an') }, tags: ['warm', 'leihgabe'] },
};

// Runa sieht, wer ohne Umhang an der Theke steht, und kommt damit herüber (einmal am Tag); sonst fragt man sie am Einlass
export const wachen = [
  { id: P('umhang-fehlt'), figur: P('runa'), orte: ['park-polarhalle.eisbar'], ausser: { traegt: UMHANG }, r: 16, frist: 1.5, pause: 60, nebenbei: true, ruft: 'Halt, ohne Umhang? Minus fünf!',
    folge: { rede: [{ sagt: 'Ohne Umhang wird man hier selbst zur Skulptur. Kostet nichts, bitte einmal umdrehen.', wahl: [{ ...runaWahl[0] }, { text: 'Uns ist warm', sagt: 'Das sagen alle. Nach zehn Minuten sagen sie nichts mehr.' }] }] } },
];
export const on = {
  tag(k) { if (zurueck(k)) k.meld.push({ art: 'text', text: 'Die Umhänge hat die Eisbar über Nacht wieder eingesammelt.' }); },
};
