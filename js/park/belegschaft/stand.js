// Belegschaft: was sie sich merkt, und die kleinen Fragen an die Simulation, die Reden, Punkte und Tafeln teilen
import { gilt } from '../../ibiza/kern.js';
import { park } from '../simwelt.js';
import { S } from './stellen.js';

const objekt = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const zahlen = (r, ok, max) => Object.fromEntries(Object.entries(objekt(r)).filter(([k, v]) => ok(k) && Number.isFinite(v)).slice(-max));
/** lob: Station → Tag des letzten Lobs · hilfe: Station → wie oft jemand mit angefasst hat · kennt: Person → Tag, an dem man sich vorgestellt hat · knapp: Station → Minuten unterbesetzt (heute) */
export const clean = raw => { const r = objekt(raw), st = k => !!S[k]; return { lob: zahlen(r.lob, st, 200), hilfe: zahlen(r.hilfe, st, 200), kennt: zahlen(r.kennt, k => /^[a-z0-9-]+:[a-z]+:\d+$/.test(k), 160), knapp: zahlen(r.knapp, st, 200), tag: Number.isFinite(r.tag) ? r.tag : -1 }; };
export const mein = k => (k.s.pakete.belegschaft ||= clean());

export const chef = k => gilt({ hat: 'generalschluessel' }, k);
export const parkname = k => (k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane');
export const betrieb = k => park(k)?.lies('betrieb') ?? null;
export const fahrt = (k, id) => Object.values(park(k)?.lies('bahnen')?.fahrgeschaefte ?? {}).find(q => q.name === S[id]?.name) ?? null;
/** So viele Leute fehlen einer Station gerade so, dass man es merkt (0: keiner) */
export function fehlt(k, id) { const B = betrieb(k); return B?.personal.unterbesetzt.includes(id) ? Math.max(1, B.stationen[id].fehlt || 0) : 0; }
/** Vor der Öffnung: 'prueft' (zwei Leute am Gleis), 'leer' (Leerfahrt), sonst '' */
export function bahn(k, id) { const f = fahrt(k, id); return f?.status !== 'pruefung' ? '' : /Leerfahrt/i.test(f.phase) ? 'leer' : 'prueft'; }
export const springer = (k, id) => { const B = betrieb(k); if (!B || !S[id]) return 0; const von = B.stationen[S[id].bereich === 'Shops' ? 'springer-shop' : 'springer-fahrt']; return Math.max(0, von.ist - von.pause); };
export function schicke(k, id, zahl = 1) { const r = park(k)?.befehl('betrieb', { art: 'springer', nach: id, zahl }) ?? { ok: false }; if (r.ok) mein(k).hilfe[id] = (mein(k).hilfe[id] || 0) + 1; return r.ok; }
/** Auf dem Posten ist gerade nur einer */
export const allein = (k, id) => (betrieb(k)?.stationen[id]?.ist ?? 0) <= 1;
/** Was der Betriebsleiter auf seinem Zettel hat: vor der Öffnung, was er unterwegs sieht, danach das Ergebnis der Simulation von heute (vorher steht dort noch das von gestern oder nichts) */
export function zettel(k) {
  const B = betrieb(k); if (!B) return []; if (B.rundgang?.tag === B.tag) return B.rundgang.maengel;
  const n = B.personal.unterbesetzt.length, zu = Object.values(B.bahnen).filter(q => !q.geprueft).length;
  return [n && `${eins(n, 'Station', 'Stationen')} unterbesetzt`, zu && `${eins(zu, 'Bahn', 'Bahnen')} ungeprüft`].filter(Boolean);
}
export const min = zeit => +zeit.slice(0, 2) * 60 + +zeit.slice(3); // Parkminute; minuten() aus kern.js zählt vor halb sechs zum Vortag
export const zahl = n => Math.round(n).toLocaleString('de-DE');
export const eins = (n, a, b) => `${zahl(n)} ${n === 1 ? a : b}`;
