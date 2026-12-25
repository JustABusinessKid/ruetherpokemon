// Ibiza-Welt, Paket „markt“: der eigene Teil im Spielstand und was alle Teile brauchen. Ohne DOM.
import { REG, hat, wirke, minuten, gilt } from '../kern.js';
import { ORTE } from '../orte.gen.js';

export const KUNDEN = 10, POOL = 'pool-palace', KISTE = 'garten-palace';
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v, a, b, d = 0) => (Number.isFinite(+v) && v !== null && typeof v !== 'object' ? Math.max(a, Math.min(b, +v)) : d);
const zahlen = (o, a, b, max = 80) => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(([k, v]) => /^[a-z0-9-]{1,48}$/.test(k) && Number.isFinite(+v) && typeof v !== 'object').slice(0, max).map(([k, v]) => [k, num(v, a, b)]));
const wort = (v, liste, d = '') => (liste.includes(v) ? v : d);
const kennung = v => (typeof v === 'string' && /^[a-z0-9-]{1,48}$/.test(v) ? v : '');

const DAVE = ['neutral', 'krieg', 'partner', 'weg'], WUNSCH = ['', 'schatten', 'ruhe', 'durst', 'creme', 'tuch'];
export function clean(raw) {
  const r = plain(raw) ? raw : {}, m = plain(r.miete) ? r.miete : {}, d = plain(r.dave) ? r.dave : {}, g = plain(r.gold) ? r.gold : {}, z = plain(r.razzia) ? r.razzia : {};
  return {
    buch: (Array.isArray(r.buch) ? r.buch : []).filter(e => plain(e) && typeof e.text === 'string').slice(-30).map(e => ({ tag: num(e.tag, 0, 1e7), min: num(e.min, 0, 2000), text: e.text.slice(0, 90), sats: num(e.sats, -1e6, 1e6) })),
    heute: num(r.heute, 0, 1e7), gesamt: num(r.gesamt, 0, 1e9), hitze: num(r.hitze, 0, 100),        // Umsatz heute und insgesamt · wie genau das Haus hinsieht
    satt: zahlen(r.satt, 0, 50), klau: zahlen(r.klau, 0, 99), kette: zahlen(r.kette, 0, 1e7), kiste: zahlen(r.kiste, 0, 99), feil: zahlen(r.feil, 0, 3), // verkauft (Ding, Gruppe) · wie oft geklaut · angekettet bis Tag · in der Kiste · heute verhandelt
    hand: kennung(r.hand), rat: plain(r.rat) ? { tag: num(r.rat.tag, 0, 1e7), g: kennung(r.rat.g), alt: kennung(r.rat.alt) } : { tag: 0, g: '', alt: '' },   // Ware, über die gerade geredet wird · Christians Tipp für tag, davor der für heute
    miete: { kasse: num(m.kasse, 0, 1e5), preis: num(m.preis, 0, 200, 30), n: num(m.n, 0, 999), klagen: num(m.klagen, 0, 99), rund: num(m.rund, 0, 9), lage: Object.fromEntries(Object.entries(plain(m.lage) ? m.lage : {}).filter(([k, v]) => /^\d$/.test(k) && plain(v)).map(([k, v]) => [k, { bis: num(v.bis, 0, 2000), sats: num(v.sats, 0, 2000), ab: num(v.ab, 0, 2000), wunsch: wort(v.wunsch, WUNSCH), ok: num(v.ok, -1, 1), nein: num(v.nein, 0, 2000) }])) },
    dave: { st: wort(d.st, DAVE, 'neutral'), w: num(d.w, -10, 10), bis: num(d.bis, 0, 1e7), siege: num(d.siege, 0, 99), rab: num(d.rab, 0, 9), pfiff: num(d.pfiff, 0, 1), warum: wort(d.warum, ['', 'verpfiffen', 'aus']) }, // bis: so lange ist er weg
    gold: { q: num(g.q, 0, 100), um: num(g.um, 0, 99), mies: num(g.mies, 0, 99), an: num(g.an, 0, 100), alt: wort(g.alt, ['ohne', 'blau', 'gold'], 'blau') }, // Güte des Vorrats · im Umlauf, davon schlechte · Güte am eigenen Arm (0: keins) · Bändchen davor
    razzia: { tag: num(z.tag, 0, 1e7), um: num(z.um, 0, 2000), warn: num(z.warn, 0, 1), da: num(z.da, 0, 1), pause: num(z.pause, 0, 1) },
  };
}
export const P = k => (k.s.pakete.markt ||= clean());

export const KASSENBUCH = { wenn: k => !hat(k.s, 'markt-kassenbuch'), wirkung: { gib: { 'markt-kassenbuch': 1 } } }; // mit dem ersten Geschäft in der Tasche
export const sag = (k, text) => text && wirke({ sagt: text }, k);
export const heiz = (k, n) => { P(k).hitze = Math.max(0, Math.min(100, P(k).hitze + n)); };
// Jede Buchung: Sats fließen, das Kassenbuch schreibt mit. sats > 0 zählt als Umsatz
export function buche(k, text, sats = 0) {
  const p = P(k);
  p.buch = [...p.buch, { tag: k.l.tag, min: Math.floor(k.l.min), text: String(text).slice(0, 90), sats }].slice(-30);
  if (sats > 0) { p.heute += sats; p.gesamt += sats; heiz(k, sats / 60); }
  if (sats) wirke({ sats }, k);
}
// Stammkunde bei Micha: nach dem Umsatz insgesamt
export const STUFEN = [[0, 'Laufkundschaft'], [500, 'bekanntes Gesicht'], [2000, 'Stammkunde'], [5000, 'Geschäftsfreund']];
export const VORTEIL = ['', 'Micha sagt dir, was morgen gesucht wird', 'Die Kiste zahlt voll, und Micha warnt vor der Razzia', 'Micha druckt dir Etiketten: bessere Goldbändchen, und 10 Prozent mehr für alles'];
export const stufe = k => STUFEN.filter(([ab]) => P(k).gesamt >= ab).length - 1;
// Spielt Micha selbst mit, gibt es keine Figur Micha: Dann zahlt er an seiner Kiste, zum vollen Preis
export const michaDabei = k => (k.alle?.length ? k.alle : k.team).includes('micha');
export const michaMeldet = (k, text) => sag(k, `Micha ${michaDabei(k) ? 'flüstert' : 'schreibt'}: ${text}`);
// Wo eine Figur laut Plan gerade ist (für „Micha ist jetzt: …“)
export function woIst(k, id) {
  const e = (REG.figuren.get(id)?.tag || []).filter(e => minuten(e.von) <= k.l.min && gilt(e.wenn, k)).reduce((a, b) => (a && minuten(a.von) >= minuten(b.von) ? a : b), null);
  return !e || e.weg ? null : e.ort || null;
}
export const ortName = o => ORTE[o]?.name || '';
// Eigene ausgelöste Ereignisse sofort beenden und vergessen: Der Stand hält nur zwanzig, und zehn Liegen sind schon zehn
export const beende = (k, ids) => { k.s.eigen = Object.fromEntries(Object.entries(k.s.eigen).filter(([id]) => !ids.includes(id))); };
