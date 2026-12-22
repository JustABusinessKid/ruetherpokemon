// Rabino Expo, System „Downline“: die Logik, rein und ohne DOM (test/jahr/m03-expo-b-downline.test.mjs).
// Man rekrutiert Exemplare aus der Box in die eigene Downline. Solange sie drin sind, sind sie gesperrt (api.lock: kein Team, keine
// Fusion, kein Verkauf, kein Füttern). Jedes zahlt je Tag Provision in einen Topf, je Woche mal 1,5, seltenere mehr. Der Topf wird erst
// beim Aussteigen ausgezahlt, und Aussteigen ist endgültig. An einem geheimen Tag zwischen dem 18. und dem 25.3. bricht die Pyramide
// zusammen: Wer dann noch drin ist, verliert den Topf, die Exemplare kommen trotzdem zurück.
// Der Topf ist eine reine Funktion aus Mitgliedern und Zeit: verpasste Tage, eine verstellte Uhr oder ein alter Stand rechnen sich von selbst.
import { RUETHER_BY_ID, RARITY_BY_ID } from '../../../data.js';
import { von } from '../../kern.js';

export const PLAETZE = 10;                                                   // die Pyramide: 1 + 2 + 3 + 4
export const SATZ = { normal: 20, selten: 40, episch: 80, legendaer: 160 };  // Provision je Exemplar und Tag in Woche 1
export const JE_WOCHE = 1.5;
export const MODULE = ['2027-03-01', '2027-03-08', '2027-03-15', '2027-03-22']; // jeden Montag ein Modul
const START = von(MODULE[0]), ENDE = von('2027-03-26');                      // ab dem 26.3. verdient niemand mehr
// Der geheime Tag, für alle gleich: fest aus einem Wort gerechnet, damit er nicht als Datum im Code steht. Zwischen dem 18. und dem
// 25.3., zwischen 10 und 17 Uhr (nichts verlangt, nachts zu spielen).
const wort = [...'rabino-empire-downline'].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
export const KOLLAPS = von(`2027-03-${18 + (wort % 8)}T${10 + ((wort >>> 8) % 8)}:00`);

const H = 3_600_000;
const tag0 = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
const plus = (t, n) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime(); };
const nat = n => (Number.isFinite(+n) ? Math.max(0, Math.floor(+n)) : 0);

// Warnstufe: 0 = Ruhe, 1 bis 3 = drei, zwei, einen Tag vor dem Zusammenbruch (und am Tag selbst), 4 = zusammengebrochen.
// Daran hängen Ticker („Alles läuft super!“ immer öfter), Viktors Crash-Gerücht und die Verspätung der Auszahlung.
export function stufe(t) {
  if (+t >= KOLLAPS) return 4;
  const tage = Math.round((tag0(KOLLAPS) - tag0(+t)) / 86_400_000);
  return tage > 3 ? 0 : tage === 3 ? 1 : tage === 2 ? 2 : 3;
}
export const VERSPAETUNG = [0, 6, 12, 18, 18]; // Stunden nach Mitternacht, je Warnstufe: „Die Auszahlungen kommen verspätet.“
// Modul (0 bis 3) eines Zeitpunkts und der Faktor der Woche
export const modulOf = t => Math.max(0, MODULE.filter(m => von(m) <= +t).length - 1);
export const faktor = t => JE_WOCHE ** modulOf(t);
export const satz = (m, t) => Math.round((SATZ[m.rarity] || 0) * faktor(t));
// Wann die Provision des Tages (Beginn tag) im Topf landet: am nächsten Morgen, mit der Verspätung der Warnstufe
export const faellig = tag => { const n = plus(tag, 1); return n + VERSPAETUNG[stufe(n)] * H; };

// Der Topf zum Zeitpunkt t: alles, was bis dahin fällig war. Ein Exemplar verdient ab dem Tag, an dem es rekrutiert wurde.
// Nach dem Zusammenbruch kommt nichts mehr dazu (der Topf steht dann still; ausgezahlt wird er ohnehin nicht mehr).
export function topf(mit, t) {
  const bis = Math.min(+t, KOLLAPS - 1);
  let sum = 0;
  for (const m of mit) for (let d = tag0(Math.max(START, m.seit)); d < ENDE && faellig(d) <= bis; d = plus(d, 1)) sum += satz(m, d);
  return sum;
}
// Was heute dazukommt (fällig morgen) und was von gestern noch aussteht: { heute, offen, um } (um = neuer Termin, 0 = nichts offen)
export function ausblick(mit, t) {
  const h = tag0(+t), g = plus(h, -1), an = d => mit.filter(m => tag0(Math.max(START, m.seit)) <= d).reduce((n, m) => n + satz(m, d), 0);
  const offen = g >= START && faellig(g) > +t ? an(g) : 0;
  return { heute: h < ENDE ? an(h) : 0, offen, um: offen ? faellig(g) : 0 };
}

// ---------- Spielstand ----------
// { mit: [{ uid, id, rarity, seit }] (Mitglieder), raus: { t, sats, n } (ausgestiegen: Auszahlung, Zahl der Exemplare) | null,
//   kollaps: { t, sats (verloren), n } | null, flucht: 0 | 1 (Szene offen) | 2 (gesehen) }
const ende = x => (x && typeof x === 'object' && !Array.isArray(x) && Number.isFinite(x.t) ? { t: Math.floor(x.t), sats: nat(x.sats), n: nat(x.n) } : null);
export function clean(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}, seen = new Set(), raus = ende(r.raus), kollaps = raus ? null : ende(r.kollaps);
  const mit = raus || kollaps ? [] : (Array.isArray(r.mit) ? r.mit : [])
    .filter(m => m && typeof m === 'object' && typeof m.uid === 'string' && m.uid.length <= 24 && Object.hasOwn(RUETHER_BY_ID, m.id) && Object.hasOwn(RARITY_BY_ID, m.rarity) && Number.isFinite(m.seit) && !seen.has(m.uid) && seen.add(m.uid))
    .slice(0, PLAETZE).map(m => ({ uid: m.uid, id: m.id, rarity: m.rarity, seit: Math.floor(m.seit) }));
  return { mit, raus, kollaps, flucht: [1, 2].includes(r.flucht) ? r.flucht : 0 };
}
// 'offen' (man kann rekrutieren und aussteigen) | 'raus' | 'kollaps' (war drin, alles weg) | 'zu' (Pyramide weg oder Fenster vorbei, war nicht drin)
export function lage(s, z, t) {
  if (s.raus) return 'raus';
  if (s.kollaps) return 'kollaps';
  return +t >= KOLLAPS || !z.aktiv ? 'zu' : 'offen';
}

// ---------- Aktionen (api = schmale Schnittstelle des Rahmens) ----------
// Rekrutieren: { ok, grund: 'zu' | 'voll' | 'exemplar' | 'letzter' }
export function rekrutieren(api, uid) {
  const s = api.state, t = +api.now();
  if (lage(s, api.z, t) !== 'offen') return { ok: false, grund: 'zu' };
  if (s.mit.length >= PLAETZE) return { ok: false, grund: 'voll' };
  const box = api.box(), inst = box.find(i => i.uid === uid);
  if (!inst || s.mit.some(m => m.uid === uid)) return { ok: false, grund: 'exemplar' };
  if (box.length - s.mit.length <= 1) return { ok: false, grund: 'letzter' }; // einer muss noch arbeiten
  s.mit.push({ uid, id: inst.id, rarity: inst.rarity, seit: t });
  api.lock(s.mit.map(m => m.uid));
  api.save();
  return { ok: true };
}
// Aussteigen: Topf auszahlen, Exemplare frei, endgültig. { ok, sats }
export function aussteigen(api) {
  const s = api.state, t = +api.now();
  if (lage(s, api.z, t) !== 'offen' || !s.mit.length) return { ok: false, sats: 0 };
  const sats = topf(s.mit, t);
  api.sats.add(sats);
  s.raus = { t, sats, n: s.mit.length };
  s.mit = [];
  api.lock([]);
  if (sats > 0) api.online.feed('ist rechtzeitig ausgestiegen.');
  api.save();
  return { ok: true, sats };
}
// Zusammenbruch (im Sekundentakt geprüft, auch lange nach dem Fenster): der Topf ist weg, die Exemplare kommen zurück. true = gerade passiert
export function kollabieren(api) {
  const s = api.state;
  if (+api.now() < KOLLAPS || s.raus || s.kollaps || !s.mit.length) return false;
  s.kollaps = { t: KOLLAPS, sats: topf(s.mit, KOLLAPS - 1), n: s.mit.length };
  s.mit = [];
  api.lock([]);
  api.online.feed('hat alles verloren.');
  api.save();
  return true;
}
