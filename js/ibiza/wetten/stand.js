// Ibiza-Welt, Paket „wetten“: der eigene Teil im Spielstand (k.s.pakete.wetten) und was alle Teile brauchen. Ohne DOM.
import { wirke, WT } from '../kern.js';
import { ORTE } from '../orte.gen.js';

export const TOMEU = 'wetten-tomeu', PEP = 'wetten-pep', SCHEIN = 'wetten-schein';
// Das Büro: die Zusatzkarte „hinterzimmer“ (tools/wetten/raeume.py), solange es sie nicht gibt die Terrasse hinter dem Xtra Time
export const RAUM = !!ORTE.hinterzimmer, BUERO = RAUM ? 'hinterzimmer' : 'xtra-time-terrasse';
export const TISCH = RAUM ? { ort: 'hinterzimmer.tafel', platz: 'personal', was: 'buchmacher' } : { ort: BUERO, platz: 'sitz' }, STAMM = RAUM ? { ort: 'hinterzimmer.stammtisch', platz: 'sitz' } : { ort: BUERO, platz: 'sitz' };
export const SPERRTAGE = 3, FRIST = 2, RAHMEN = 1500, ZINS = 1.1, TAFELGELD = 0.05;
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v, a, b, d = 0) => (Number.isFinite(+v) && v !== null && typeof v !== 'object' ? Math.max(a, Math.min(b, +v)) : d);
const kenn = v => (typeof v === 'string' && /^[a-z0-9:#-]{1,40}$/.test(v) ? v : '');
const fach = (o, max, fn) => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(([k, v]) => kenn(k) && plain(v)).slice(-max).map(([k, v]) => [k, fn(v)]));
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function clean(raw) {
  const r = plain(raw) ? raw : {};
  return {
    kennt: num(r.kennt, 0, 1), einsatz: [100, 300, 1000].includes(+r.einsatz) ? +r.einsatz : 100, klein: num(r.klein, 0, 1), chef: num(r.chef, 0, 1), tafel: num(r.tafel, 0, 1e7), // weiß vom Büro · gewählter Einsatz · Kleingedrucktes gelesen · Tomeu durchschaut · Tafel umgebaut (Tag)
    scheine: (Array.isArray(r.scheine) ? r.scheine : []).filter(e => plain(e) && kenn(e.w) && kenn(e.o)).slice(-8).map(e => ({ w: e.w, o: e.o, tag: num(e.tag, 0, 1e7), sats: num(e.sats, 0, 1e5), q: num(e.q, 1, 50, 1), wer: kenn(e.wer) })),
    kasse: num(r.kasse, 0, 1e7), schuld: num(r.schuld, 0, 1e5), frist: num(r.frist, 0, 1e7), mahn: num(r.mahn, 0, 99), gemahnt: num(r.gemahnt, 0, 1e7), stundung: num(r.stundung, 0, 1e7), pfand: kenn(r.pfand),   // liegt zur Auszahlung bereit · Schulden, fällig am Morgen von frist · Tage überfällig
    umsatz: num(r.umsatz, 0, 1e9), bilanz: num(r.bilanz, -1e9, 1e9), siege: num(r.siege, 0, 99), n: num(r.n, 0, 1e6), sperre: num(r.sperre, 0, 1e7), besuch: num(r.besuch, -1e7, 1e7), eng: num(r.eng, 0, 1e7), wecker: num(r.wecker, 0, 1e7), // sperre: bis einschließlich diesem Tag · eng: halbes Limit bis zu diesem Tag · besuch: Tag von Peps letztem Besuch, negativ = steht noch aus
    schub: fach(r.schub, 12, v => ({ tag: num(v.tag, 0, 1e7), was: kenn(v.was), o: kenn(v.o), n: num(v.n, 0, 999), pid: kenn(v.pid), auf: num(v.auf, 0, 1) })),      // Schiebungen: Wette → was, wohin, Seed-Schritt der Partie, aufgeflogen
    mess: fach(r.mess, 24, v => ({ tag: num(v.tag, 0, 1e7), v: num(v.v, -1, 1e4), min: num(v.min, 0, 2000), t: kenn(v.t) })),                                         // was die Welt gezeigt hat: gezählt, gemessen, gesehen
    wissen: fach(r.wissen, 12, v => ({ tag: num(v.tag, 0, 1e7), o: kenn(v.o) })), geld: fach(r.geld, 40, v => ({ tag: num(v.tag, 0, 1e7), n: num(v.n, 0, 1e6) })),    // Tipps · eigene Einsätze je Seite (drücken die Quote)
    gespielt: Object.fromEntries(Object.entries(plain(r.gespielt) ? r.gespielt : {}).filter(([k, v]) => kenn(k) && v === 1).slice(0, 20)),
    buch: (Array.isArray(r.buch) ? r.buch : []).filter(e => plain(e) && typeof e.text === 'string').slice(-12).map(e => ({ tag: num(e.tag, 0, 1e7), text: e.text.slice(0, 110), sats: num(e.sats, -1e6, 1e6) })),
  };
}
export const P = k => (k.s.pakete.wetten ||= clean());
export const sag = (k, text) => text && wirke({ sagt: text }, k);
// Geld geht vor: Der Rahmen zeigt je Urlaubsminute höchstens drei Meldungen, die vom Wettschein steht vorn (und immer im Schein unter „Die letzten Ergebnisse“)
export const melde = (k, text) => { sag(k, text); const m = k.meld.pop(); if (m) k.meld.unshift(m); };
export const dabei = (k, wer) => (k.alle?.length ? k.alle : k.team).includes(wer);
export const tagName = tag => ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'][((tag % 7) + 7) % 7];
export const wt = tag => WT[((tag % 7) + 7) % 7];
export const mal = q => `mal ${String(q).replace('.', ',')}`;
export const gesperrt = k => P(k).sperre >= k.l.tag;
export const faellig = k => P(k).schuld > 0 && k.l.tag >= P(k).frist;
export function buche(k, text, sats = 0) { const p = P(k); p.buch = [...p.buch, { tag: k.l.tag, text: String(text).slice(0, 110), sats }].slice(-12); }
// Messung: Was die Welt in diesem Augenblick zeigt, hält der Stand fest (gezählte Handtücher, gesehener Regen). Ohne Messung fällt die Wette aus
export const mess = (k, key, tag = k.l.tag) => { const m = P(k).mess[key]; return m && m.tag === tag ? m : null; };
export const merke = (k, key, v, t = '') => { P(k).mess[key] = { tag: k.l.tag, v, min: Math.floor(k.l.min), t }; };
export const schub = (k, w, tag = k.l.tag) => { const s = P(k).schub[w]; return s && s.tag === tag ? s : null; };
