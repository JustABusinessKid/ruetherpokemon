// Park-Simulation, Modul gaeste: der Rechenkern. Gäste laufen als Kohorten (28 Personen gleicher Art) über das Wegenetz.
// Jede Kohorte steht in genau einem Zustand; Personen entstehen nur am Einlass und verschwinden nur an einem Ausgang.
// Gerechnet wird immer in ganzen Parkminuten (bei einer Räumung in sechs Schritten zu 10 Sekunden): dt = 1 und dt = 30 liefern dasselbe.
import { EINLASS_JE_STUNDE, SPITZENTAG, anteilBis } from '../einlass.js';
import { NETZ, A, K, NA, NK, WELT, WELTEN, VORP, bisMitte, quer, VT, IFL, KAP, FLUSS, V0, tabelle, BASIS, DIST } from './netz.js';
import { ORTE, NO, STAND0, FAHRT, FREIE, ESSEN, LAEDEN, WCS, HOTELS, INFOS, HALLEN, LOUNGE, SCHLANGE, GASTRO_ART, bahnWert } from './orte.js';

// Zahlen des Auftrags (Kapitel 2, 3, 11, 12, 13, 16; Detailbuch C17, I, J). Preise und Öffnung kommen sonst aus dem Modul leitung.
export const AUFTRAG = { voll: 10000, einlassProStunde: EINLASS_JE_STUNDE, wartezone: 800, eintritt: 59, gastro: 24, shop: 12, auf: 540, zu: 1200, show: 1170, showDauer: 15,
  hotelBis: 1380, fenster: 15, vorlauf: 10, premium: 200, vip: 5, gelb: 2, rot: 4, raeumungZiel: 25, torSekunden: 8, staende: [720, 840], bahnRaeumung: { 'bahn-dive': 8, 'bahn-flug': 12, sonst: 6 },
  besucher: { haupt: 8500, neben: 3500, event: 6500 } };
// Annahmen des Moduls (docs/park/sim-gaeste.md, G3 bis G15 und „Alle Konstanten“). Alles an dieser einen Stelle änderbar.
export const P = {
  kohorte: 28, gruppe: [4, 2, 7], anteil: [0.5, 0.22, 0.28],          // Personen je Kohorte; Größe von Familie, Paar, Gruppe; Anteil der Kohorten
  budget: [46, 58, 50], bleibt: [400, 440, 470],                      // Euro je Person für Essen und Shops; Aufenthalt in Minuten
  achsen: [8 / 12, 3 / 12, 1 / 12].map(teil => teil * EINLASS_JE_STUNDE / 60),   // Einlass je Minute: Tagestickets, Jahreskarten und Hotel, VIP und Premium
  kurve: [[510, 0], [540, .06], [600, .31], [660, .55], [720, .72], [780, .83], [840, .91], [900, .96], [960, .99], [1020, 1]],   // Anteil der Ankünfte bis zur Minute; am Spitzentag gilt SPITZENTAG.kurve (einlass.js)
  letzterEinlass: 60, geduldVorTor: 60, geduldSchlange: 90, jahreskarte: 0.15, preisDehnung: 1.2, zimmer: 2.2,
  hungerVoll: 300, wcAlle: 150, pauseAlle: [150, 210, 190], shopAnteil: 0.7, showLust: 0.6, fahrtLust: 0.12, abendLust: 0.2,
  zusatz: 1.15, zusatzDauer: 60, premiumAnteil: 0.2, rufTempo: 1.5, reaktion: [2, 3], raeumDichte: 3.9, preisWeg: 300, thekeGeduld: 20, stillWasser: 10, stillGeduld: [20, 40], fensterNeu: 20, fensterGeduld: 60,
  fluchttuer: 2.4, haustuer: 2.4, hallentuer: 40, umleitung: 6, sperre: 50, meiden: 20, einlassWieder: 200, showUmkreis: 70, umweg: 1.3, wiederBis: 900, wiederIn: 60, wiederRest: 60,
  basis: 70, zKurz: 0.04, zLang: 0.25, zStill: 0.5, zTor: 0.1, zGelb: 0.15, zRot: 0.8, zFahrt: 2.5, zEssen: 2, zShow: 3, zShop: 1, zHunger: 1.5, zKeinPlatz: 0.5, zFenster: 3, zPreis: 3, zEintritt: 20, zSauber: 8, zWasser: 3, zFehlt: 8, sauber: 0.9,
  verteilung: [0.41, 0.36, 0.09, 0.09, 0.05],                         // Regler: Gassen, Wartebereiche, Fahrgeschäfte, Restaurants, Shops und Service (Auftrag Kapitel 2)
};
export const S = { VOR: 0, GEH: 1, BUM: 2, ANST: 3, FAHR: 4, ESS: 5, LADEN: 6, WC: 7, HAUS: 8, SHOW: 9, THEKE: 10, WEG: 11, RAUS: 12 };
export const ARTEN = ['familie', 'paar', 'gruppe'];
export const komma = x => x.toFixed(1).replace('.', ',');
const AUSG = new Int8Array(NA).fill(-1); NETZ.ausgaenge.forEach((a, i) => { AUSG[a.ab] = i; });
export const ZUBRINGER = NETZ.ausgaenge.map((a, e) => { if (a.art === 'not') return NETZ.notgassen[e - 1].an; const k = K.find(k => k[5] === 0); return k[0] === VORP ? k[1] : k[0]; });   // Abschnitt vor jedem Ausgang
const RATE = ORTE.map(o => o.typ === 'fahrt' ? o.proStunde / 60 : o.rate || 0);
const HAFEN = (() => { const u = NETZ.nah.hafenbecken, m = A[u].m; return A.map((a, i) => i).filter(i => A[i].welt === 'hafen' && A[i].art !== 'notgasse' && Math.hypot(A[i].m[0] - m[0], A[i].m[1] - m[1]) * NETZ.feld <= P.showUmkreis); })();   // Zuschauerplätze der Abendshow
// Bummelziele je Art und Welt: Fläche als Gewicht, Plätze doppelt, Fabrikhof (Mini-Fabrik) für Familien vierfach, Tempelpfad doppelt.
const BUMMEL = [0, 1, 2].map(art => [1, 2, 3, 4, 0].map(w => { const l = []; let s = 0; A.forEach((a, i) => { if ((w ? WELT[i] !== w : WELT[i] < 1) || a.art === 'notgasse') return; s += a.fl * (a.art === 'platz' ? 2 : 1) * (a.n === 'Fabrikhof' ? (art === 0 ? 4 : .3) : 1) * (a.n.startsWith('Der vergessene Tempel') ? 2 : 1); l.push([i, s]); }); return l; }));

export function rnd(z) { let t = (z.rz = (z.rz + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const null_ = n => new Array(n).fill(0), GEHMIN = V0 * 60;      // Meter je Minute bei freiem Weg

// ---------- Wege ----------
// Wegtabellen sind aus dem Zustand abgeleitet (Sperren, Umleitungen, Tore) und werden je Stand z.wv neu gerechnet; sie stehen nicht im Zustand.
let TZ = null, TV = -1, TFREI = true, FZ = null, FV = -1, FM = -2, FTAB = null; const TABS = new Array(2 * NA), KC = new Float64Array(NK), QUER = new Float64Array(NK * NK);
const torZu = (z, k) => K[k][5] >= 0 && z.tore[K[k][5]] === 1;
export const wegeKey = z => { z.wv = (z.wv | 0) + 1; };
function wegStand(z) { if (z === TZ && z.wv === TV) return; TZ = z; TV = z.wv; TABS.fill(undefined); TFREI = !z.sp.some(Boolean) && !z.tore.some(Boolean); for (let i = 0; i < NK; i++) KC[i] = FLUSS * (torZu(z, i) ? P.fluchttuer : K[i][2]); }   // KC: Personen je Sekunde über jede Grenze
function tab(z, zi, heim) {      // Weg zu einem Abschnitt: Gesperrtes nie, Umleitung nur mit Aufschlag. Geschlossene Sektortore nie, außer auf dem Heimweg (Parktor, Hotel): dann durch die Fluchttüren und, wenn es keinen anderen Weg gibt, durch Gesperrtes. Niemand wird eingeschlossen
  if (z !== TZ || z.wv !== TV) wegStand(z);
  if (TFREI) return BASIS[zi];
  const s = heim ? NA + zi : zi; return TABS[s] || (TABS[s] = tabelle([zi], (k, von, nach) => (torZu(z, k) ? (heim ? 3 : Infinity) : 1) * (z.sp[nach] === 2 ? (heim ? P.sperre : Infinity) : z.sp[nach] === 1 && nach !== zi ? P.umleitung : 1)));
}
function fluchtTab(z, m, lenkt) {   // Weg zum nächsten Ausgang. Fluchttüren der Sektortore gehen immer. lenkt: Personal schickt um volle Abschnitte herum.
  const fm = lenkt ? m : -1;
  if (FZ !== z || FV !== z.wv || FM !== fm) { FZ = z; FV = z.wv; FM = fm; const aus = NETZ.ausgaenge.filter(a => z.sp[a.ab] !== 2);
    FTAB = tabelle(aus.map(a => a.ab), (k, von, nach) => (torZu(z, k) ? 3 : 1) * (z.sp[nach] === 2 ? P.sperre : z.sp[nach] === 1 ? P.umleitung : 1) * (lenkt ? V0 / VT[Math.min(80, (z.pers[nach] * IFL[nach]) | 0)] * (z.pers[nach] > KAP[nach] * .8 ? 3 : 1) : 1),
      aus.map(a => a.art === 'not' ? A[a.ab].l * (lenkt ? 1 + z.pers[a.ab] / KAP[a.ab] * 4 : 1) : 0)); }
  return FTAB;
}
// So viele Personen nimmt ein Abschnitt auf. Bei einer Räumung hält das Personal vor jedem Abschnitt auf, bevor er rot wird (Blockabfertigung); Notgassen leeren sich nach außen und füllen sich, bis nichts mehr geht.
const KAPR = A.map((a, i) => a.art === 'notgasse' ? KAP[i] : a.fl * P.raeumDichte), fasst = (z, ab) => z.rm ? KAPR[ab] : KAP[ab];
const querDurch = (k1, k2) => QUER[k1 * NK + k2] || (QUER[k1 * NK + k2] = quer(k1, k2));
// Eine Kohorte geht sek Sekunden weiter. 0 unterwegs, 1 am Ziel, 2 Ziel nicht erreichbar.
function geh(z, k, sek, T) {
  const pers = z.pers, n = k.n; let weg = VT[Math.min(80, (pers[k.ab] * IFL[k.ab]) | 0)] * sek;
  for (let h = 0; h < 12; h++) {
    if (k.re > weg) { k.re -= weg; return 0; }
    weg -= k.re; k.re = 0;
    const nb = T.nh[k.ab]; if (nb < 0) return T.z[k.ab] ? 1 : 2;
    const kn = T.kn[k.ab];
    if (z.kr[kn] < n) return 0;                                                         // Engstelle: Durchfluss der Grenze verbraucht
    if (pers[nb] + n > fasst(z, nb) && pers[nb] > 0) { k.st += sek; if (z.rm || k.st < 180) return 0; }   // Abschnitt voll: warten; im Gegenstrom nach 3 Minuten durchdrängen
    z.kr[kn] -= n; k.st = 0; pers[k.ab] -= n; pers[nb] += n;
    k.re = T.z[nb] ? (k.zi === -2 ? (nb === VORP ? 10 : A[nb].l) : bisMitte(kn, nb)) : querDurch(kn, T.kn[nb]);
    k.vo = kn; k.ab = nb;
  }
  return 0;
}
export function naechsteKante(z, k) {   // Grenze, auf die eine gehende Kohorte in ihrem Abschnitt zuläuft; -1: Sie ist in ihrem letzten Abschnitt
  const T = k.zi === -2 ? (FZ === z ? FTAB : fluchtTab(z, z.minute, false)) : tab(z, k.zi, k.hm); return T.kn[k.ab];
}
export function abschnittMeter(k, nach) {   // Meter, mit denen der Kern den Weg der Kohorte durch ihren Abschnitt rechnet (k.re zählt sie herunter)
  if (k.zi === -2 && nach < 0) return k.ab === VORP ? 10 : A[k.ab].l; if (k.vo >= 0) return nach >= 0 ? quer(k.vo, nach) : bisMitte(k.vo, k.ab); return nach >= 0 ? bisMitte(nach, k.ab) : 4;
}
function los(z, k, zi, tu, heim = 0) {
  k.hm = heim; if (zi !== k.ab) { const T = tab(z, zi, heim); if (!(T.d[k.ab] < Infinity)) return false; k.re = bisMitte(T.kn[k.ab], k.ab); } else k.re = 4;
  k.s = S.GEH; k.zi = zi; k.tu = tu; k.vo = -1; return true;
}
function fliehe(z, k, m, lenkt) { const T = fluchtTab(z, m, lenkt); k.s = S.GEH; k.zi = -2; k.tu = -3; k.vo = -1; if (!T.z[k.ab]) k.re = T.nh[k.ab] >= 0 ? bisMitte(T.kn[k.ab], k.ab) : 0; }
const steh = (k, m, min) => { k.s = S.BUM; k.bis = m + min; };

// ---------- Umfeld: was andere Module und die Uhr vorgeben ----------
// Die einzige Stelle mit fremden Feldnamen (leitung, betrieb, sicherheit, bahnen). Fehlt ein Modul oder ein Feld, gilt der Auftrag.
// U gilt nur während eines Aufrufs (tick, befehl) und wird jedes Mal neu gefüllt.
const U0 = { eintritt: 0, von: 0, bis: 0, voll: 0, premium: 0, vip: 0, erwartet: 0, nachfrage: 0, leitungTag: 0, gewitter: false, tagart: null, lenkt: false, sauber: new Float64Array(WELTEN.length), bahn: new Array(NO).fill(null), rate: new Float64Array(NO), offen: new Uint8Array(NO), steht: new Uint8Array(NO),
  preis: new Float64Array(NO), ab: new Int16Array(NO), zu: new Int16Array(NO), aus: new Uint8Array(NO), satz: new Float64Array(NO), zimmer: HOTELS.map(h => h.zimmer) };
const LEER = Object.freeze({}), zahlOder = (v, sonst) => typeof v === 'number' && v > 0 ? v : sonst, NAME = new Map(ORTE.map(o => [o.name, o.i]));
const KUECHE = {}; for (const o of ORTE) if (o.kueche) (KUECHE[o.kueche] ||= []).push(o.i);      // Kennung in betrieb: alle Theken und Stände, die aus dieser Küche verkaufen
const KOHLENLORE = 'Die Kohlen-Lore';      // hat keinen eigenen Ort: Ihre Wagen sind die mobilen Stände im Reich der Maschinen
const KASSE = ORTE.map(o => o.typ === 'shop' ? 2 : o.typ === 'gastro' || o.typ === 'theke' || o.typ === 'stand' ? 1 : 0), PLANAB = ORTE.map(o => o.von), PLANZU = ORTE.map(o => o.bis);
export function umfeld(z, ctx) {
  const L = ctx.lies('leitung'), B = ctx.lies('betrieb'), Bn = ctx.lies('bahnen'), Si = ctx.lies('sicherheit'), pr = L && L.preise || LEER, oe = L && L.oeffnung || LEER, U = U0;
  U.eintritt = zahlOder(pr.eintritt ?? pr.erwachsene, AUFTRAG.eintritt); const gastro = zahlOder(pr.gastro, AUFTRAG.gastro), shop = zahlOder(pr.shop, AUFTRAG.shop);
  U.von = zahlOder(oe.von, AUFTRAG.auf); U.bis = zahlOder(oe.bis, AUFTRAG.zu); U.voll = Math.min(AUFTRAG.voll, zahlOder(L && L.einlassgrenze, AUFTRAG.voll));
  const kt = L && L.kontingent || LEER; U.premium = kt.premium && kt.premium.plaetze >= 0 ? kt.premium.plaetze : AUFTRAG.premium; U.vip = kt.vip && kt.vip.plaetze >= 0 ? kt.vip.plaetze : AUFTRAG.vip;
  U.tagart = L && typeof L.tagart === 'string' ? L.tagart : null; U.erwartet = L && L.gaeste && L.tag !== undefined ? zahlOder(L.gaeste.erwartet, 0) : 0; U.nachfrage = U.erwartet ? zahlOder(L.gaeste.nachfrage, 0) : 0; U.leitungTag = L ? L.tag : 0; U.lenkt = ctx.modus === 'casual';
  for (let i = 0; i < NO; i++) { U.preis[i] = KASSE[i] === 1 ? gastro : KASSE[i] === 2 ? shop : 0; U.ab[i] = PLANAB[i]; U.zu[i] = PLANZU[i]; U.aus[i] = 0; U.satz[i] = 1; U.bahn[i] = null; }
  for (let h = 0; h < HOTELS.length; h++) { const b = L && L.hotels && L.hotels[HOTELS[h].key]; U.zimmer[h] = b && b.belegt >= 0 ? b.belegt : HOTELS[h].zimmer; }
  if (L && L.betriebe) for (const id in L.betriebe) { const b = L.betriebe[id]; for (const i of b.name === KOHLENLORE ? KUECHE.kohlenlore : [NAME.get(b.name)]) if (i !== undefined) { if (b.von >= 0 && b.bis > b.von) { U.ab[i] = b.von; U.zu[i] = b.bis; } if (b.faktor > 0) U.preis[i] = (KASSE[i] === 2 ? AUFTRAG.shop : AUFTRAG.gastro) * b.faktor; } }
  const sb = B && B.sauberkeit; for (let w = 0; w < WELTEN.length; w++) { const v = sb && typeof sb === 'object' ? sb[WELTEN[w]] / 100 : typeof sb === 'number' ? (sb > 1 ? sb / 100 : sb) : NaN; U.sauber[w] = v >= 0 ? v : P.sauber; }
  if (B && B.betriebe) for (const id in B.betriebe) { const b = B.betriebe[id], st = B.stationen && B.stationen[id], aus = b.vonHand === 'zu' || b.ohneStrom || b.satz === 0 || st && st.soll > 0 && st.ist + (st.pause || 0) < 1; for (const i of KUECHE[id] || [NAME.get(b.name)]) if (i !== undefined) { if (aus) U.aus[i] = 1; if (b.satz >= 0) U.satz[i] = b.satz; } }   // von Hand geschlossen, ohne Strom, alles ausverkauft oder niemand im Dienst; satz: Anteil der Karte, den es noch gibt
  if (Bn) for (const o of FAHRT) U.bahn[o.i] = bahnWert(Bn, o);
  U.gewitter = !!(Si && (Si.gewitter || Array.isArray(Si.ablaeufe) && Si.ablaeufe.some(a => a.art === 'gewitter')));
  if (Si && Array.isArray(Si.gestoppt)) for (const g of Si.gestoppt) { const i = NAME.get(g.bahn); if (i !== undefined && ORTE[i].typ === 'fahrt') U.bahn[i] = STILL; }      // Fernstopp der Zentrale
  return U;
}
const STILL = Object.freeze({ proStunde: 0, steht: true });
const OZ = ORTE.map(o => o.typ === 'fahrt' ? 0 : o.typ === 'gastro' || o.typ === 'theke' ? 1 : o.typ === 'stand' ? 2 : o.typ === 'wc' || o.typ === 'hotel' ? 3 : 4);
function uhr(z, U, m) {      // je Minute: was ist offen, wie viele Personen je Minute fertigt jeder Ort ab
  const rm = z.rm ? 1 : 0, park = m >= U.von && m < U.bis && !rm ? 1 : 0, oq = z.oq, offen = U.offen, rate = U.rate;
  for (let i = 0; i < NO; i++) switch (OZ[i]) {
    case 0: { const b = U.bahn[i], steht = b !== null && b.steht; U.steht[i] = steht ? 1 : 0; z.ops[i] = steht ? 0 : b !== null ? b.proStunde : ORTE[i].proStunde; offen[i] = park && !steht ? 1 : 0; rate[i] = steht || rm || !(park || oq[i] > 0) ? 0 : z.ops[i] / 60 * (z.ozu[i] > m ? P.zusatz : 1); break; }
    case 1: { const o = ORTE[i], auf = m >= U.ab[i] && m < U.zu[i] && !U.aus[i] && !(o.pause && m >= o.pause[0] && m < o.pause[1]) && !rm; offen[i] = auf ? 1 : 0; rate[i] = auf || oq[i] > 0 ? RATE[i] : 0; break; }
    case 2: { const auf = m >= U.ab[i] && m < U.zu[i] && !U.aus[i] && !rm; offen[i] = auf ? 1 : 0; rate[i] = auf || oq[i] > 0 ? RATE[i] : 0; break; }
    case 3: offen[i] = rm ? 0 : 1; break;
    default: offen[i] = park && m >= U.ab[i] && m < U.zu[i] ? 1 : 0;
  }
  for (let i = 0; i < NO; i++) z.oof[i] = offen[i];
}
export const abOrt = (z, o) => o.typ === 'stand' ? z.st[o.i - STAND0] : o.ab;

// ---------- Tagesbeginn, Ankunft, Einlass ----------
export function neueKohorte(z, a, n, m) {
  const k = { id: z.ko.length, a, n, g: Math.max(1, Math.round(n / P.gruppe[a])), s: S.VOR, o: -1, ab: VORP, vo: -1, re: 0, zi: -1, tu: -1, hm: 0, bis: 0, an: m, ein: -1, en: 0, h0: 0, w0: 0, m0: 0, bu: 0, ti: 0,
    vz: -1, gr: -1, ff: 0, ru: -1, pr: 0, ho: 0, tk: 0, sh: 0, gs: 0, sz: 0, hv: 0, fm: 0, fz: 0, q0: 0, qs: 0, wa: -1, ws: 0, wq: 0, wm: 0, wx: 0, st: 0, we: 1, zb: 0, zw: 0, zg: 0, zh: 0, zp: 0, zs: 0, ag: 0, as: 0 };
  z.ko.push(k); return k;
}
function ausstatten(z, k, m, U) {   // Bedürfnisse und Budget beim Betreten des Parks
  k.ein = m; k.en = m + P.bleibt[k.a] * (0.75 + 0.5 * rnd(z)); k.h0 = m - 60 - rnd(z) * 100; k.w0 = m - rnd(z) * 100; k.m0 = m; k.bu = P.budget[k.a] * (0.7 + 0.6 * rnd(z)) * (k.pr ? 1.6 : 1); k.sh = rnd(z) < P.showLust ? 1 : 0; k.sz = rnd(z) < P.shopAnteil ? m + 30 + rnd(z) * (k.en - m - 30) : 0;      // sieben von zehn Kohorten kaufen einmal im Shop ein
  k.zp += P.zEintritt * (U.eintritt / AUFTRAG.eintritt - 1);
}
export function leeren(z) {
  z.ko = []; z.pers = null_(NA); z.md = null_(NA); z.amp = null_(NA); z.sp = null_(NA); z.spa = null_(NA); z.spx = null_(NA); z.kr = K.map(k => FLUSS * k[2] * 60); z.tore = null_(NETZ.tore.length); wegeKey(z);
  for (const f of ['oq', 'oan', 'oab', 'opa', 'opb', 'oin', 'ovp', 'ount', 'ores', 'ozu', 'owa', 'okr', 'ess', 'esn', 'orf', 'opn', 'osm']) z[f] = null_(NO); z.ost = new Array(NO).fill(-1); z.ops = ORTE.map(o => o.proStunde || 0); z.oof = null_(NO); z.ov = ORTE.map(() => []);
  z.eq = [[], [], []]; z.ak = []; z.rk = []; z.fort = 0; z.ein = { offen: 1, stopp: 0, kr: [0, 0, 0], wz: 0, von: AUFTRAG.auf, bis: AUFTRAG.zu }; z.rm = null; z.zone = 0;
  z.n = { drin: 0, vor: 0, gekommen: 0, eingelassen: 0, gegangen: 0, abgewiesen: 0, hotel: 0, rueck: 0, wieder: 0, hoechst: 0, hoechstUm: 0 };
  z.geld = { gastro: 0, shop: 0 }; z.sum = { n: 0, zu: 0, zw: 0, zg: 0, zh: 0, zp: 0, zs: 0, zb: 0, wm: 0, wx: 0, wxPremium: 0, wf: 0, wfPremium: 0, fz: 0, tor: 0, torMax: 0, wasser: 0 };
  z.pl = { soll: 0, rest: 0, ank: 0, premium: 0, vip: 0 };
}
export function tagBeginn(z, t, ctx, U) {
  for (let i = 0; z.rm && z.rm.leer == null && i < 240; i++) minute(z, 1440 + i, U, ctx);      // eine Räumung über Mitternacht wird zu Ende gerechnet
  const { sp, spa, spx, tore, rm } = z, offen = z.ein.offen;
  z.schutz = 0; z.tag = t.tag; z.rz = (Math.imul(z.seed | 0, 2654435761) + Math.imul(t.tag, 40503) + Math.floor(ctx.rng() * 2147483647)) | 0; leeren(z);
  if (U.tagart) z.tagart = U.tagart;
  const spitze = z.tagart === 'spitze', preis = Math.max(0.4, Math.min(1.3, 1 - P.preisDehnung * (U.eintritt / AUFTRAG.eintritt - 1)));
  const soll = U.erwartet && U.leitungTag === t.tag ? Math.round(U.erwartet) : Math.round(spitze ? SPITZENTAG.karten * Math.min(1, SPITZENTAG.andrang * preis) : (AUFTRAG.besucher[z.tagart] || AUFTRAG.besucher.haupt) * preis);      // die Leitung kennt Wetter, Ruf und Preise des Tages; fehlt sie, wirkt nur der Eintritt
  const premium = Math.min(U.premium, Math.round(soll * U.premium / AUFTRAG.besucher.haupt / 10) * 10), vip = Math.min(U.vip, soll);
  z.pl = { soll, rest: Math.max(0, soll - premium - vip) * (1 - anteilBis(kurve(spitze), t.minute - U.von + AUFTRAG.auf)), ank: 0, premium, vip, spitze };      // beginnt der Lauf mitten am Tag, fehlen die, die schon dagewesen wären
  HOTELS.forEach((h, hi) => { let rest = Math.round(U.zimmer[hi] * P.zimmer); while (rest > 0) { const n = Math.min(P.kohorte, rest), k = neueKohorte(z, rnd(z) < .6 ? 0 : 1, n, 0); rest -= n;
    k.s = S.HAUS; k.o = h.i; k.ab = h.ab; k.ho = hi + 1; k.tk = 1; k.we = h.welt; ausstatten(z, k, 0, U); k.zp = 0; k.en = 9999; k.bis = 420 + ((rnd(z) * 100) | 0); k.h0 = k.bis - 275 /* hungrig ins Frühstück */; k.w0 = k.bis - 60; k.m0 = k.bis; k.bu *= 1.5; z.oin[h.i] += n; z.n.drin += n; z.n.hotel += n; z.ak.push(k.id); } });
  // Nichts regelt sich von selbst: Was der Parkleiter gesperrt, gestoppt oder geräumt hat, gilt am neuen Tag weiter. In Casual räumt das Personal auf und meldet es.
  // Die Sektortore bleiben in beiden Modi, wie sie stehen: Den Torplan führt die Zentrale (Modul sicherheit).
  z.tore = tore;
  const bleibt = a => sp[a] > 0 && !spa[a] && (spx[a] === 0 || spx[a] > 1440);      // Umleitungen des Personals und abgelaufene Durchsagen enden mit dem Tag
  if (U.lenkt) { const was = [offen ? '' : 'Der Einlass ist wieder frei.', sp.some((_, a) => bleibt(a)) ? 'Sperren und Umleitungen sind aufgehoben.' : '', rm ? 'Die Räumung ist beendet.' : ''].filter(Boolean); if (was.length) ctx.melde({ art: 'gaeste-morgen', ort: 'Park', schwere: 1, text: `Das Personal räumt für den neuen Tag auf. ${was.join(' ')}` }); }
  else { z.ein.offen = offen; sp.forEach((s, a) => { if (bleibt(a)) { z.sp[a] = s; z.spx[a] = Math.max(0, spx[a] - 1440); } });
    if (rm) { z.rm = rm; for (const k of z.ko) { summiere(z, k, 1); k.s = S.WEG; k.re = 5; z.oin[k.o] -= k.n; } z.ak = []; z.n.gegangen = z.n.drin; z.n.drin = 0; } }      // die Hotelgäste warten draußen auf die Entwarnung
  wegeKey(z);
}
const kurve = spitze => spitze ? SPITZENTAG.kurve : P.kurve;
function kommt(z, k, achse) { z.eq[achse].push(k.id); z.n.vor += k.n; z.n.gekommen += k.n; z.pers[VORP] += k.n; }
function ankunft(z, m, U) {       // Gäste erscheinen vor dem Tor und stellen sich an ihre Einlassachse
  const pl = z.pl;
  // pl.rest: wer heute noch nicht gekommen ist. Er verteilt sich auf den Rest der Kurve; verschiebt die Leitung die Öffnung am laufenden Tag, bleibt die Besucherzahl gleich.
  if (U.nachfrage && U.leitungTag === z.tag && pl.soll > 0 && U.nachfrage !== pl.soll) { pl.rest *= U.nachfrage / pl.soll; pl.soll = U.nachfrage; }      // Preis, Wetter oder Saison ändern sich am laufenden Tag: Wer noch nicht da ist, überlegt es sich
  if (pl.rest > 0) { const c = kurve(pl.spitze), x = m - U.von + AUFTRAG.auf, f0 = anteilBis(c, x), f1 = anteilBis(c, x + 1), neu = f1 < 1 ? pl.rest * (f1 - f0) / (1 - f0) : pl.rest; pl.rest -= neu; if (!z.rm) pl.ank += neu; }      // wer während einer Räumung käme, kehrt um
  if (z.rm) return;
  while (pl.ank >= P.kohorte || pl.rest <= 0 && pl.ank >= .5) { const n = Math.min(P.kohorte, Math.round(pl.ank)); pl.ank -= n; const r = rnd(z), k = neueKohorte(z, r < P.anteil[0] ? 0 : r < P.anteil[0] + P.anteil[1] ? 1 : 2, n, m); k.tk = rnd(z) < P.jahreskarte ? 1 : 0; kommt(z, k, k.tk); }
  if (pl.premium > 0 && m >= U.von - 20 && (m - U.von) % 5 === 0) { const n = Math.min(10, pl.premium); pl.premium -= n; const k = neueKohorte(z, 1, n, m); k.pr = 1; kommt(z, k, 2); }
  if (pl.vip > 0 && m >= U.von + 30) { const n = Math.min(AUFTRAG.vip, pl.vip); pl.vip -= n; const k = neueKohorte(z, 2, n, m); k.pr = 2; k.g = 1; kommt(z, k, 2); }
}
// Warum gerade niemand hineinkommt; null heißt: Der Einlass läuft. Braucht nur den Zustand, damit auch lage und befehl es sagen können.
export const einlassGrund = z => z.rm ? 'raeumung' : z.minute < z.ein.von || z.minute >= z.ein.bis - P.letzterEinlass ? 'zeit' : z.tore[0] ? 'tor' : !z.ein.offen ? 'parkleiter' : z.ein.stopp ? 'voll' : null;
const GRUND = { raeumung: 'die Räumung ist nicht aufgehoben', tor: 'das Stahltor ist geschlossen', parkleiter: 'der Einlass ist gestoppt' };
function dien(z, a, m, U, ctx) {  // eine Einlassachse lässt ein, solange ihr Durchsatz reicht
  const E = z.ein, q = z.eq[a];
  while (q.length) { const k = z.ko[q[0]]; if (E.kr[a] < k.n) break;
    if (E.stopp || z.n.drin + z.n.rueck + k.n > U.voll) { if (!E.stopp) { E.stopp = 1; ctx.melde({ art: 'gaeste-einlassstopp', ort: 'Stahltor', schwere: 2, text: `Einlassstopp: ${z.n.drin} Gäste im Park, vor dem Tor warten ${z.n.vor}.` }); } break; }
    E.kr[a] -= k.n; q.shift(); z.n.vor -= k.n; z.n.drin += k.n; if (k.ein < 0) { z.n.eingelassen += k.n; ausstatten(z, k, m, U); } const w = m - Math.max(k.an, U.von); k.wm += Math.max(0, w); k.zw += Math.max(0, w - 10) * P.zTor; z.sum.tor += Math.max(0, w) * k.n; if (w > z.sum.torMax) z.sum.torMax = w; steh(k, m, 0); z.ak.push(k.id); }
}
function kehrtUm(z, k) {          // vom Tor wieder weg: Wer heute schon drin war, zählt als gegangen, die anderen als abgewiesen
  z.n.vor -= k.n; z.pers[VORP] -= k.n; k.s = S.WEG; if (k.ein < 0) z.n.abgewiesen += k.n; else { z.n.gegangen += k.n; summiere(z, k, 1); }
}
function einlass(z, m, U, ctx) {  // drei Achsen, zusammen EINLASS_JE_STUNDE; bei 10.000 im Park hält das Tor
  if (z.n.vor === 0 && !z.ein.stopp && !z.zone) return;
  const E = z.ein, ko = z.ko, g = einlassGrund(z), frei = g === null || g === 'voll';
  if (E.stopp && z.n.drin + z.n.rueck <= U.voll - P.einlassWieder) { E.stopp = 0; ctx.melde({ art: 'gaeste-einlass-offen', ort: 'Stahltor', schwere: 1, text: `Einlass wieder offen: ${z.n.drin} Gäste im Park.` }); }
  if (frei) { for (let a = 2; a >= 0; a--) { E.kr[a] = Math.min(E.kr[a] + P.achsen[a], P.achsen[a] + P.kohorte); dien(z, a, m, U, ctx); }
    for (let a = 2; a >= 0; a--) if (!z.eq[a].length && E.kr[a] > 0) { const b = z.eq[0].length ? 0 : z.eq[1].length ? 1 : z.eq[2].length ? 2 : -1; if (b < 0) E.kr[a] = Math.min(E.kr[a], P.achsen[a]); else { E.kr[b] += E.kr[a]; E.kr[a] = 0; dien(z, b, m, U, ctx); } } }
  for (const q of z.eq) while (q.length) { const k = ko[q[0]]; const w = m - Math.max(k.an, U.von); if (!(m >= U.bis - P.letzterEinlass || w > P.geduldSchlange || (!frei || E.stopp) && w > P.geduldVorTor)) break; q.shift(); kehrtUm(z, k); }
  E.wz = Math.round(z.n.vor / (AUFTRAG.einlassProStunde / 60)); if (!frei || E.stopp) for (const q of z.eq) if (q.length) E.wz = Math.max(E.wz, m - Math.max(ko[q[0]].an, U.von));      // steht das Tor, zählt, wie lange der Vorderste schon wartet
  const zone = z.n.vor > AUFTRAG.wartezone ? 1 : 0; if (zone !== z.zone) { z.zone = zone; if (zone) ctx.melde({ art: 'gaeste-wartezone', ort: 'Vorplatz', schwere: 2, text: `Wartezone voll: ${z.n.vor} Gäste vor dem Tor, überdacht sind ${AUFTRAG.wartezone} Plätze.` }); }
}

// ---------- Warteschlangen ----------
// vz: Zeitfenster gebucht (virtuelle Schlange), gr: aufgerufen und auf dem Weg zur Bahn, ru: Platz reserviert am Ort, zu dem die Kohorte gerade geht.
// Wie viele dürfen anstehen und unterwegs sein, gerechnet in Minuten Durchsatz des Fahrgeschäfts (Durchsatz aus bahnen, sonst Detailbuch C1)?
const proMinute = (z, i) => z.ops[i] / 60;
// So viele Minuten Durchsatz stehen höchstens in der Schlange. Nimmt der Premium-Zugang sein Fünftel, fährt der Letzte nach genau 15 Minuten. Wer darüber hinausgeht, wartet kurz davor.
const GRENZE = AUFTRAG.fenster * (1 - P.premiumAnteil);
const voraus = (z, i, n) => z.oq[i] + z.ount[i] + n <= (AUFTRAG.vorlauf + GRENZE) * proMinute(z, i);      // Nachricht 10 Minuten vorher: Wer jetzt gerufen wird, steht dann höchstens so lange, wie GRENZE sagt (bis dahin sind 10 Minuten Durchsatz weg)
const GRENZE_P = AUFTRAG.fenster * P.premiumAnteil;                           // Schlange am Premium-Zugang
function buche(z, k, i) { z.ov[i].push(k.id); z.ovp[i] += k.n; k.vz = i; }
function rufe(z, k, i, ab) { k.gr = i; k.ff = ab; z.ount[i] += k.n; }      // ab: Beginn des Zeitfensters
function reserviere(z, k, i) { k.ru = i; z.ores[i] += k.n; }
const gibFrei = (z, k) => { if (k.ru >= 0) { z.ores[k.ru] -= k.n; k.ru = -1; } };
function storniere(z, k) { if (k.vz >= 0) { const v = z.ov[k.vz], p = v.indexOf(k.id); if (p >= 0) { v.splice(p, 1); z.ovp[k.vz] -= k.n; } k.vz = -1; } if (k.gr >= 0) { z.ount[k.gr] -= k.n; k.gr = -1; } gibFrei(z, k); }
function anstellen(z, k, i, m, zustand) { if (zustand === S.ANST) z.pers[k.ab] -= k.n; z.oq[i] += k.n; if (k.pr && zustand === S.ANST) { z.opa[i] += k.n; k.ti = -z.opa[i]; } else { z.oan[i] += k.n; k.ti = z.oan[i]; } k.s = zustand; k.o = i; const schon = k.wa === i; k.q0 = m - (schon ? k.ws : 0); k.qs = z.osm[i] - (schon ? k.wq : 0); }      // wer hier schon einmal anstand, dessen Zeit läuft weiter
function merke(z, k, i, m) {      // wie lange eine Kohorte an einer Bahn anstand: ganz (wx) und ohne die Minuten, in denen die Bahn stillstand (wf)
  const w = m - k.q0, f = w - (z.osm[i] - k.qs), s = z.sum; if (w > k.wx) k.wx = w;
  if (k.pr) { if (w > s.wxPremium) s.wxPremium = w; if (f > s.wfPremium) s.wfPremium = f; } else { if (w > s.wx) s.wx = w; if (f > s.wf) s.wf = f; }
}
function verlasse(z, k) {      // aus der Mitte einer Schlange gehen: alle dahinter rücken auf
  const i = k.o, vorn = k.ti < 0; z.oq[i] -= k.n; if (vorn) z.opa[i] -= k.n; else z.oan[i] -= k.n;
  for (const x of z.ko) if (x.o === i && x !== k && (x.s === S.ANST || x.s === S.THEKE)) { if (vorn && x.ti < k.ti) x.ti += k.n; else if (!vorn && x.ti > k.ti) x.ti -= k.n; }
  if (k.s === S.ANST) z.pers[k.ab] += k.n; k.o = -1;
}
// Der Durchsatz ist gefallen und die Schlange länger als 15 Minuten: Wer noch mehr vor sich hätte, geht mit einem neuen Zeitfenster hinaus und wird als Nächster gerufen. Bei gleichem Durchsatz kommt das nicht vor. Wer vorn steht, bleibt.
function kuerze(z, i, m, laenge) {
  for (const k of z.ko.filter(k => k.s === S.ANST && k.o === i && k.ti - z.oab[i] > laenge && k.ti - k.n > z.oab[i]).sort((a, b) => b.ti - a.ti)) { k.wa = i; k.ws = m - k.q0; k.wq = z.osm[i] - k.qs; verlasse(z, k); steh(k, m, 0); if (k.vz < 0 && k.gr < 0) { k.vz = i; z.ov[i].unshift(k.id); z.ovp[i] += k.n; } }
}
const MIT_SCHLANGE = ORTE.filter(SCHLANGE);
function orteTakt(z, m, U, ctx) {
  for (const o of MIT_SCHLANGE) { const i = o.i; let r = U.rate[i];
    if (r > 0) { const vorn = z.opa[i] - z.opb[i]; if (vorn > 0) { const v = Math.min(vorn, r, Math.max(r * P.premiumAnteil, z.opn[i])); z.opb[i] += v; r -= v; } if (z.oan[i] > z.oab[i]) z.oab[i] = Math.min(z.oan[i], z.oab[i] + r); }   // Premium: eigener Zugang mit bis zu einem Fünftel der Plätze; fällt der Durchsatz, mit so vielen, wie die 15 Minuten verlangen
    z.opn[i] = 0;
    if (o.typ !== 'fahrt') continue;
    const v = z.ov[i];                                               // Zeitfenster aufrufen (Nachricht in der App), solange das echte Anstehen bei höchstens 15 Minuten bleibt
    const pm = proMinute(z, i); z.orf[i] = Math.min(z.orf[i] + P.rufTempo * pm, P.kohorte + P.rufTempo * pm);      // gerufen wird gleichmäßig, damit nicht alle zugleich kommen
    for (let p = 0; p < v.length && p < 12 && U.rate[i] > 0 && m < U.bis - AUFTRAG.vorlauf;) { const k = z.ko[v[p]]; if (z.orf[i] < k.n || !voraus(z, i, k.n)) break; if (k.gr >= 0 || k.s === S.ESS && k.bis > m + AUFTRAG.vorlauf + 5) { p++; continue; } v.splice(p, 1); z.ovp[i] -= k.n; k.vz = -1; rufe(z, k, i, m + AUFTRAG.vorlauf); z.orf[i] -= k.n; if (k.s === S.BUM) k.bis = m; }   // wer noch lange beim Essen sitzt, wird übersprungen und bleibt vorn
    if (U.steht[i]) { if (z.ost[i] < 0) z.ost[i] = m; z.osm[i]++;
      if (U.bahn[i].zu && (z.oq[i] > 0 || m < U.bis && mitFenster(z, i) > 0)) { fensterNeu(z, o, m, ctx, m < U.bis ? 'Geschlossen: Das Personal vergibt' : 'schluss'); continue; }      // mit Absicht zu (Parkleiter, Wartung, Parkschluss): Niemand wartet auf eine Bahn, die nicht mehr fährt
      const seit = m - z.ost[i], betroffen = seit === P.fensterNeu || seit === P.fensterGeduld ? mitFenster(z, i) : 0;
      if (betroffen > 0 && seit === P.fensterNeu) { if (U.lenkt) fensterNeu(z, o, m, ctx, 'Das Personal vergibt'); else ctx.melde({ art: 'gaeste-fenster', ort: o.name, schwere: 2, personen: betroffen, text: `${o.name} steht seit ${P.fensterNeu} Minuten, ${betroffen} Gäste haben dort ein Zeitfenster oder stehen an. Zeitfenster neu vergeben?` }); }
      else if (betroffen > 0) fensterNeu(z, o, m, ctx, '');
      if (z.oq[i] > 0 && !z.owa[i] && m - z.ost[i] === P.stillWasser) { if (U.lenkt) wasser(z, o, ctx, true); else ctx.melde({ art: 'gaeste-wartende', ort: o.name, schwere: 2, text: `${o.name} steht seit ${P.stillWasser} Minuten, ${z.oq[i]} Gäste warten. Wasser und Snacks verteilen?` }); }
    } else if (z.ost[i] >= 0) { z.ost[i] = -1; z.owa[i] = 0; }
    if (m >= U.bis && v.length) { for (const id of v) z.ko[id].vz = -1; v.length = 0; z.ovp[i] = 0; } }
}
export const mitFenster = (z, i) => z.oq[i] + z.ount[i] + z.ovp[i];
// Zeitfenster eines stehenden Fahrgeschäfts neu vergeben: Wer dort gebucht hat, gerufen ist oder ansteht, wird frei und wählt sofort neu.
// wer: wer es veranlasst. Leer: niemand, die Gäste geben nach P.fensterGeduld selbst auf und sind verärgert.
export function fensterNeu(z, o, m, ctx, wer) {
  const i = o.i; let n = 0;
  for (const k of z.ko) { if (k.s === S.WEG || k.s === S.VOR) continue; const steht = k.s === S.ANST && k.o === i; if (!steht && k.vz !== i && k.gr !== i) continue;
    n += k.n; if (!wer) k.zw += P.zFenster;
    if (steht) { merke(z, k, i, m); verlasse(z, k); k.s = S.BUM; }
    if (k.vz === i) k.vz = -1; if (k.gr === i) { z.ount[i] -= k.n; k.gr = -1; if (k.s === S.GEH && k.tu === i) k.s = S.BUM; }
    if (k.s === S.BUM) k.bis = m; }
  z.ov[i].length = 0; z.ovp[i] = 0; if (wer === 'schluss') return n;
  ctx.melde({ art: 'gaeste-fenster-neu', ort: o.name, schwere: 1, personen: n, text: wer ? `${wer} die Zeitfenster für ${o.name} neu: ${n} Gäste wählen ein anderes Fahrgeschäft.` : `${n} Gäste geben ihr Zeitfenster für ${o.name} auf. Dort geht seit ${P.fensterGeduld} Minuten nichts.` });
  return n;
}
export function wasser(z, o, ctx, selbst) {
  let n = 0; for (const k of z.ko) if (k.s === S.ANST && k.o === o.i) { k.zb += P.zWasser; n += k.n; }
  z.owa[o.i] = 1; z.sum.wasser += n;
  ctx.melde({ art: 'gaeste-wasser', ort: o.name, schwere: 1, personen: n, text: `${selbst ? 'Das Personal verteilt' : 'Verteilt:'} Wasser und Snacks an ${n} Wartende, ${o.name}.` });
  return n;
}
function einsteigen(z, k, o, m, ausSchlange) { if (!ausSchlange) z.pers[k.ab] -= k.n; z.oin[o.i] += k.n; k.s = S.FAHR; k.o = o.i; k.bis = m + o.dauer; k.fm |= 1 << o.i; k.fz++; if (k.zb < 30) k.zb += P.zFahrt * o.reiz[k.a]; }
function schlange(z, k, m, U) {      // steht eine Kohorte vorn, steigt sie ein oder wird bedient
  const i = k.o, o = ORTE[i];
  if (k.ti < 0 ? z.opb[i] >= -k.ti - 1e-9 : z.oab[i] >= k.ti) {
    k.wm += m - k.q0; if (o.typ === 'fahrt') { merke(z, k, i, m); k.wa = -1; } z.oq[i] -= k.n;
    if (o.typ === 'fahrt') return einsteigen(z, k, o, m, true);
    k.o = -1; zahle(z, k, U, o); steh(k, m, 6); return;
  }
  const w = m - k.q0; k.zw += w > AUFTRAG.fenster ? P.zLang : P.zKurz;
  if (k.ti < 0) z.opn[i] = Math.max(z.opn[i], (-k.ti - z.opb[i]) / Math.max(1, k.q0 + AUFTRAG.fenster - m));      // so viele Premium-Plätze je Minute braucht es, damit diese Kohorte nach 15 Minuten fährt
  if (o.typ === 'fahrt' && U.steht[i]) { if (!z.owa[i]) k.zw += P.zStill; if (m - Math.max(z.ost[i], k.q0) >= P.stillGeduld[z.owa[i]]) { merke(z, k, i, m); verlasse(z, k); k.s = S.BUM; k.bis = m; } }
  else if (o.typ !== 'fahrt' && U.rate[i] <= 0) { verlasse(z, k); k.s = S.BUM; k.bis = m; }
}
function zahle(z, k, U, o) {
  const g = GASTRO_ART[o.art], da = U.satz[o.i], preis = U.preis[o.i] * g[1] * da; z.esn[o.i] += k.n; if (da < 1) k.zh += P.zFehlt * (1 - da);      // Was aus ist, steht nicht auf dem Teller und nicht auf der Rechnung
  k.bu -= preis; k.ag += preis; z.geld.gastro += preis * k.n; k.zb += P.zEssen * g[1] / .6 * da; k.zp += P.zPreis * Math.max(0, U.preis[o.i] / AUFTRAG.gastro - 1);
  k.h0 = g[2] >= P.hungerVoll ? z.minute : Math.min(z.minute, Math.max(k.h0, z.minute - P.hungerVoll) + g[2] * da);
}

// ---------- Ankommen und Entscheiden ----------
function rein(z, k, o, m, zustand) { z.pers[k.ab] -= k.n; z.oin[o.i] += k.n; k.s = zustand; k.o = o.i; k.bis = m + o.dauer; }
function ankommen(z, k, m, U, ctx) {
  const n = k.n, tu = k.tu; if (WELT[k.ab] > 0) k.we = WELT[k.ab];
  if (tu === -1) return steh(k, m, k.gr >= 0 ? 0 : 6 + ((rnd(z) * 12) | 0));
  if (tu === -2) { k.s = S.SHOW; k.bis = AUFTRAG.show + AUFTRAG.showDauer; k.zb += P.zShow; return; }
  if (tu === -3) return hinaus(z, k, m);
  const o = ORTE[tu], i = tu, reserviert = k.ru === i; gibFrei(z, k);
  if (!U.offen[i] || abOrt(z, o) !== k.ab) { if (k.gr === i) { z.ount[i] -= n; k.gr = -1; } return steh(k, m, 1); }
  const voll = !reserviert && z.oin[i] + z.ores[i] + n > o.kap;
  switch (o.typ) {
    case 'fahrt':
      if (k.pr === 2) { z.oab[i] -= n; return einsteigen(z, k, o, m); }   // VIP: Sofortzugang, der Platz fehlt der Schlange
      if (k.pr) return anstellen(z, k, i, m, S.ANST);                 // Premium: eigener Zugang
      if (k.gr === i) { if (m < k.ff) return steh(k, m, k.ff - m);     // zu früh da: das Fenster beginnt erst
        if (z.oq[i] > 0 && z.oq[i] + n > GRENZE * proMinute(z, i)) return steh(k, m, 2);      // die Schlange ist voll: zwei Minuten davor warten
        k.gr = -1; z.ount[i] -= n; return anstellen(z, k, i, m, S.ANST); }
      if (k.vz < 0 && k.gr < 0) buche(z, k, i);                       // ohne Zeitfenster vor der Bahn: buchen und weiter
      return steh(k, m, 2);
    case 'frei': if (voll) return steh(k, m, 2); rein(z, k, o, m, S.FAHR); k.fm |= 1 << i; if (k.zb < 30) k.zb += P.zFahrt * o.reiz[k.a] * .6; return;
    case 'gastro': if (voll) { k.zh += P.zKeinPlatz; return steh(k, m, 4); } rein(z, k, o, m, S.ESS); return zahle(z, k, U, o);
    case 'theke': case 'stand': if (!reserviert && (z.oq[i] + z.ores[i] + n) / RATE[i] > P.thekeGeduld) return steh(k, m, 2); return anstellen(z, k, i, m, S.THEKE);
    case 'shop': if (voll) return steh(k, m, 2); rein(z, k, o, m, S.LADEN); { const preis = U.preis[i] * 1.5; k.bu -= preis; k.as += preis; z.geld.shop += preis * n; k.gs = 1; k.zb += P.zShop; k.zp += P.zPreis * Math.max(0, U.preis[i] / AUFTRAG.shop - 1); } return;
    case 'wc': if (voll) return steh(k, m, 2); rein(z, k, o, m, S.WC); k.w0 = m + rnd(z) * 30; k.zs += P.zSauber * Math.max(0, P.sauber - U.sauber[o.welt]); return;
    default: rein(z, k, o, m, S.HAUS); if (o.typ === 'hotel' && m >= AUFTRAG.hotelBis) k.bis = 9999; k.m0 = m + o.dauer;
  }
}
function fertig(z, k, m, U, ctx) {  // eine Fahrt, ein Essen, ein Aufenthalt endet: zurück auf den Weg vor der Tür
  if (z.schutz && k.s === S.HAUS && ORTE[k.o].typ === 'halle' && m < U.bis && m < k.en && k.gr < 0 && m - k.h0 < P.hungerVoll * .9) { k.bis = m + ORTE[k.o].dauer; return; }      // draußen blitzt es noch
  if (k.s !== S.BUM && k.s !== S.SHOW) { z.oin[k.o] -= k.n;
    if (z.rm) { k.s = S.RAUS; return; }
    z.pers[k.ab] += k.n; k.o = -1; }
  waehle(z, k, m, U, ctx);
}
const kannShop = (k, U) => { let p = Infinity; for (const o of LAEDEN) if (U.preis[o.i] < p) p = U.preis[o.i]; return k.bu >= p * 1.5; };
function naechster(z, k, liste, U, nurWelt) { let b = null, bd = Infinity; const dist = DIST[k.ab]; for (const o of liste) { if (!U.offen[o.i] || o.typ === 'shop' && k.bu < U.preis[o.i] * 1.5 || z.oin[o.i] + z.ores[o.i] + k.n > o.kap || nurWelt && o.welt !== nurWelt) continue; const d = dist[o.ab]; if (d < bd) { bd = d; b = o; } } return b; }
function essenWahl(z, k, m, U, hunger, nurWelt) {
  let b = null, bs = Infinity; const gross = hunger >= 0.75;
  for (const o of ESSEN) { const i = o.i; if (!U.offen[i] || nurWelt && o.welt !== nurWelt || !nurWelt && k.bu < U.preis[i] * GASTRO_ART[o.art][1]) continue;      // nurWelt: Hotelgäste nach Parkschluss, das geht aufs Zimmer
    if (o.nurHotelBis && m < o.nurHotelBis && !k.ho || o.nurHotelAb && m >= o.nurHotelAb && !k.ho) continue;
    if (o.typ === 'gastro' ? z.oin[i] + z.ores[i] + k.n > o.kap * U.satz[i] : (z.oq[i] + z.ores[i] + k.n) / RATE[i] > P.thekeGeduld * U.satz[i]) continue;      // kommt die Küche nicht nach oder fehlt Ware, bleiben Tische frei
    const satt = GASTRO_ART[o.art][2] >= P.hungerVoll, s = DIST[k.ab][abOrt(z, o)] + (satt === gross ? 0 : 160) + (U.preis[i] / AUFTRAG.gastro - 1) * P.preisWeg + rnd(z) * 80; if (s < bs) { bs = s; b = o; } }
  return b;
}
function fahrtWahl(z, k, m, U) {   // Wunschbahn: ist sie voll, bucht die Kohorte in der App ein Zeitfenster und nimmt solange eine Bahn, die gleich Platz hat
  if (m >= U.bis - 5) return null;
  let best = null, bs = 0, wunsch = null, ws = 0, wunschFrei = false; const sucht = k.vz < 0 && !k.pr, dist = DIST[k.ab], n = k.n;
  for (const o of FAHRT) { const i = o.i; if (U.rate[i] <= 0 || !U.offen[i]) continue;
    const pm = proMinute(z, i), frei = k.pr === 2 || (k.pr ? z.opa[i] - z.opb[i] + z.ores[i] + n <= GRENZE_P * pm : z.ov[i].length === 0 && z.oq[i] + z.ount[i] + n <= GRENZE * pm); if (!frei && !sucht) continue;
    const laune = o.reiz[k.a] * (k.fm & (1 << i) ? .3 : 1) * (.8 + .4 * rnd(z)), weg = dist[o.ab] / GEHMIN, wart = (z.oq[i] + z.ount[i]) / pm;
    if (sucht) { const s1 = laune / (1 + (weg + (wart + z.ovp[i] / pm) * .5) / 25); if (s1 > ws) { ws = s1; wunsch = o; wunschFrei = frei; } }
    if (frei) { const s2 = laune / (1 + (weg + wart) / 20); if (s2 > bs) { bs = s2; best = o; } } }
  if (wunsch && !wunschFrei) buche(z, k, wunsch.i);
  if (WELT[k.ab] === 4 || rnd(z) < .15) for (const o of FREIE) { if (!U.offen[o.i] || z.oin[o.i] + z.ores[o.i] + n > o.kap || k.fm & (1 << o.i)) continue; const s = o.reiz[k.a] * .6 / (1 + dist[o.ab] / 1400) * (.8 + .4 * rnd(z)); if (s > bs) { bs = s; best = o; } }
  return bs > P.fahrtLust ? best : null;
}
function bummelZiel(z, k, nurWelt) {
  const r = rnd(z); let w = nurWelt || (k.vz >= 0 && r < .5 ? ORTE[k.vz].welt : r < .55 ? k.we : r < .85 ? k.we % 4 + 1 : 1 + ((rnd(z) * 4) | 0));
  const l = BUMMEL[k.a][w - 1], x = rnd(z) * l[l.length - 1][1]; let i = 0; while (l[i][1] < x) i++;
  const ab = l[i][0]; return z.sp[ab] || z.amp[ab] === 2 ? -1 : ab;
}
function showPlatz(z) { let b = -1, bd = Infinity; for (const ab of HAFEN) { if (z.sp[ab] === 2) continue; const d = z.pers[ab] / A[ab].fl + rnd(z) * .4; if (d < bd) { bd = d; b = ab; } } return b; }
function zuOrt(z, k, o, heim) {      // losgehen und den Platz dort sichern: Fenster an der Bahn, Sitzplatz, Platz im Laden
  if (!o || !los(z, k, abOrt(z, o), o.i, heim)) return false;
  if (o.typ === 'fahrt' && !k.pr) { if (k.gr !== o.i) rufe(z, k, o.i, 0); } else if (o.typ !== 'hotel') reserviere(z, k, o.i);
  return true;
}
export function waehle(z, k, m, U, ctx) {
  gibFrei(z, k);
  if (z.rm) return fliehe(z, k, m, U.lenkt);
  const zu = m >= U.bis, eigen = k.ho && zu ? HOTELS[k.ho - 1].welt : 0;      // Hotelgäste bleiben nach Parkschluss in ihrer Welt
  if (k.gr >= 0) { const o = ORTE[k.gr], frueh = k.ff - m - Math.ceil(DIST[k.ab][o.ab] / GEHMIN); if (frueh > 0 && U.rate[o.i] > 0) return steh(k, m, frueh); if (U.rate[o.i] > 0 && zuOrt(z, k, o)) return; z.ount[o.i] -= k.n; k.gr = -1; }      // losgehen, sodass die Gruppe zum Beginn ihres Fensters da ist
  if (k.ho) { if (m >= AUFTRAG.hotelBis) { storniere(z, k); if (zuOrt(z, k, HOTELS[k.ho - 1], 1)) return; return steh(k, m, 5); } }
  else if (zu || m >= k.en) { storniere(z, k);
    if (!k.gs && k.sz && !zu && kannShop(k, U)) { k.gs = 1; if (zuOrt(z, k, naechster(z, k, LAEDEN, U))) return; }      // der Ausgang führt am Shop vorbei
    if (zu && k.gs < 2 && (m - k.h0) / P.hungerVoll > .7 && m < 1290 && rnd(z) < .25) { k.gs = 2; if (zuOrt(z, k, essenWahl(z, k, m, U, 1, 1))) return; }   // Maschinen bis 22 Uhr
    if (los(z, k, VORP, -3, 1)) return; return steh(k, m, 5); }
  if (k.sh && !z.schutz && m >= AUFTRAG.show - 30 && m < AUFTRAG.show + 8) { const ab = showPlatz(z); if (ab >= 0 && los(z, k, ab, -2)) return; }
  if (m - k.w0 >= P.wcAlle) { if (zuOrt(z, k, naechster(z, k, WCS, U, eigen))) return; k.w0 += 5; k.zs += .3; }      // alles besetzt: in fünf Minuten noch einmal
  const hunger = (m - k.h0) / P.hungerVoll;
  if (eigen && m < AUFTRAG.hotelBis - 30 && rnd(z) < P.abendLust && zuOrt(z, k, essenWahl(z, k, m, U, hunger, eigen))) return;      // nach Parkschluss sitzen Hotelgäste in Kneipe, Bar und Restaurant ihrer Welt, auch ohne Hunger
  if (m >= k.hv && hunger >= (m >= 690 && m < 840 ? .5 : m >= 1050 && m < 1170 ? .8 : .9)) { if (zuOrt(z, k, essenWahl(z, k, m, U, hunger, eigen))) return; k.hv = m + 8; if (hunger > 1.1) k.zh += P.zHunger; }   // nichts frei: in acht Minuten noch einmal
  if (m - k.m0 >= P.pauseAlle[k.a]) { k.m0 = m; if (zuOrt(z, k, k.ho && !zu ? HOTELS[k.ho - 1] : k.pr && U.offen[LOUNGE.i] && z.oin[LOUNGE.i] + z.ores[LOUNGE.i] + k.n <= LOUNGE.kap ? LOUNGE : null)) return; }
  if (!zu) {
    if (!k.gs && k.sz && m >= k.sz && kannShop(k, U) && zuOrt(z, k, naechster(z, k, LAEDEN, U))) return;
    if (rnd(z) < .004 && zuOrt(z, k, naechster(z, k, INFOS, U))) return;
    if (zuOrt(z, k, fahrtWahl(z, k, m, U))) return;
    if (z.schutz) { if (zuOrt(z, k, naechster(z, k, HALLEN, U))) return; return steh(k, m, 5); }      // Gewitter: in die nächste Halle mit Platz; ist keine frei, unterstellen und wieder fragen
  }
  const ab = bummelZiel(z, k, eigen); if (ab >= 0 && ab !== k.ab && los(z, k, ab, -1, eigen ? 1 : 0)) return;
  steh(k, m, 8);
}
function hinaus(z, k, m) {       // durch einen Ausgang: die Kohorte verlässt den Park, ihre Werte gehen in die Tagessumme
  const n = k.n, e = AUSG[k.ab]; storniere(z, k); z.pers[k.ab] -= n; z.n.drin -= n; z.n.gegangen += n; k.s = S.WEG; k.re = 0; z.fort++; summiere(z, k, 1);
  if (z.rm && e >= 0) { const r = z.rm; r.raus[e] += n; r.zuletzt[e] = r.sek; r.sammel[NETZ.ausgaenge[e].sammel] += n; k.re = wegDraussen(e, k.ho ? HOTELS[k.ho - 1].ab : VORP); }      // k.re > 0 heißt draußen: wegen der Räumung gegangen
}
function summiere(z, k, vz) {    // Werte einer Kohorte in die Tagessumme (vz = 1) oder, wenn sie zurückkommt, wieder heraus (vz = -1)
  const n = k.n * vz, s = z.sum; s.n += n; s.zu += zufrieden(k) * n; s.zw += k.zw * n; s.zg += k.zg * n; s.zh += k.zh * n; s.zp += k.zp * n; s.zs += k.zs * n; s.zb += k.zb * n; s.wm += k.wm * n; s.fz += k.fz * n;
}
export const zufrieden = k => Math.max(0, Math.min(100, P.basis + k.zb - k.zw - k.zg - k.zh - k.zp - k.zs));

// ---------- Gedränge ----------
function ampel(z, m, U, ctx) {
  let neuerStand = false; const pers = z.pers, amp = z.amp, md = z.md, spx = z.spx;
  for (let a = 0; a < NA; a++) { const alt = amp[a]; if (pers[a] === 0 && alt === 0 && spx[a] === 0 && !z.spa[a]) continue;
    const d = pers[a] * IFL[a] / 10; if (d > md[a]) md[a] = d;
    if (spx[a] && m >= spx[a]) { spx[a] = 0; if (z.sp[a] === 1 && !z.spa[a]) { z.sp[a] = 0; neuerStand = true; } }
    const neu = d >= AUFTRAG.rot ? 2 : d >= AUFTRAG.gelb ? (alt === 2 && d >= AUFTRAG.rot - .5 ? 2 : 1) : alt >= 1 && d >= AUFTRAG.gelb - .4 ? 1 : 0; amp[a] = neu;
    if (neu === 0 && z.spa[a]) { z.spa[a] = 0; if (z.sp[a] === 1) { z.sp[a] = 0; neuerStand = true; ctx.melde({ art: 'gaeste-umleitung-ende', ort: A[a].n, abschnitt: a, schwere: 1, text: `Umleitung aufgehoben: ${A[a].n} ist wieder frei.` }); } }      // auch während einer Räumung und nach einem Moduswechsel
    if (neu === alt || z.rm) continue;
    if (neu > alt) ctx.melde({ art: 'gaeste-gedraenge', ort: A[a].n, abschnitt: a, schwere: neu === 2 ? 3 : 1, dichte: Math.round(d * 100) / 100, text: neu === 2 ? `Gedränge rot: ${A[a].n} mit ${komma(d)} Personen pro m². ${U.lenkt ? 'Das Personal leitet über den zweiten Zugang um.' : 'Umleiten?'}` : `Gedränge gelb: ${A[a].n} mit ${komma(d)} Personen pro m².` });
    if (U.lenkt && neu === 2 && !z.sp[a]) { z.sp[a] = 1; z.spa[a] = 1; neuerStand = true; } }
  if (neuerStand) wegeKey(z);
}

// ---------- Gewitter ----------
// Durchsage der Zentrale: Wer draußen ist, geht in Hallen, Restaurants und Bahnen unter Dach; wer an einer stehenden Bahn wartet, wählt neu. Ende: Die Hallen leeren sich in einer Viertelstunde.
export function schutz(z, m, ctx, an) {
  z.schutz = an ? 1 : 0; let n = 0;
  if (an) for (const o of FAHRT) if (z.ost[o.i] >= 0 && mitFenster(z, o.i) > 0) fensterNeu(z, o, m, ctx, 'Gewitter: Das Personal vergibt');
  for (const k of z.ko) {
    if (an && (k.s === S.BUM || k.s === S.SHOW)) { k.bis = m; n += k.n; } else if (an && k.s === S.GEH && (k.tu === -1 || k.tu === -2)) { steh(k, m, 0); n += k.n; }
    else if (!an && k.s === S.HAUS && ORTE[k.o].typ === 'halle') { k.bis = m + ((rnd(z) * 15) | 0); n += k.n; } }
  return n;
}
export const hallen = z => HALLEN.reduce((s, o) => ({ personen: s.personen + z.oin[o.i], plaetze: s.plaetze + o.kap }), { personen: 0, plaetze: 0 });

// ---------- Räumung ----------
const FELDER = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) * NETZ.feld;
export const sammelMeter = e => FELDER(NETZ.ausgaenge[e].at, NETZ.sammelplaetze[NETZ.ausgaenge[e].sammel].at);      // Luftlinie vom Ausgang zu seinem Sammelplatz
// Minuten vom Ausgang über den Sammelplatz außen herum zum eigenen Eingang des Hotels oder zum Stahltor
const wegDraussen = (e, ab) => Math.ceil((sammelMeter(e) + FELDER(NETZ.sammelplaetze[NETZ.ausgaenge[e].sammel].at, A[ab].m)) * P.umweg / GEHMIN);
export const keinAusgang = (z, dazu = []) => NETZ.ausgaenge.every(a => z.sp[a.ab] === 2 || dazu.includes(a.ab));
export function raeumungStart(z, m) {
  const auf = NETZ.ausgaenge.filter((a, e) => z.sp[a.ab] === 2 || e === 0 && z.tore[0]).map(a => a.name); for (const { ab } of NETZ.ausgaenge) z.sp[ab] = z.spa[ab] = z.spx[ab] = 0; z.tore[0] = 0; wegeKey(z);      // alle Ausgänge offen, auch vorher gesperrte und das Stahltor
  z.rk = []; z.n.rueck = z.n.wieder = 0; z.schutz = 0;
  const r = z.rm = { ab: m, geoeffnet: auf, sek: 0, n0: z.n.drin, raus: null_(NETZ.ausgaenge.length), zuletzt: null_(NETZ.ausgaenge.length), voll: null_(NETZ.ausgaenge.length), stau: null_(NETZ.ausgaenge.length), sammel: null_(NETZ.sammelplaetze.length), leer: null, vorTor: z.n.vor };
  for (const q of z.eq) q.length = 0;
  for (const i of ORTE.keys()) { z.ov[i].length = 0; z.ovp[i] = z.ount[i] = z.ores[i] = z.oq[i] = 0; z.oan[i] = z.oab[i] = z.opa[i] = z.opb[i] = 0; z.okr[i] = 0; }
  const fahren = null_(NO), schon = null_(NO), reaktion = P.reaktion; for (const k of z.ko) if (k.s === S.FAHR) fahren[k.o]++;
  for (const k of z.ko) { k.vz = k.gr = k.ru = -1; k.st = 0;
    switch (k.s) { case S.WEG: case S.RAUS: break;
      case S.VOR: kehrtUm(z, k); k.re = 5; break;      // vor dem Tor: gehen zum Sammelplatz Süd
      case S.GEH: case S.BUM: case S.SHOW: case S.THEKE: k.o = -1; steh(k, m, 1 + ((rnd(z) * reaktion[0]) | 0)); break;      // Durchsage hören, Familie sammeln, losgehen
      case S.FAHR: { const o = ORTE[k.o]; if (o.typ === 'fahrt') { k.bis = m + Math.ceil((AUFTRAG.bahnRaeumung[o.id] || AUFTRAG.bahnRaeumung.sonst) * ++schon[k.o] / fahren[k.o]); break; } }      // Bahnen halten: Fahrgäste kommen nach und nach über Stege und Treppen, die letzten zum Zeitziel des Auftrags
      default: if (k.s !== S.ANST) z.oin[k.o] -= k.n; k.s = S.RAUS; k.bis = m + 1 + ((rnd(z) * reaktion[1]) | 0); } }
  return r;
}
export function raeumungAus(z, m) {     // Entwarnung: Wer noch im Park ist, bleibt und macht weiter, wo er steht. Hotelgäste gehen von den Sammelplätzen zurück in ihr Hotel. Tagesgäste kommen vor 15 Uhr im Lauf einer Stunde wieder ans Stahltor, wenn sich der Rest ihres Tages noch lohnt; später fahren sie heim
  z.rm = null; for (const k of z.ko) if (k.s === S.WEG) {
    if (k.ho) { k.bis = m + k.re; z.rk.push(k.id); z.n.rueck += k.n; continue; }
    if (!k.re) continue; const an = m + k.re + ((rnd(z) * P.wiederIn) | 0);
    if (m < P.wiederBis && (k.ein < 0 || k.en > an + P.wiederRest)) { k.bis = an; z.rk.push(k.id); z.n.wieder += k.n; } else k.re = 0;
  } else if (k.s === S.RAUS) { k.ab = ORTE[k.o].ab; k.o = -1; z.pers[k.ab] += k.n; steh(k, m, 0); } else if (k.s === S.GEH && k.zi === -2) steh(k, m, 0);
}
function rueckkehr(z, m) {
  z.rk = z.rk.filter(id => { const k = z.ko[id]; if (m < k.bis) return true;
    if (!k.ho) { z.n.wieder -= k.n; if (k.ein < 0) z.n.abgewiesen -= k.n; else { z.n.gegangen -= k.n; summiere(z, k, -1); } k.s = S.VOR; k.ab = VORP; k.re = 0; k.an = m; kommt(z, k, k.pr ? 2 : k.tk); z.n.gekommen -= k.n; return false; }      // gekommen sind sie schon einmal, ihr Ticket gilt weiter
    const h = HOTELS[k.ho - 1], n = k.n; summiere(z, k, -1); z.n.rueck -= n; z.n.gegangen -= n; z.n.drin += n; z.oin[h.i] += n; z.ak.push(id);
    k.s = S.HAUS; k.o = h.i; k.ab = h.ab; k.we = h.welt; k.re = 0; k.st = 0; k.bis = m >= AUFTRAG.hotelBis ? 9999 : m + 10; return false; });
}
function ausDemHaus(z, k, m, lenkt) {      // durch die Tür eines Gebäudes; Halle und Hotels haben Fluchttüren zu ihrer Notgasse
  const o = ORTE[k.o]; if (z.okr[o.i] < k.n) return; z.okr[o.i] -= k.n;
  const T = fluchtTab(z, m, lenkt), g = o.flucht, nah = g >= 0 ? Math.min(A[g].l / 2, P.hallentuer) : Infinity;
  if (g >= 0 && z.sp[g] !== 2 && T.d[o.ab] > nah && z.pers[g] + k.n <= KAP[g]) { k.ab = g; z.pers[g] += k.n; k.s = S.GEH; k.zi = -2; k.tu = -3; k.vo = -1; k.re = nah; k.o = -1; return; }
  if (z.pers[o.ab] + k.n > fasst(z, o.ab) && z.pers[o.ab] > 0) { z.okr[o.i] += k.n; return; }
  k.ab = o.ab; z.pers[k.ab] += k.n; k.o = -1; fliehe(z, k, m, lenkt);
}

// ---------- Eine Parkminute ----------
export function minute(z, m, U, ctx) {
  z.minute = m; uhr(z, U, m); if (m % 15 === 0) for (let i = 0; i < NO; i++) { z.ess[i] = z.esn[i]; z.esn[i] = 0; }      // Essen je Viertelstunde, für den Verbrauch der Küchen
  if (m === U.von) { const g = GRUND[einlassGrund(z)]; if (g) ctx.melde({ art: 'gaeste-einlass-zu', ort: 'Stahltor', schwere: 2, text: `Der Park öffnet, aber ${g}. Es kommt niemand hinein.` }); }
  if (z.rk.length) rueckkehr(z, m);
  ankunft(z, m, U); if (!z.rm) einlass(z, m, U, ctx);
  if (z.n.drin === 0 && z.n.vor === 0) { if (z.rm && z.rm.leer == null) raeumungEnde(z, ctx); return; }
  orteTakt(z, m, U, ctx); wegStand(z);
  const ko = z.ko, ak = z.ak, kr = z.kr, amp = z.amp, lenkt = U.lenkt, teile = z.rm && z.rm.leer == null ? 6 : 1, sek = 60 / teile, n = ak.length;
  for (let t = 0; t < teile; t++) {
    for (let i = 0; i < NK; i++) { const c = KC[i] * sek, v = kr[i] + c, max = c > 2 * P.kohorte ? c : 2 * P.kohorte; kr[i] = v > max ? max : v; }
    if (z.rm) for (let i = 0; i < NO; i++) z.okr[i] = Math.min(z.okr[i] + FLUSS * P.haustuer * sek, 2 * P.kohorte);
    for (let i = 0; i < n; i++) { const k = ko[ak[i]], s = k.s;
      if (s === S.GEH) { const r = geh(z, k, sek, k.zi === -2 ? fluchtTab(z, m, lenkt) : tab(z, k.zi, k.hm)); if (t === 0 && amp[k.ab] !== 0) k.zg += amp[k.ab] === 2 ? P.zRot : P.zGelb;
        if (r === 1) ankommen(z, k, m, U, ctx); else if (r === 2) { if (k.tu >= 0 && k.gr === k.tu) { z.ount[k.gr] -= k.n; k.gr = -1; } if (k.zi === -2) steh(k, m, 1); else waehle(z, k, m, U, ctx); } }
      else if (s === S.WEG || s === S.VOR) continue;
      else if (s === S.ANST || s === S.THEKE) { if (t === 0) schlange(z, k, m, U); }
      else if (s === S.RAUS) { if (m >= k.bis) ausDemHaus(z, k, m, lenkt); }
      else if (t === 0 && m >= k.bis) { if ((s === S.BUM || s === S.SHOW) && amp[k.ab] !== 0) k.zg += amp[k.ab] === 2 ? P.zRot * 3 : P.zGelb * 3; fertig(z, k, m, U, ctx); }
    }
    if (z.rm && z.rm.leer == null) { const r = z.rm; r.sek += sek; NETZ.ausgaenge.forEach((a, e) => { if (z.pers[a.ab] > r.voll[e]) r.voll[e] = z.pers[a.ab]; const zu = ZUBRINGER[e], d = z.pers[zu] / A[zu].fl; if (d > r.stau[e]) r.stau[e] = d; }); if (z.n.drin === 0) raeumungEnde(z, ctx); }
  }
  if (z.fort) { let w = 0; for (let i = 0; i < ak.length; i++) if (ko[ak[i]].s !== S.WEG) ak[w++] = ak[i]; ak.length = w; z.fort = 0; }   // wer fort ist, wird nicht mehr durchlaufen
  for (const { i } of FAHRT) if (U.rate[i] > 0 && z.oan[i] - z.oab[i] > AUFTRAG.fenster * U.rate[i]) kuerze(z, i, m, AUFTRAG.fenster * U.rate[i]);      // am Ende der Minute, damit es auch für die gilt, die gerade erst kamen
  ampel(z, m, U, ctx);
  if (z.n.drin > z.n.hoechst) { z.n.hoechst = z.n.drin; z.n.hoechstUm = m; }
  if (m === AUFTRAG.show && m < U.bis && !z.rm) ctx.melde({ art: 'gaeste-show', ort: 'Hafenbecken', schwere: 1, text: z.schutz ? 'Gewitter: Die Abendshow am Hafenbecken fällt aus.' : `Abendshow am Hafenbecken: ${z.ko.reduce((s, k) => s + (k.s === S.SHOW ? k.n : 0), 0)} Gäste schauen zu.` });
}
function raeumungEnde(z, ctx) { const r = z.rm; r.leer = r.sek; ctx.melde({ art: 'gaeste-geraeumt', ort: 'Park', schwere: 2, minuten: Math.round(r.sek / 6) / 10, text: `Park geräumt: ${r.n0} Gäste in ${komma(r.sek / 60)} Minuten an den Sammelplätzen (Ziel ${AUFTRAG.raeumungZiel}).` }); }

export function verteilung(z) {  // wo die Gäste im Park gerade sind (Auftrag Kapitel 2)
  const v = { gassen: 0, wartebereiche: 0, fahrgeschaefte: 0, restaurants: 0, shopsHotelsService: 0 };
  for (const k of z.ko) switch (k.s) { case S.VOR: case S.WEG: break; case S.GEH: case S.BUM: case S.SHOW: case S.THEKE: v.gassen += k.n; break; case S.ANST: v.wartebereiche += k.n; break; case S.FAHR: v.fahrgeschaefte += k.n; break; case S.ESS: v.restaurants += k.n; break; default: v.shopsHotelsService += k.n; }
  return v;
}

// ---------- Regler Gästezahl (Auftrag Kapitel 17): setzt Kohorten nach der Planungsannahme des Auftrags in den Park ----------
export function regler(z, wert, m, U) {
  uhr(z, U, m); const da = () => z.n.drin + z.n.rueck;
  for (const k of z.ko) if (k.en === -1 && k.s !== S.WEG) { k.en = m + P.bleibt[k.a] / 2; if (k.s === S.GEH && k.tu === -3) steh(k, m, 0); }      // wer nach dem vorigen Reglerstand gehen sollte, bleibt; unten wird neu entschieden
  const ist = Object.values(verteilung(z)), fehlt = P.verteilung.map((t, j) => t * wert - ist[j]), gewichtet = (liste, w) => { let s = 0; const c = liste.map(o => (s += w(o))); if (!(s > 0)) return null; const x = rnd(z) * s; return liste[c.findIndex(y => y >= x)]; };
  const aufWeg = k => { const l = BUMMEL[k.a][4], x = rnd(z) * l[l.length - 1][1]; let i = 0; while (l[i][1] < x) i++; k.ab = l[i][0]; k.we = WELT[k.ab]; z.pers[k.ab] += k.n; steh(k, m, (rnd(z) * 8) | 0); };
  while (da() + P.kohorte <= wert) {
    const r0 = rnd(z), k = neueKohorte(z, r0 < P.anteil[0] ? 0 : r0 < P.anteil[0] + P.anteil[1] ? 1 : 2, P.kohorte, m - 120); z.n.gekommen += k.n; z.n.eingelassen += k.n; z.n.drin += k.n; z.ak.push(k.id);
    ausstatten(z, k, m - 60 - ((rnd(z) * 180) | 0), U); k.zp = 0;
    let c = 0; for (let j = 1; j < 5; j++) if (fehlt[j] > fehlt[c]) c = j; fehlt[c] -= k.n;                  // dorthin, wo zur Planungsannahme am meisten fehlt
    if (c === 0) { aufWeg(k); continue; }
    if (c === 1) { const o = gewichtet(FAHRT.filter(o => U.offen[o.i]), o => Math.max(0, GRENZE * proMinute(z, o.i) - z.oq[o.i])); if (o && z.oq[o.i] + k.n <= GRENZE * proMinute(z, o.i)) { k.ab = o.ab; k.we = o.welt; z.pers[k.ab] += k.n; anstellen(z, k, o.i, m, S.ANST); } else { if (o) buche(z, k, o.i); aufWeg(k); } continue; }
    const liste = c === 2 ? FAHRT : c === 3 ? ESSEN.filter(o => o.typ === 'gastro') : [...LAEDEN, ...WCS];
    const o = gewichtet(liste.filter(o => U.offen[o.i] && (o.typ === 'fahrt' || z.oin[o.i] + k.n <= o.kap)), o => o.typ === 'fahrt' ? RATE[o.i] * o.dauer : o.kap - z.oin[o.i]);
    if (!o) { aufWeg(k); continue; }
    k.ab = o.ab; k.we = o.welt; k.o = o.i; z.oin[o.i] += k.n; k.s = o.typ === 'fahrt' ? S.FAHR : o.typ === 'gastro' ? S.ESS : o.typ === 'shop' ? S.LADEN : S.WC; k.bis = m + 1 + ((rnd(z) * o.dauer) | 0); if (o.typ === 'gastro') k.h0 = m;
  }
  let gehen = 0; for (let i = z.ko.length - 1; i >= 0 && da() - gehen > wert; i--) { const k = z.ko[i]; if (k.s !== S.WEG && k.s !== S.VOR && !k.ho) { k.en = -1; gehen += k.n; } }   // die zuletzt Gekommenen gehen
  return gehen;
}
