// Ibiza-Welt, Paket „weltlauf“: Was heute ausfällt, unterbrochen ist oder umzieht (uhr.js ausfaelle), sagt nicht nur das Programm. Personal in der
// Nähe sagt es von sich aus, die Rezeption auf Nachfrage, und an den Tafeln der Animation hängt ein roter Zettel. Welches Ereignis was sperrt, steht an ihm (sperrt).
import { hhmm } from '../kern.js';
import { ausfaelle } from '../uhr.js';
import { nameVon } from '../wege.js';
import { ORTE } from '../orte.gen.js';

const kurz = a => a.name.split(':')[0].replace(/ (im|an der|in der|mit) .*/, '');
const weg = k => ausfaelle(k.l).filter(a => a.art === 'aus' || a.art === 'spaeter' || a.statt);
const GRUND = { Poolsperrung: 'Da unten ist was.', Streik: 'Wir streiken.', Sandsturm: 'Der Sand macht jetzt das Programm.', Gewitter: 'Der Himmel ist dran.', Feueralarm: 'Alle stehen draußen.', Regen: 'Von oben kommt schon genug Wasser.', Hochwasser: 'Der Platz schwimmt.', 'alles nass': 'Alles nass.', 'es zieht zu': 'Guckt mal nach oben.' };
const ruf = k => { const a = weg(k)[0]; return a ? `${kurz(a)} ${a.art === 'spaeter' ? 'kommt später' : 'fällt aus'}. ${GRUND[a.grund] || ''}`.slice(0, 60).trim() : ''; };
const satz = (a, k) => (a.art === 'aus' ? `${hhmm(a.von)} ${kurz(a)}: fällt aus` : a.art === 'verlegt' ? `${hhmm(a.von)} ${kurz(a)}: ${a.statt ? `dafür ${a.statt}, ` : 'jetzt '}${nameVon(a.ort, k.s)}` : a.art === 'spaeter' ? `${kurz(a)}: erst ab ${hhmm(a.ab)}` : `${kurz(a)}: unterbrochen`) + ` (${a.grund})`;
export const liste = k => { const l = ausfaelle(k.l); return `${l.slice(0, 4).map(a => satz(a, k)).join('. ')}.${l.length > 4 ? ` Und ${l.length - 4} mehr.` : ''}`; };
const ETWAS = k => ausfaelle(k.l).length > 0;

const TAFELN = [['platz-lobby-west', 'treff'], ['kinder-terrasse', 'treff'], ['zufahrt-strand', 'treff'], ['vorfahrt-white-island', 'treff']].map(([o, p]) => ({ karte: 'out', at: [Math.floor(ORTE[o].spots[p][0][0]) + 1, Math.floor(ORTE[o].spots[p][0][1])] }))
  .concat([{ karte: 'out', at: [131, 141] }, { karte: 'lobby-palace', at: [35, 29] }, { karte: 'savina', at: [2, 13] }]); // neben den Tafeln aus gaeste/animation.js

export const anhang = [
  { tags: ['animateur', 'poolboy', 'strand-ordner'], nah: [{ wenn: k => weg(k).length > 0, r: 3.5, einmal: 'tag', sagt: ruf }] },
  { tags: ['animateur', 'rezeption', 'poolboy'], wahl: [{ text: 'Was fällt heute aus?', wenn: ETWAS, sagt: k => `${liste(k)} Beschwerden bitte an das Wetter oder an die Rezeption. In der Reihenfolge.` }] },
];
export const punkte = TAFELN.map((stelle, i) => ({ id: `weltlauf-absage-${i}`, ...stelle, name: 'Roter Zettel an der Tafel', zeichen: 'karte', zeichne: { form: 'schild', farbe: '#B03B2B' }, wenn: ETWAS,
  rede: [{ sagt: k => `Quer über das Programm geklebt: ${liste(k)}`, wahl: [{ text: 'Ausgefallenes wörtlich nehmen', wenn: { einmal: 'weltlauf-absage' }, sagt: 'Ihr setzt euch kurz hin und macht das, was heute stattfindet: nichts. Es tut gut.', wirkung: { einmal: 'weltlauf-absage', erholung: 5, laune: 2, dauert: 5 } }, { text: 'Weitergehen' }] }] }));
