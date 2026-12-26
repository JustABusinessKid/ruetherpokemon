// Ibiza-Welt, Paket „laeden“: der eigene Teil im Spielstand und was alle Teile brauchen. Ohne DOM.
// feil: je Laden, was heute ausgehandelt ist (verfällt mit dem Urlaubstag) · regal: was im Zimmer steht · bezahlt: was ein Stück zuletzt gekostet hat ·
// sah: in welchen Läden man die Preise gesehen hat (Ramona rechnet nach) · zert: Stücke mit Zertifikat oder Aufkleber (bringen bei Micha mehr) · hand: worüber gerade geredet wird
import { REG, wirke } from '../kern.js';

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v, a, b, d = 0) => (Number.isFinite(+v) && v !== null && typeof v !== 'object' ? Math.max(a, Math.min(b, +v)) : d);
const KEY = /^[a-z0-9-]{1,40}$/;
const zahlen = (o, a, b, max = 160, ok = () => true) => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(([k, v]) => KEY.test(k) && ok(k) && Number.isFinite(+v) && typeof v !== 'object' && +v >= a).slice(0, max).map(([k, v]) => [k, Math.floor(num(v, a, b))]));
export function clean(raw) {
  const r = plain(raw) ? raw : {}, ding = k => REG.dinge.has(k);
  return {
    feil: Object.fromEntries(Object.entries(plain(r.feil) ? r.feil : {}).filter(([k, v]) => KEY.test(k) && plain(v)).slice(0, 60).map(([k, v]) => [k, { tag: Math.floor(num(v.tag, -1, 1e7)), f: Math.round(num(v.f, 0.4, 1.6, 1) * 100) / 100, frech: Math.floor(num(v.frech, 0, 9)), n: Math.floor(num(v.n, 0, 99)), sum: Math.floor(num(v.sum, 0, 1e7)), menge: num(v.menge, 0, 1) ? 1 : 0, zu: num(v.zu, 0, 1) ? 1 : 0, zert: num(v.zert, 0, 1) ? 1 : 0 }])),
    regal: zahlen(r.regal, 1, 9, 40, ding), bezahlt: zahlen(r.bezahlt, 0, 1e6, 200, ding), zert: zahlen(r.zert, 1, 99, 200, ding), sah: zahlen(r.sah, 1, 1, 80),
    hand: typeof r.hand === 'string' && KEY.test(r.hand) ? r.hand : '', zt: typeof r.zt === 'string' ? r.zt.slice(0, 400) : '',
  };
}
export const P = k => (k.s.pakete.laeden ||= clean());
export const sag = (k, text) => { if (text) wirke({ sagt: text }, k); };
export const jetzt = k => k.l.tag * 2000 + Math.floor(k.l.min);
export const mit = (k, wer) => (k.team || []).includes(wer);
export const dabei = (k, wer) => (k.alle?.length ? k.alle : k.team || []).includes(wer);
export const sats = k => k.env?.sats?.get?.() ?? 0;
export const runde = n => Math.max(10, Math.round(n / 10) * 10);
// Was heute in einem Laden gilt: Faktor auf den Preis (unter 1 Rabatt, über 1 Aufschlag), wie frech man schon war, wie viel gekauft ist
export function feil(k, key) { const p = P(k); if (p.feil[key]?.tag !== k.l.tag) p.feil[key] = { tag: k.l.tag, f: 1, frech: 0, n: 0, sum: 0, menge: 0, zu: 0, zert: 0 }; return p.feil[key]; }
export function neuerTag(k) { const p = P(k); p.feil = Object.fromEntries(Object.entries(p.feil).filter(([, v]) => v.tag >= k.l.tag)); p.zt = ''; }
