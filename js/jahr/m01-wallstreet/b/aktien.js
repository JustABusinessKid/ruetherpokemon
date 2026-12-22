// Rüther GO × Wall Street: das System „Rüther-Aktien“ (nur im Januar). Rein, ohne DOM (test/jahr/m01-wallstreet-b-aktien.test.mjs).
// Sechs Titel, Kauf und Verkauf in Sats mit 1 % Gebühr, Leerverkauf nur bei VIKT. Den Kurs würfelt ein fester Startwert aus Tag und
// Stunde: für alle gleich, ohne Netz. Nachrichten im Ticker bewegen ihn, am Tag einer neuen Mission springt der Kurs ihres Rüthers.
// Am 31.1. um Mitternacht schließt die Börse, alle Depots werden zum Schlusskurs ausgezahlt.
import { von, bis } from '../../kern.js';

export const START = '2027-01-07', ENDE = '2027-01-31';
export const GEBUEHR = 0.01;   // 1 % je Kauf und Verkauf, mindestens 1 Sat
export const LIMIT = 100;      // Stück je Titel (und je Leerverkauf): Auch mit vielen Sats kauft sich niemand die Rangliste
export const BRIEF = 2000;     // Preis des Wall-Street-Insider-Briefs
const STUNDE = 3_600_000, N = Math.round((bis(ENDE) - von(START)) / STUNDE); // 600 Handelsstunden
const ZUG = 0.97;              // je Stunde zieht der Kurs 3 % zurück zum Startwert: Nachrichten verpuffen in ein bis zwei Tagen

// basis = Startwert in Sats, vola = größter Stundenschritt (Hildegard solide, Viktor und Moshe wild)
export const TITEL = [
  { id: 'CHRI', ruether: 'christian', name: 'Christian', basis: 700, vola: 0.03 },
  { id: 'HILD', ruether: 'hildegard', name: 'Hildegard', basis: 600, vola: 0.012 },
  { id: 'MICH', ruether: 'micha', name: 'Onkel Micha', basis: 300, vola: 0.025 },
  { id: 'VIKT', ruether: 'viktor', name: 'Viktor', basis: 150, vola: 0.045, short: true },
  { id: 'RAMO', ruether: 'ramona', name: 'Ramona', basis: 250, vola: 0.03 },
  { id: 'MOSH', ruether: 'moshe', name: 'Moshe Hillel', basis: 499, vola: 0.04 },
];
const BY = Object.fromEntries(TITEL.map(t => [t.id, t]));
const ALLE = pct => Object.fromEntries(TITEL.map(t => [t.id, pct]));

// Ticker-Nachrichten: am = Stunde, kurs = { Titel: Prozent }. Um 0 Uhr am Tag einer neuen Mission springt der Kurs ihres Rüthers um
// 25 % (Kapitel am 7., 14., 21. und 28.1.), am 31.1. springen alle. Bei einem Titel hängt der Ticker „VIKT −30 %“ selbst an.
export const NEWS = [
  { am: '2027-01-07T00:00', text: 'Ramona ist gelandet. Die Fifth Avenue hat geöffnet.', kurs: { RAMO: 25 } },
  { am: '2027-01-07T13:00', text: 'Viktor steht wieder vor der Börse. Diesmal mit Plan.', kurs: { VIKT: 15 } },
  { am: '2027-01-08T10:00', text: 'Moshe verkauft jetzt Insider-Briefe.', kurs: { MOSH: 20 } },
  { am: '2027-01-08T17:00', text: 'Hildegard: Um sechs wird gegessen. Auch in New York.', kurs: { HILD: 8 } },
  { am: '2027-01-09T11:00', text: 'Viktor geduscht?', kurs: { VIKT: -30 } },
  { am: '2027-01-10T12:00', text: 'PC Sale macht früher zu.', kurs: { MICH: -12 } },
  { am: '2027-01-10T19:00', text: 'Christian erklärt dem Taxifahrer Bitcoin. Der Taxameter läuft.', kurs: { CHRI: 10 } },
  { am: '2027-01-11T09:00', text: 'Christian sperrt die Karte: Das Konto ist für Bitcoin.', kurs: { RAMO: -15 } },
  { am: '2027-01-12T14:00', text: 'Christian: Plus 70 Prozent.', kurs: { CHRI: 70 } },
  { am: '2027-01-13T10:00', text: 'Der Insider-Brief lag falsch. Schon wieder.', kurs: { MOSH: -20 } },
  { am: '2027-01-13T16:00', text: 'Dementi: Viktor hat nicht geduscht.', kurs: { VIKT: 12 } },
  { am: '2027-01-14T00:00', text: 'Christian ist wieder Vice President. Sagt er.', kurs: { CHRI: 25 } },
  { am: '2027-01-14T00:00', text: 'Micha liefert Hardware-Wallets an einen Hedgefonds.', kurs: { MICH: 25 } },
  { am: '2027-01-15T11:00', text: 'Hildegard hat den Hot-Dog-Stand im Griff.', kurs: { HILD: 6 } },
  { am: '2027-01-15T15:00', text: 'Der Hedgefonds fragt, warum die Wallet ein Laufwerk hat.', kurs: { MICH: -10 } },
  { am: '2027-01-16T12:00', text: 'GAP hat Sale. Ramona ist schon da.', kurs: { RAMO: 18 } },
  { am: '2027-01-17T10:00', text: 'Kurs fällt. Christian: Rot ist nur eine Farbe.', kurs: { CHRI: -15 } },
  { am: '2027-01-17T18:00', text: 'Punkt sechs: Die Familie sitzt am Tisch.', kurs: { HILD: 10 } },
  { am: '2027-01-18T11:00', text: 'Viktor fährt U-Bahn. Der Wagen ist jetzt leer.', kurs: { VIKT: -18 } },
  { am: '2027-01-18T15:00', text: 'Nur noch 12 Insider-Briefe verfügbar. Seit Tagen.', kurs: { MOSH: 25 } },
  { am: '2027-01-19T13:00', text: 'Micha findet eine vierte PS3 im Koffer.', kurs: { MICH: 14 } },
  { am: '2027-01-20T10:00', text: 'Die M&Ms sind durch den Zoll. Leider.', kurs: { RAMO: -10 } },
  { am: '2027-01-20T16:00', text: 'Christian hält Dosenbier für eine Anlageklasse. Der Markt auch.', kurs: { CHRI: 12 } },
  { am: '2027-01-21T00:00', text: 'Viktor will durch die Sicherheitskontrolle.', kurs: { VIKT: 25 } },
  { am: '2027-01-21T00:00', text: 'Hildegard sammelt die Familie ein.', kurs: { HILD: 25 } },
  { am: '2027-01-22T12:00', text: 'Spürhund schlägt an. Auf vierzig Meter.', kurs: { VIKT: -30 } },
  { am: '2027-01-23T11:00', text: 'Rückgabe ausgeschlossen. Die Kunden merken es.', kurs: { MOSH: -15 } },
  { am: '2027-01-23T17:00', text: 'Yellow Light of Death im Hedgefonds-Turm.', kurs: { MICH: -14 } },
  { am: '2027-01-24T12:00', text: 'Unlimited Credits gelten auch in Dollar.', kurs: { RAMO: 12 } },
  { am: '2027-01-25T10:00', text: 'Hildegard wartet seit fünf nach sechs.', kurs: { HILD: -8 } },
  { am: '2027-01-25T15:00', text: 'Christian: Plus 70 Prozent. Wie immer.', kurs: { CHRI: 70 } },
  { am: '2027-01-26T12:00', text: 'Viktor: Deutsche Bank ist kein Geringverdiener. Der Markt nickt.', kurs: { VIKT: 20 } },
  { am: '2027-01-27T11:00', text: 'Über 1.000 Millionäre lesen den Insider-Brief. Sagt der Brief.', kurs: { MOSH: 18 } },
  { am: '2027-01-27T16:00', text: 'PC Sale eröffnet eine Filiale im Hotelzimmer.', kurs: { MICH: 10 } },
  { am: '2027-01-28T00:00', text: 'Viktor hat es auf die Glocke abgesehen.', kurs: { VIKT: 25 } },
  { am: '2027-01-29T13:00', text: 'Stefans Camp fordert eine Übergewinnsteuer auf Plus 70 Prozent.', kurs: { CHRI: -12 } },
  { am: '2027-01-29T18:00', text: 'Hildegard ruft. Drei Broker kommen mit zum Essen.', kurs: { HILD: 9 } },
  { am: '2027-01-30T12:00', text: 'Feierabend! Ramona trägt alles zurück.', kurs: { RAMO: -12 } },
  { am: '2027-01-30T16:00', text: 'Der Brief von gestern sagt für heute das Gegenteil.', kurs: { MOSH: -25 } },
  { am: '2027-01-31T00:00', text: 'Viktor läutet die Glocke. Alle Kurse springen.', kurs: { ...ALLE(20), VIKT: 40 } },
];

const de = (n, digits = 0) => n.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const fmt = n => de(Math.round(n));
export const pct = (p, digits = 0) => `${p < 0 ? '−' : '+'}${de(Math.abs(p), digits)} %`;
export const newsText = n => { const k = Object.entries(n.kurs); return k.length === 1 ? `${n.text} ${k[0][0]} ${pct(k[0][1])}` : n.text; };

// ---------- Kurs ----------
// Handelsstunde 0 … 599 (7.1. 0 Uhr bis 31.1. 23 Uhr); davor zählt die erste, danach die letzte (= Schlusskurs)
export const stunde = t => Math.max(0, Math.min(N - 1, Math.floor((+t - von(START)) / STUNDE)));
export const offen = t => +t >= von(START) && +t < bis(ENDE);
// Fester Würfel aus Titel, Tag und Stunde: 0 … 1, auf jedem Gerät gleich
export function wuerfel(titel, tag, std) {
  let h = Math.imul(tag * 24 + std + 1, 0x9E3779B1) ^ Math.imul(titel + 1, 0x85EBCA6B);
  h = Math.imul(h ^ (h >>> 16), 0x45D9F3B); h = Math.imul(h ^ (h >>> 15), 0x2C1B3C6D);
  return ((h ^ (h >>> 16)) >>> 0) / 4_294_967_296;
}
// Alle Kurse des Monats, einmal gerechnet: je Stunde zurück Richtung Startwert, ein Würfelschritt, dazu der Sprung einer Nachricht
const KURSE = (() => {
  const sprung = {};
  for (const n of NEWS) for (const [id, p] of Object.entries(n.kurs)) { const h = stunde(von(n.am)); (sprung[id] ||= {})[h] = (sprung[id][h] || 0) + Math.log(1 + p / 100); }
  return Object.fromEntries(TITEL.map((T, i) => {
    let x = 0;
    return [T.id, Array.from({ length: N }, (_, h) => { x = x * ZUG + (wuerfel(i, Math.floor(h / 24), h % 24) * 2 - 1) * T.vola + (sprung[T.id]?.[h] || 0); return Math.max(1, Math.round(T.basis * Math.exp(x))); })];
  }));
})();
export const kurs = (id, t) => KURSE[id][stunde(t)];
export const schlusskurs = id => KURSE[id][N - 1];
// Änderung in Prozent gegenüber derselben Stunde am Vortag (am ersten Tag: gegenüber dem Startwert)
export const wechsel = (id, t) => { const h = stunde(t); return (KURSE[id][h] / (h >= 24 ? KURSE[id][h - 24] : BY[id].basis) - 1) * 100; };
export const verlauf = (id, t, n = 24) => KURSE[id].slice(Math.max(0, stunde(t) - n + 1), stunde(t) + 1);
// Nachrichten der letzten 24 Stunden, neueste zuerst
export const newsBis = (t, h = 24) => NEWS.filter(n => von(n.am) <= +t && von(n.am) > +t - h * STUNDE).reverse();
// Zeilen für den Börsenticker in der Kopfzeile: Nachrichten des Tages, dann die sechs Kurse in zwei Zeilen
export function tickerZeilen(t) {
  const k = TITEL.map(T => `${T.id} ${fmt(kurs(T.id, t))} ${pct(wechsel(T.id, t), 1)}`);
  return [...newsBis(t).map(newsText), k.slice(0, 3).join(' · '), k.slice(3).join(' · ')];
}

// ---------- Spielstand ----------
// { pos: { CHRI: { n, ek } … } (Stück, Einstand in Sats mit Gebühr), short: { n, ek, geb } (VIKT leer verkauft: Stück, hinterlegte
// Sicherheit = Kurswert beim Einstieg, gezahlte Gebühr), brief: Tag des gekauften Briefs, hoch: höchster Depotstand, real: verbuchter
// Gewinn oder Verlust, handel: Zahl der Geschäfte, shortGewinn, credits (Erfolge), glocke (Szene gesehen), aus, ausSats (Auszahlung) }
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const int = (v, min, max) => (Number.isFinite(+v) ? Math.max(min, Math.min(max, Math.floor(+v))) : Math.max(min, 0));
export function clean(raw) {
  const r = obj(raw), p = obj(r.pos), sh = obj(r.short), pos = {}, sn = int(sh.n, 0, LIMIT);
  for (const T of TITEL) { const n = int(obj(p[T.id]).n, 0, LIMIT); pos[T.id] = { n, ek: n ? int(obj(p[T.id]).ek, 0, 1e9) : 0 }; }
  return { pos, short: { n: sn, ek: sn ? int(sh.ek, 0, 1e9) : 0, geb: sn ? int(sh.geb, 0, 1e9) : 0 }, brief: typeof r.brief === 'string' && /^\d{4}-\d\d-\d\d$/.test(r.brief) ? r.brief : '',
    hoch: int(r.hoch, 0, 1e12), real: int(r.real, -1e12, 1e12), handel: int(r.handel, 0, 1e9), shortGewinn: r.shortGewinn === true, credits: r.credits === true, glocke: r.glocke === true, aus: r.aus === true, ausSats: int(r.ausSats, 0, 1e12) };
}
export const tagKey = t => { const d = new Date(+t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const gebuehr = wert => Math.max(1, Math.ceil(wert * GEBUEHR));
// Leerverkauf: Die Sicherheit (Kurswert beim Einstieg) kommt beim Eindecken zurück, plus Kursverlust, minus Kursgewinn. Nie unter 0.
export const shortWert = (s, t) => (s.short.n ? Math.max(0, 2 * s.short.ek - s.short.n * kurs('VIKT', t)) : 0);
export const depotwert = (s, t) => TITEL.reduce((sum, T) => sum + s.pos[T.id].n * kurs(T.id, t), 0) + shortWert(s, t);
export const einstand = s => TITEL.reduce((sum, T) => sum + s.pos[T.id].ek, 0) + s.short.ek + s.short.geb;
const hoch = (s, t) => { s.hoch = Math.max(s.hoch, depotwert(s, t)); };
// Ein Verkaufserlös ist keine Belohnung. Die App rechnet aber jeden Sats-Zuwachs mit dem laufenden Sats-Faktor (js/app.js persist:
// Geburtstag doppelt, „nass“ −10 %); hier herausgerechnet, sonst wäre Kaufen und Verkaufen an so einem Tag eine Gelddruckmaschine.
const gutschrift = (api, n) => { const k = api.sats.faktoren().k; api.sats.add(k > 0 ? Math.round(n / k) : n); };
const nein = reason => ({ ok: false, reason });

// ---------- Handel (api = schmale Schnittstelle des Rahmens; Rückgabe { ok, reason: 'zu' | 'limit' | 'sats' | 'nichts' }) ----------
export function kaufen(api, id, n, t = api.now()) {
  const s = api.state, p = s.pos[id];
  if (!p || s.aus || !offen(t)) return nein('zu');
  n = Math.min(Math.floor(n), LIMIT - p.n);
  if (!(n > 0)) return nein('limit');
  const wert = n * kurs(id, t), geb = gebuehr(wert);
  if (!api.sats.take(wert + geb)) return nein('sats');
  p.n += n; p.ek += wert + geb; s.handel++; hoch(s, t);
  return { ok: true, n, wert, geb };
}
export function verkaufen(api, id, n, t = api.now()) {
  const s = api.state, p = s.pos[id];
  if (!p || s.aus || !offen(t)) return nein('zu');
  n = Math.min(Math.floor(n), p.n);
  if (!(n > 0)) return nein('nichts');
  const wert = n * kurs(id, t), geb = Math.min(wert, gebuehr(wert)), teil = Math.round(p.ek * n / p.n), gewinn = wert - geb - teil;
  gutschrift(api, wert - geb);
  p.n -= n; p.ek -= teil; s.real += gewinn; s.handel++;
  return { ok: true, n, wert, geb, gewinn };
}
// VIKT leerverkaufen: Fällt sein Kurs, verdient man. Hinterlegt wird der Kurswert als Sicherheit.
export function leerverkaufen(api, n, t = api.now()) {
  const s = api.state, sh = s.short;
  if (s.aus || !offen(t)) return nein('zu');
  n = Math.min(Math.floor(n), LIMIT - sh.n);
  if (!(n > 0)) return nein('limit');
  const wert = n * kurs('VIKT', t), geb = gebuehr(wert);
  if (!api.sats.take(wert + geb)) return nein('sats');
  sh.n += n; sh.ek += wert; sh.geb += geb; s.handel++; hoch(s, t);
  return { ok: true, n, wert, geb };
}
// Eindecken zum Kurs k (im Handel der laufende, bei der Auszahlung der Schlusskurs, dann ohne Gebühr)
function decken(api, n, k, mitGebuehr) {
  const s = api.state, sh = s.short, teil = Math.round(sh.ek * n / sh.n), teilGeb = Math.round(sh.geb * n / sh.n);
  const zurueck = Math.max(0, 2 * teil - n * k), geb = mitGebuehr ? Math.min(zurueck, gebuehr(n * k)) : 0, gewinn = zurueck - geb - teil - teilGeb;
  gutschrift(api, zurueck - geb);
  sh.n -= n; sh.ek -= teil; sh.geb -= teilGeb; s.real += gewinn;
  if (gewinn > 0) s.shortGewinn = true; // Erfolg „Gegen Viktor gewettet“
  return { ok: true, n, zurueck, geb, gewinn };
}
export function eindecken(api, n, t = api.now()) {
  const sh = api.state.short;
  if (api.state.aus || !offen(t)) return nein('zu');
  n = Math.min(Math.floor(n), sh.n);
  if (!(n > 0)) return nein('nichts');
  api.state.handel++;
  return decken(api, n, kurs('VIKT', t), true);
}
// Margin Call: Hat sich VIKT seit dem Einstieg verdoppelt, ist die Sicherheit weg und der Leerverkauf wird geschlossen. → Verlust | 0
export function marginCall(api, t = api.now()) {
  const s = api.state, sh = s.short;
  if (!sh.n || shortWert(s, t) > 0) return 0;
  const weg = sh.ek + sh.geb;
  s.real -= weg; s.short = { n: 0, ek: 0, geb: 0 };
  return weg;
}
// Börsenschluss: alles zum Schlusskurs in Sats, ohne Gebühr. Einmal. → { total, zeilen: [{ id, n, wert }] } | null
export function auszahlen(api) {
  const s = api.state;
  if (s.aus) return null;
  const zeilen = [];
  let total = 0;
  for (const T of TITEL) {
    const p = s.pos[T.id];
    if (!p.n) continue;
    const wert = p.n * schlusskurs(T.id);
    zeilen.push({ id: T.id, n: p.n, wert }); total += wert; s.real += wert - p.ek;
    s.pos[T.id] = { n: 0, ek: 0 };
  }
  // der offene Leerverkauf bucht sich selbst gut; die eine Gutschrift unten zahlt nur die Aktien
  if (s.short.n) { const n = s.short.n, r = decken(api, n, schlusskurs('VIKT'), false); zeilen.push({ id: 'VIKT', n, wert: r.zurueck, short: true }); s.ausSats += r.zurueck; }
  if (total) gutschrift(api, total);
  s.aus = true; s.ausSats += total;
  return { total: s.ausSats, zeilen };
}

// ---------- Wall-Street-Insider-Brief ----------
// Sagt den Kurs von morgen (12 Uhr) voraus und liegt in der Hälfte der Fälle falsch: je Titel und Tag fest gewürfelt. Falsch heißt
// gespiegelt um den Kurs von heute 12 Uhr: Der Brief weiß, wie weit es geht, aber nicht, wohin. → [{ id, tipp, echt, falsch }]
export function briefTipps(tag) {
  const d = Math.round((von(tag) - von(START)) / (24 * STUNDE)), h = d * 24 + 12;
  if (!(d >= 0) || h + 24 >= N) return [];
  return TITEL.map((T, i) => { const heute = KURSE[T.id][h], echt = KURSE[T.id][h + 24], falsch = wuerfel(i + 6, d, 24) < 0.5; return { id: T.id, echt, falsch, tipp: falsch ? Math.max(1, Math.round(heute * heute / echt)) : echt }; });
}
// Heute noch zu haben? (am letzten Tag gibt es kein Morgen, je Tag ein Brief)
export const briefStand = (s, t) => (!offen(t) || !briefTipps(tagKey(t)).length ? 'zu' : s.brief === tagKey(t) ? 'gelesen' : 'frei');
