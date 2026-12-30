// Servicegänge: Zutritt nur mit Generalschlüssel (Kartenleser an jeder Kulissentür), Streifen unten, Buch der Durchgänge, offene Türen
import { hat, hhmm, wirke } from '../../ibiza/kern.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { buche, protokollVon, fach, lies, jetzt } from './stand.js';
import { UNTEN } from './kart.js';
import * as Leser from './leser.js';

const KEY = { hat: 'generalschluessel' };
export const orte = { [UNTEN]: { zugang: [{ wenn: KEY, sonst: 'Hinter der Kulisse sitzt ein Kartenleser. Er blinkt rot: Zutritt nur für Personal. Den Generalschlüssel hat der Eigentümer.' }], klang: [{ rauschen: { laut: 0.16, tief: 180, hoch: 40, welle: 0.1 } }] },
  [`${UNTEN}.serverraum`]: { klang: [{ rauschen: { laut: 0.3, tief: 900, hoch: 200, welle: 0.02 } }] }, [`${UNTEN}.kaeltezentrale`]: { klang: [{ rauschen: { laut: 0.32, tief: 260, hoch: 60, welle: 0.25 } }] }, [`${UNTEN}.wasser`]: { klang: [{ rauschen: { laut: 0.3, tief: 700, hoch: 150, welle: 0.4 } }] } };

// Streifen: je zwei Leute auf vier Runden, bei Tag und bei Nacht. Wer keinen Schlüssel hat, wird gestellt und hinausgebracht
const STREIFE = [['betrieb', 'Streife Betriebshof', ['kreuzung-b1', 'zugang-verwaltung', 'zugang-mitarbeiterkantine', 'kreuzung-b1', 'zugang-turbinenhalle'], 'park:367,366'], ['maschinen', 'Streife Maschinen', ['kreuzung-m5', 'kreuzung-m4', 'kreuzung-m3', 'kreuzung-m2', 'kreuzung-m3', 'kreuzung-m4'], 'park:272,330'],
  ['hafen', 'Streife Hafen', ['kreuzung-h1', 'kreuzung-h2', 'kreuzung-h3', 'zugang-markthalle', 'kreuzung-h3', 'kreuzung-h2'], 'park:180,170'], ['dschungel', 'Streife Dschungel', ['kreuzung-d1', 'kreuzung-d2', 'zugang-dschungelcamp', 'zugang-sicherheitszentrale', 'zugang-dschungelcamp', 'kreuzung-d2'], 'park:289,193'], ['polar', 'Streife Polar', ['kreuzung-p1', 'zugang-polarlichterhalle', 'kreuzung-p1', 'kreuzung-d3'], 'park:400,258']];
const NAMEN = ['Frau Dahm', 'Herr Kessel', 'Herr Yildirim', 'Frau Thode', 'Herr Nowotny', 'Frau Uhlig', 'Herr Sander', 'Frau Klante', 'Herr Ilic', 'Frau Wacker'];
const HAAR = ['#3A2B20', '#6B4A2B', '#1E1A18', '#B98A4A', '#7A7A78'], HAUT = ['#F0C8A0', '#C98F62', '#E2B08A', '#8A5A3C'];
const streife = ([w, name, runde], i, nachts) => ({ id: `gaenge-streife-${w}${nachts ? '-nacht' : ''}`, n: NAMEN[i * 2 + (nachts ? 1 : 0)], name: NAMEN[i * 2 + (nachts ? 1 : 0)], nachts: true, tags: ['personal', 'posten', 'gaenge-streife'], versatz: 0, look: { haut: HAUT[(i + (nachts ? 1 : 0)) % 4], haar: HAAR[(i * 2 + (nachts ? 1 : 0)) % 5], hemd: '#24406B', hose: '#1C2731', hut: 'kappe' },
  tag: nachts ? [{ von: '05:30', weg: true }, { von: '18:00', runde: runde.map(r => `${UNTEN}.${r}`), takt: 9, was: name, als: { hand: 'handy' } }] : [{ von: '05:30', runde: runde.map(r => `${UNTEN}.${r}`), takt: 9, was: name, als: { hand: 'handy' } }, { von: '18:00', weg: true }],
  nah: [{ r: 3, wenn: KEY, einmal: 'tag', sagt: ['Morgen, Chef. Rechts gehen, die Karts fahren rechts.', 'Karte am Leser, alles im Buch. So mögen wir das.', 'Hier unten ist Ruhe. Oben zahlen sie dafür Eintritt.', 'Chef. Kopf einziehen an den Rohren.', 'Alles dicht, Chef. Siebenundzwanzig Türen.'][i] }],
  rede: [{ wenn: KEY, sagt: k => { const o = lies(k, 'sicherheit')?.technik?.tuerenOffen || [], z = lies(k, 'netze')?.gaengeGesperrt?.length; return `${name}. ${o.length ? `Offene Tür gemeldet: ${o.join(', ')}. Da geht gleich einer hin.` : 'Alle Türen sind zu.'}${z ? ' Und ein Gang ist gesperrt, Wasser auf dem Boden.' : ''}`; },
    wahl: [{ text: 'Wer war heute hier unten?', sagt: k => buch(k) }, { text: 'Fährt hier jemand zu schnell?', sagt: k => (fach(k.s).schnell > 2 ? 'Ja. Ihr.' : 'Die Transporter. Immer die Transporter.') }, { text: 'Weitermachen.' }] }, { sagt: 'Halt. Zutritt nur für Personal.' }] });
export const figuren = [...STREIFE.flatMap((s, i) => [streife(s, i, false), streife(s, i, true)]), ...Leser.figuren];
export const wachen = [{ id: 'gaenge-streife', name: 'Streife', tags: ['gaenge-streife'], orte: [UNTEN], ausser: KEY, r: 9, frist: 1, pause: 5, ruft: 'Halt. Hier ist kein Gästebereich.', folge: { rede: [{ sagt: 'Servicegang. Ohne Karte kommt hier keiner durch, und ihr habt keine. Ich bringe euch hinauf.', wahl: [{ text: 'Schon gut.', wirkung: { versetze: { karte: 'park', at: [367, 368] }, laune: -3 } }, { text: 'Wir haben uns verlaufen.', wirkung: { versetze: { karte: 'park', at: [367, 368] } }, sagt: 'Durch eine Tür, die aussieht wie ein Fels. Passiert.' }] }] } }];

const wann = n => (n < 1 ? '' : n === 1 ? 'gestern ' : `vor ${n} Tagen `), buch = k => { const l = protokollVon(k.s, k.l); return l.length ? `${l.slice(-6).reverse().map(x => `${wann(k.l.tag - x.tag)}${hhmm(x.min)} ${x.wo}`).join(' · ')}. Alles von euch${l.length > 6 ? `, dazu ${l.length - 6} ältere` : ''}.` : 'Noch keine Buchung von euch.'; };
/** on.ort: Wer an einem Zugang oder Lift steht, ist am Leser vorbei und steht im Buch der Zentrale */
export function amLeser(k, ort) { if (!ort.startsWith(`${UNTEN}.zugang-`) && !ort.startsWith(`${UNTEN}.lift-`)) return; if (hat(k.s, 'generalschluessel')) buche(k.s, k.l, ORTE[ort].name.replace(/^Zugang /, ''), Leser.womit(k)); }

// Offene Türen: Der Rechenkern der Sicherheit meldet sie. An der Tür selbst kann man sie zudrücken, bevor die Streife da ist
const TUEREN = Object.entries(ORTE).filter(([id]) => id.startsWith(`${UNTEN}.zugang-`)).map(([id, o]) => ({ id, name: o.name.replace(/^Zugang /, '') }));
const offen = (k, name) => (lies(k, 'sicherheit')?.technik?.tuerenOffen || []).includes(name) && !(fach(k.s).zu?.[name] > jetzt(k.l));
export const punkte = [...Leser.punkte,
  { id: 'gaenge-leser', ort: `${UNTEN}.sicherheitszentrale`, platz: 'geraet', was: 'funkanlage', i: 0, name: 'Zutrittskontrolle', zeichen: 'karte', rede: [{ id: 'an', sagt: k => { const o = (lies(k, 'sicherheit')?.technik?.tuerenOffen || []).filter(n => offen(k, n)); return `27 Zugänge, ${27 - o.length} zu. ${o.length ? `Meldung, Tür steht offen: ${o.join(', ')}.` : 'Keine Tür steht offen.'} ${Leser.zeile(k)}`; },
    wahl: [{ text: 'Buch der Durchgänge.', sagt: buch, weiter: 'an' }, ...Leser.protokoll, { text: 'Zur offenen Tür.', wenn: k => TUEREN.some(t => offen(k, t.name)), wirkung: k => { const t = TUEREN.find(q => offen(k, q.name)); wirke({ reise: t.id }, k); } }, { text: 'Zumachen.' }] }] },
  ...TUEREN.map(t => ({ id: `gaenge-tuer-${t.id.split('zugang-')[1]}`, ort: t.id, platz: 'treppe', i: 0, name: `Tür steht offen: ${t.name}`, zeichen: 'ausruf', wenn: k => offen(k, t.name), tun: { wirkung: k => { (fach(k.s).zu ||= {})[t.name] = jetzt(k.l) + 30; wirke({ ruf: { personal: 1 }, ton: 'tap', zaehle: 'gaenge-tuer-zu' }, k); }, sagt: `Zu. In der Zentrale geht eine Lampe aus.` } })),
];
