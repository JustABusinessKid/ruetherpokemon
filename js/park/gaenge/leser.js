// Servicegänge: der defekte Kartenleser. Jeden Tag fällt an einem der 27 Zugänge (23 Türen, vier Fahrzeuglifte) einer aus. Im selben Augenblick liegt das Ticket bei der Technik, acht Minuten später steht Frau Orlowski davor und
// baut einen neuen ein. Wer schneller ist, wischt ihn ab. Dazu das Protokoll: neunzig Tage, und wer will, nimmt statt der Karte die Hand.
import * as F from '../../ibiza/figuren.js';
import { rnd, hat, hhmm, wirke } from '../../ibiza/kern.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { fach } from './stand.js';
import { UNTEN } from './kart.js';

const TECHNIK = 'gaenge-leser-technik', WEG = 8, BAU = 40, HAND = 'gaenge-handflaeche';
const TUEREN = Object.entries(ORTE).filter(([id]) => /^park-gaenge\.(zugang|lift)-/.test(id)).map(([id, o]) => { const t = o.spots.treppe?.[0], [a, b] = /hafen|polar/.test(id) ? [-2, 0] : [0, -2], [x, y] = t || [o.spots.tuer[0][0] + a, o.spots.tuer[0][1] + b]; /* am Lift steht der Leser zwei Felder davor, dort wo der Gang ist: Über der Schwelle hängen Rohre */ return { id, wo: t ? { platz: 'treppe', i: 0 } : { at: [x - 0.5, y - 0.5] }, name: o.name.replace(/^Zugang /, ''), x, y }; });
/** Der Ausfall dieses Tages: { id, name, x, y (vor der Tür), ab, bis (Urlaubsminuten), ticket } */
export const heute = l => { const T = TUEREN[Math.floor(rnd(l.tag, 47) * TUEREN.length)], ab = 560 + Math.floor(rnd(l.tag, 48) * 420); return { ...T, ab, bis: ab + WEG + BAU, ticket: `Z-${(l.tag * 7) % 900 + 100}` }; };
/** Stand des Tickets: null (noch heil) | 'offen' | 'technik' | 'fertig' */
export const stand = k => { const d = heute(k.l), m = k.l.min; return m < d.ab ? null : m >= d.bis || fach(k.s).leser === k.l.tag ? 'fertig' : m < d.ab + WEG ? 'offen' : 'technik'; };
const kaputt = k => ['offen', 'technik'].includes(stand(k));
/** Eine Zeile für die Zutrittskontrolle in der Zentrale */
export const zeile = k => { const d = heute(k.l), s = stand(k); return !s ? 'Alle Leser lesen.' : s === 'fertig' ? `Ticket ${d.ticket}, Leser ${d.name}: erledigt.` : `Leser ${d.name} ausgefallen um ${hhmm(d.ab)}, Ticket ${d.ticket} ging in derselben Sekunde raus. ${s === 'offen' ? 'Die Technik ist unterwegs.' : 'Die Technik steht davor.'}`; };
const wischen = k => { fach(k.s).leser = k.l.tag; wirke({ ruf: { personal: 1 }, ton: 'tap', zaehle: 'gaenge-leser-gewischt', effekt: { art: 'funken', gruppe: true } }, k); };
const WISCHEN = 'Erst rot, dann nichts, dann grün. Es war Puderzucker. Im Ticket steht: „Vom Eigentümer behoben“. Das hängen die sich auf.';
export const punkte = TUEREN.map(t => ({ id: `gaenge-leser-${t.id.split(/\.(?:zugang-)?/)[1]}`, ort: t.id, ...t.wo, name: `Leser defekt: ${t.name}`, zeichen: 'karte', wenn: k => heute(k.l).id === t.id && kaputt(k), rede: [{ id: 'an',
  sagt: k => { const d = heute(k.l); return `Der Kartenleser blinkt gelb und sagt nichts. Darunter klebt schon ein Zettel: Ticket ${d.ticket}, ${hhmm(d.ab)}. Bis er geht, öffnet die Streife von Hand.`; },
  wahl: [{ text: 'Mit dem Ärmel abwischen.', wirkung: wischen, sagt: WISCHEN }, { text: 'Die Karte noch einmal hinhalten.', sagt: 'Gelb. Noch einmal: Gelb. Er kennt euch, er will nur nicht.', weiter: 'an' }, { text: 'Die Technik machen lassen.' }] }] }));
export const figuren = [{ id: TECHNIK, name: 'Frau Orlowski', zeigName: true, tags: ['personal'], nachts: true, look: { haut: '#E2B08A', haar: '#6B4A2B', hemd: '#2F6FB0', hose: '#26435F', hut: 'kappe', kurz: false }, tag: [{ von: '05:30', weg: true }], rede: [
  { sagt: k => `Ticket ${heute(k.l).ticket}. Der Leser ist um ${hhmm(heute(k.l).ab)} gestorben, um ${hhmm(heute(k.l).ab)} hat mein Handy gebrummt. Er hat sich selbst gemeldet. Das macht hier sonst keiner.`, wahl: [
    { text: 'Woran liegt es?', sagt: 'Dreitausend Karten am Tag, davon zwei mit Ketchup.' }, { text: 'Haben Sie abgewischt?', wenn: kaputt, wirkung: wischen, sagt: 'Sie sieht den Ärmel an. Sie wischt. Grün. Sie sagt sehr lange nichts.' }, { text: 'Wir lassen Sie machen.' }] }] }];

// ---------- Protokoll und Hand ----------
export const protokoll = [
  { text: 'Was wird hier gespeichert?', sagt: 'Karte, Tür, Uhrzeit. Neunzig Tage, dann löscht es sich selbst. Danach war hier nie jemand.', weiter: 'an' },
  { text: 'Hand statt Karte', wenn: k => hat(k.s, 'generalschluessel') && !k.s.flags[HAND], sagt: 'Handfläche auf das Glas, einmal piept es. Das ist freiwillig, die Karte gilt weiter. Von siebenhundert machen zweihundertelf mit. Die anderen haben Handschuhe an.', wirkung: { flag: HAND }, weiter: 'an' },
  { text: 'Unsere Hände wieder löschen', wenn: k => !!k.s.flags[HAND], sagt: 'Weg. Der Leser kennt nur noch die Karte. Er ist nicht beleidigt.', wirkung: { flagWeg: HAND }, weiter: 'an' },
];
export const womit = k => (k.s.flags[HAND] ? 'Hand auf dem Glas' : 'Karte 0001');

// ---------- Bild: der blinkende Leser neben der Tür, davor die Technik ----------
let steht = false;
/** Wo Frau Orlowski steht: rechts vor dem Leser, wo da eine Wand ist, auf der anderen Seite */
export const davor = (d, G) => [[0.9, 0.35], [-0.9, 0.35], [0, 1.1], [0, -1.1]].map(([a, b]) => [d.x + a, d.y + b]).find(q => G.frei(...q)) || [d.x, d.y];
export const schicht = { id: 'gaenge-leser', karten: [UNTEN],
  takt(c) { const f = F.figur(c.W, TECHNIK); if (!f) return; const d = heute(c.L), da = stand({ s: c.s, l: c.L }) === 'technik'; if (da && !f.lokal) F.setze(f, UNTEN, ...davor(d, c.W.N.G[UNTEN]), { tut: 'tauscht einen Kartenleser', als: { hand: 'lampe' } }); else if (!da && f.lokal && !f.lokal.zu) f.lokal = null; steht = da; },
  geht() { steht = false; },
  boden(g, c) { const k = { s: c.s, l: c.L }, d = heute(c.L); if (!kaputt(k) || d.x < c.view.x0 - 2 || d.x > c.view.x1 + 2 || d.y < c.view.y0 - 2 || d.y > c.view.y1 + 2) return; const x = Math.round(d.x * 32), y = Math.round(d.y * 32), R = (f, a, b, w, h) => { g.fillStyle = f; g.fillRect(x + a, y + b, w, h); }, an = Math.floor(c.t / 420) % 2;
    R('rgba(0,0,0,.28)', -10, 8, 24, 5); R('#1E2A22', -9, -16, 20, 26); R('#5A6470', -7, -14, 16, 22); R(an ? '#FFC04A' : '#8A5A1E', -4, -11, 10, 5); R('#C9D2DA', -4, -3, 10, 2); R('#F4EFE4', 2, 1, 12, 9); R('#8A7A5A', 4, 3, 8, 1); R('#8A7A5A', 4, 6, 6, 1); if (steht) { R('#2F6FB0', -26, 4, 14, 8); R('#1E2A22', -22, 1, 6, 3); } },
  licht: c => { const d = heute(c.L); return kaputt({ s: c.s, l: c.L }) ? [[d.x, d.y - 0.2, 1.8, [1, 0.75, 0.3], Math.floor(c.t / 420) % 2 ? 0.7 : 0.25]] : []; } };
