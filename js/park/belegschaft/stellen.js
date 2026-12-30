// Belegschaft: Wo steht wer? Personen der Simulation hinein (personal(k)), Stellen auf der Karte heraus. Rein und ohne Zustand, geprüft in test/park/belegschaft-stellen.test.mjs.
// Die Simulation kennt je Haus nur einen Punkt. Hier bekommt jeder seinen Platz: feste Stellen „personal“ der Karten (Herd, Kasse, Bedienstand), dazu Runden für alle, die bedienen.
// Wo schon ein Posten steht (js/park/personal.js) oder die Figur eines anderen Pakets (besetzt), stellt sich niemand dazu.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { figuren as POSTEN } from '../personal.js';
import { STATIONEN } from '../sim/betrieb/index.js';

const FELD = 1.28, WELTEN = ['maschinen', 'hafen', 'dschungel', 'polar'];
export const S = Object.fromEntries(STATIONEN.map(s => [s.id, s]));
const TEIL = { // geteilte Häuser und Räume unten: welche Bereiche zu einer Station gehören; sonst das ganze Haus
  arktis: /^park-polarhalle\.flug/, eis: /^park-polarhalle\.eis-/, nordlicht: /^park-polarhalle\.legende/, eiswand: /^park-polarhalle\.eiswand/, forschungslager: /^park-polarhalle\.forschungslager/, eisbar: /^park-polarhalle\.eisbar/,
  grabkammern: /^park-pyramide\.(grabkammern|fotodruck)/, wildwasser: /^park-pyramide\.grabkanal/, tempelsaal: /^park-pyramide\.(tempelsaal|empfang|kueche|spuelkueche)$/, tempelwaechter: /^park-pyramide\.tempelwaechter/, tempelbar: /^park-pyramide-ug/,
  hotelbar: /^park-hafenhotel\.(hotelbar|separee)/, 'hotel-hafen': /^park-hafenhotel(-og\d)?\.(?!hotelbar|separee)/,
  direktion: /^park-zentrale-og1\.direktion/, bereichsleitung: /^park-zentrale-og1\.bereichsleitung/, verwaltung: /^park-zentrale(-og1)?\.(empfang|personal|buchhaltung|marketing|it)$/,
  zentrale: /^park-gaenge\.sicherheitszentrale/, 'bereit-1': /^park-gaenge\.bereitschaft-1/, 'bereit-2': /^park-gaenge\.bereitschaft-2/, 'bereit-3': /^park-gaenge\.bereitschaft-3/,
  'tech-bahnen': /^park-gaenge\.bahnwerkstatt/, 'tech-wasser': /^park-gaenge\.wasser$/, 'tech-it': /^park-gaenge\.serverraum/, lager: /^park-gaenge\.zentrallager/, 'springer-fahrt': /^park-gaenge\.umkleiden/, 'springer-shop': /^park-gaenge\.umkleiden/, rampe: /^park-lager\.warenannahme/,
};
const DRAUSSEN = id => /^(stand-|minifabrik|tempelpfad|kohlenlore|einlass|sich-eingang)/.test(id); // stehen im Freien, wo die Simulation sie hinstellt
const STAND = /^(stand-|kohlenlore)/;
const STREIFE = /^(sich|rein|praev)-/; // gehen ihre Welt ab; am Eingang steht die Sicherheit
const FAEHRT = 'sich-zaun'; // die Streife am Zaun geht nicht, sie sitzt in den zwei Wagen auf der Ringstraße (js/park/sicherheit/streife.js)
const NIE = /^(posten|kapitaen-sturmwind|parkleiter|eigentuemer|meister|gondelfuehrer|spueler)$/, BEDIENT = /^(kellner|service|butler|verkauf|beratung|gastgeber|gepaeck|concierge|kontorist|zimmer|betreuung|kinderbetreuung|aufsicht|staff)$/;
const EINMAL = /^(wirt|chef|kuechenchef|empfang|abholung|sommelier|tuersteher|einlass|stand-.*)$/; // davon gibt es je Haus einen: Steht dort schon jemand mit Namen (kueche, parkapp, shops), übernimmt den Platz keiner aus dem Vorrat
const NICHT_HIER = /wc|toilette|kuehl|muell|treppe|aufzug|technik|spuel|gleis|kanal|becken|szene|strecke/;
const SERVICE = new Set(['Fahrgeschäfte', 'Restaurants, Bars, Cafés', 'Shops', 'Eingang und Information', 'Hotels']);

const key = (karte, x, y) => `${karte}:${x},${y}`, VERGEBEN = new Set();
for (const f of POSTEN) for (const e of f.tag) if (e.ort) for (const p of ORTE[e.ort].spots.personal.filter(q => q[2] === e.was).slice(0, f.n)) VERGEBEN.add(key(ORTE[e.ort].map, p[0], p[1]));

/** Je Station: fest = Stellen, an denen jemand stehen bleibt, geht = Stellen für Runden, orte = ihre Bereiche */
export const PLAN = Object.fromEntries(STATIONEN.filter(s => (s.ort || s.raum) && !DRAUSSEN(s.id) && !STREIFE.test(s.id)).map(s => {
  const re = TEIL[s.id] || new RegExp(`^park-${s.ort}(-og\\d|-ug|-gondel)?\\.`), orte = Object.entries(ORTE).filter(([k, o]) => o.map !== 'park' && re.test(k));
  const je = orte.map(([ort, o]) => (o.spots?.personal || []).filter(p => !NIE.test(p[2]) && !VERGEBEN.has(key(o.map, p[0], p[1]))).map(p => ({ karte: o.map, ort, x: p[0], y: p[1], rolle: p[2] }))), reihum = [];
  for (let i = 0; je.some(l => i < l.length); i++) for (const l of je) if (l[i]) reihum.push(l[i]); // aus jedem Bereich einer, dann der zweite: Auch halb besetzt ist überall jemand
  return [s.id, { fest: reihum.filter(q => !BEDIENT.test(q.rolle)), geht: reihum.filter(q => BEDIENT.test(q.rolle)), orte }];
}));
/** Zu welcher Station gehört, wer hier steht? → Kennung oder null (im Freien: niemand) */
const RAEUME = new Map(); for (const [id, P] of Object.entries(PLAN)) for (const [, o] of P.orte) (RAEUME.get(o.map) || RAEUME.set(o.map, []).get(o.map)).push([id, o.rect]);
export const stationBei = (karte, x, y) => RAEUME.get(karte)?.find(([, r]) => x >= r[0] && x < r[2] + 1 && y >= r[1] && y < r[3] + 1)?.[0] ?? null;
/** Zählt diese Figur eines anderen Pakets zur Belegschaft der Station? In den Bahnen nur, wer die Bahn bedient: App-Einlass und Fotoladen kommen dazu */
export const zaehltZu = (id, fig) => !!S[id] && (S[id].bereich !== 'Fahrgeschäfte' || !!fig.def.station || fig.def.id.startsWith('bahnen-'));
// Wo Gäste stehen und sitzen (Schlange, Stuhl, Theke, Regal): Dorthin weicht keiner aus
const GASTPLATZ = new Map(), gastplatz = (karte, x, y) => { let z = GASTPLATZ.get(karte); if (!z) { GASTPLATZ.set(karte, z = new Set()); if (karte !== 'park') for (const o of Object.values(ORTE)) if (o.map === karte) for (const art of ['schlange', 'einstieg', 'sitz', 'theke']) for (const p of o.spots?.[art] || []) z.add(`${Math.floor(p[0])},${Math.floor(p[1])}`); } return z.has(`${Math.floor(x)},${Math.floor(y)}`); };
/** Der Platz, der leer bleibt, wenn einer Station Leute fehlen: { karte, ort, x, y } oder null */
export const luecke = id => PLAN[id]?.fest.at(-1) ?? null;

// Stellen für Runden: die mit „kellner“, „verkauf“ … und freie Felder zwischen Tischen, Regalen und Theken. N = Türnetz der Welt (N.G[karte] = Raster)
const gemerkt = new WeakMap();
export function runde(id, N) {
  let m = gemerkt.get(N); if (!m) gemerkt.set(N, m = new Map());
  if (m.has(id)) return m.get(id);
  const P = PLAN[id], aus = [...P.geht], alle = [], enge = [], ids = Object.keys(PLAN), fremd = ids.slice(0, ids.indexOf(id)).filter(s => PLAN[s].orte.some(([, o]) => P.orte.some(([, q]) => q.map === o.map))).flatMap(s => [...PLAN[s].fest, ...runde(s, N)]); // fremd: Felder der Station, mit der man sich das Haus teilt (Wildwasser und Grabkammern); enge: Bereiche, in denen sonst keiner bedient; nur für Häuser, die anders keinen Platz haben (Eiskiosk, Raftingstation)
  for (const [ort, o] of P.orte) {
    if (o.tags?.some(t => t === 'nur-personal' || t === 'verboten') || !N.G[o.map]) continue;
    const hin = NICHT_HIER.test(ort) || !o.spots ? enge : alle;
    const G = N.G[o.map], meide = Object.entries(o.spots || {}).flatMap(([art, l]) => (/^(sitz|theke|personal|schlange|einstieg|ausstieg|bett)$/.test(art) ? l.map(p => [p, 0.8]) : /tuer|treppe|aufzug|notausgang/.test(art) ? l.map(p => [p, 1.7]) : []));
    for (let y = o.rect[1]; y <= o.rect[3]; y++) for (let x = o.rect[0]; x <= o.rect[2]; x++) if (G.frei(x, y) && !meide.some(([p, r]) => Math.hypot(p[0] - x - 0.5, p[1] - y - 0.5) < r)) hin.push({ karte: o.map, ort, x: x + 0.5, y: y + 0.5, rolle: 'service' });
  }
  for (const l of [alle, enge]) l.sort((a, b) => rnd(a.x * 2, a.y * 2, 5) - rnd(b.x * 2, b.y * 2, 5));
  for (const [r, l, bis] of [[2.4, alle, 18], [1.4, alle, 18], [1.4, enge, 10], [1, enge, 10], [1, alle, 10]]) for (const q of l) if (aus.length < bis && ![...aus, ...P.fest].some(p => p.karte === q.karte && Math.hypot(p.x - q.x, p.y - q.y) < r) && !fremd.some(p => p.karte === q.karte && Math.hypot(p.x - q.x, p.y - q.y) < 0.9)) aus.push(q);
  m.set(id, aus); return aus;
}

// ---------- Draußen ----------
const punkte = (gilt, arten) => { // Wegpunkte einer Welt als Kette: Der nächste liegt immer nahe beim letzten
  const l = Object.entries(ORTE).filter(([k, o]) => o.map === 'park' && gilt(o, k)).flatMap(([, o]) => arten.flatMap(a => (o.spots?.[a] || []).map(p => [p[0], p[1]]))), aus = l.splice(0, 1);
  while (l.length) { const [x, y] = aus.at(-1); let b = 0; for (let i = 1; i < l.length; i++) if (Math.hypot(l[i][0] - x, l[i][1] - y) < Math.hypot(l[b][0] - x, l[b][1] - y)) b = i; aus.push(...l.splice(b, 1)); }
  return aus;
};
export const KETTE = {
  ...Object.fromEntries(WELTEN.map(w => [w, punkte(o => o.tags.includes(w) && ['gasse', 'themenplatz', 'wc'].includes(o.kind), ['treff', 'wegpunkt'])])),
  eingang: punkte((o, k) => o.tags.includes('vorplatz') || k === 'park.tor' || k === 'park.weg-dampfgasse', ['treff', 'wegpunkt']),
  zaun: punkte(o => o.kind === 'notausgang' || o.kind === 'serviceeingang', ['treff', 'tor']),
};
const TAKT = { sich: 4, rein: 6, praev: 5 }, SEITE = { sich: 0, rein: 1.1, praev: -1.1 }; // Minuten je Wegpunkt; jede Truppe hält sich auf ihrer Seite des Wegs
const kette = id => KETTE[id === 'rein-plaetze' ? 'eingang' : id.replace(STREIFE, '')];
function streife(id, i, n, uhr) {
  const art = id.split('-')[0], l = kette(id), h = hashStr(id) % 97, b = Math.floor((uhr + h) / TAKT[art]), q = l[(h + Math.floor(i * l.length / n) + b) % l.length];
  return { x: q[0] + SEITE[art], y: q[1] + SEITE[art] * 0.4 };
}

/** Alarmstufe Gelb und Rot: doppelte Besetzung. Neben jeder Streife im Dienst geht ein Zweiter aus der Bereitschaft (die Simulation zählt sie als besetzungFaktor, Köpfe legt sie keine an). */
export const verstaerkt = (leute, stufe) => (!stufe || stufe === 'gruen' ? leute : [...leute, ...leute.filter(p => p.station.startsWith('sich-') && p.status === 'dienst').map(p => ({ ...p, id: `${p.id}9`, zusatz: stufe }))]); // Kennung: die des Partners und eine 9

// ---------- Umkleiden und Kantine ----------
const U = ORTE['park-gaenge.umkleiden'], K = ORTE['park-kantine.gastraum'], KANTINE = S.kantine.at.map(v => v / FELD);
export const ANSTEHEN = [[360.5, 384.5], [361.5, 384.5], [362.5, 384.5], [363.5, 384.5], [364.5, 384.5], [365.5, 384.5], [363.5, 383.5], [359.5, 384.5], [358.5, 384.5]]; // vor der Theke der Kostümausgabe
export const istInKantine = p => p.status === 'pause' && p.ort.karte === 'park' && Math.hypot(p.ort.x - KANTINE[0], p.ort.y - KANTINE[1]) < 2;
const halbe = l => [...l.filter((_, i) => i % 4 < 2), ...l.filter((_, i) => i % 4 >= 2)]; // erst jeden zweiten Stuhl
let raumVon = null, raum = null;
const imRaum = (x, y) => x >= U.rect[0] && x <= U.rect[2] + 1 && y >= U.rect[1] && y <= U.rect[3] + 1;
const stehplatz = (G, x, y) => G.frei(x, y) && (!imRaum(x, y) || Math.floor(y) === U.rect[3] || G.frei(x, y + 1)); // Umkleiden: Spinde, Ständer und Theke sind höher gemalt als ihr Feld, gleich dahinter stünde man darauf
function umkleide(N) { // Spinde, dann die freien Felder dazwischen
  if (raumVon === N) return raum;
  const G = N.G['park-gaenge'], [x0, y0, x1, y1] = U.rect, frei = []; raumVon = N;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (stehplatz(G, x, y) && ![...ANSTEHEN, ...U.spots.spind, ...U.spots.sitz, ...U.spots.personal].some(p => Math.hypot(p[0] - x - 0.5, p[1] - y - 0.5) < 0.8)) frei.push([x + 0.5, y + 0.5]);
  return raum = [...U.spots.spind.map(p => { const b = U.spots.sitz.find(q => Math.abs(q[0] - p[0]) < 0.3 && Math.abs(q[1] - p[1]) < 0.3); return b ? [b[0], b[1], 'sitzt'] : p; }) /* vor den Spinden stehen Bänke: Wer dort dran ist, sitzt */, ...frei.sort((a, b) => rnd(a[0] * 2, a[1] * 2, 3) - rnd(b[0] * 2, b[1] * 2, 3))];
}

const schief = (q, p) => { const h = hashStr(p.id); return [q[0] + (rnd(h, 1) - 0.5) * 0.6, q[1] + (rnd(h, 2) - 0.5) * 0.5]; }; // keiner steht in Reih und Glied
const nummer = p => ['frueh', 'haupt', 'spaet', 'nacht'].indexOf(p.schicht) * 100 + +p.id.split(':')[2];
/**
 * Wer steht auf dieser Karte wo? → [{ p (Person), x, y, rolle, haltung, fest (bleibt genau da), tut }]
 * um: { N (Türnetz), uhr (Minuten seit Tag 1), fehlt(id) → Köpfe, bahn(id) → 'prueft' | 'leer' | '', alt: Map Person → Nummer ihrer Stelle (bleibt über Karten hinweg dieselbe), besetzt(x, y, karte, r) → steht da (im Umkreis r) schon eine andere Figur,
 *   gruppe(x, y) → steht hier die Reisegruppe, benannt(id) → so viele der Station stehen schon als eigene Figur da, gleich aus welchem Paket: Wer einen Namen hat, führt den Platz, der Vorrat füllt auf }. Die Nummern einer Station gelten für alle ihre Stockwerke: Was sie bestimmt, darf nicht davon abhängen, welche Karte man gerade ansieht
 */
export function aufstellung(karte, leute, um) {
  const { N, uhr, fehlt = () => 0, bahn = () => '', alt = new Map(), besetzt = () => false, gruppe = () => false, benannt = () => 0 } = um, aus = [], je = new Map(), unterwegs = new Map(), voll = (x, y, r) => besetzt(x, y, karte, r) || gruppe(x, y);
  const dazu = (p, x, y, mehr) => aus.push({ p, x, y, rolle: '', haltung: 'steht', fest: false, tut: '', ...mehr });
  for (const p of leute) if (p.zusatz || p.station === FAEHRT) continue; else if (p.status === 'dienst') (je.get(p.station) || je.set(p.station, []).get(p.station)).push(p); else if (p.status === 'rundgang') unterwegs.set(p.station, (unterwegs.get(p.station) || 0) + 1);
  for (const [id, alle] of je) {
    const l = alle.sort((a, b) => nummer(a) - nummer(b)).slice(0, Math.max(0, alle.length - Math.max(0, benannt(id) - (unterwegs.get(id) || 0)))); // wer den Rundgang geht, ist schon abgezogen
    if (STREIFE.test(id) && !DRAUSSEN(id)) { if (karte === 'park') l.forEach((p, i) => dazu(p, ...Object.values(streife(id, i, l.length, uhr)), { rolle: id.startsWith('rein') ? 'reinigung' : '', tut: id.startsWith('rein') ? 'fegt' : id.startsWith('sich') ? 'geht Streife' : '' })); continue; }
    if (DRAUSSEN(id)) { if (karte === 'park') for (const p of l) if (!STAND.test(id) || !besetzt(p.ort.x, p.ort.y, karte, 2.2)) /* am Wagen steht schon, wer dort verkauft (kueche) */ dazu(p, p.ort.x, p.ort.y, { rolle: id.startsWith('stand') || id === 'kohlenlore' ? 'theke' : '', fest: true }); continue; }
    const P = PLAN[id], R = P && runde(id, N); if (!P || !(karte === 'park' ? l.length >= P.fest.length + R.length : P.orte.some(([, o]) => o.map === karte))) continue; // auf dem Platz davor steht, wer drinnen keinen mehr findet (Raftingstation)
    const dienst = SERVICE.has(S[id].bereich), leer = fehlt(id) > 0 ? P.fest.length - 1 : -1, zustand = bahn(id);
    // Stellen in fester Folge: zwei feste, eine Runde, wo bedient wird; sonst erst alle festen
    const plaetze = []; let f = 0, r = 0;
    while (f < P.fest.length || r < R.length) { if (f < P.fest.length && !(dienst && plaetze.length % 3 === 2 && r < R.length)) plaetze.push({ f: f++ }); else if (r < R.length) plaetze.push({ r: r++ }); else break; }
    const doppelt = q => q.f != null && EINMAL.test(P.fest[q.f].rolle) && benannt(id) > 0, zu = plaetze.filter(q => q.f != null && q.f !== leer && !doppelt(q) && besetzt(P.fest[q.f].x, P.fest[q.f].y, P.fest[q.f].karte)), frei = plaetze.filter(q => q.f !== leer && !doppelt(q) && !zu.includes(q)), name = q => (q.f != null ? `f${q.f}` : `r${q.r}`), hat = new Map(), offen = new Set(frei.slice(0, l.length).map(name));
    for (const p of l) { const n = alt.get(p.id); if (offen.has(n)) { hat.set(p.id, n); offen.delete(n); } }
    const rest = [...offen]; for (const p of l) if (!hat.has(p.id) && rest.length) hat.set(p.id, rest.shift());
    const b = Math.floor((uhr + hashStr(id) % 7) / 3), nach = new Map(frei.map(q => [name(q), q]));
    l.forEach((p, i) => {
      const n = hat.get(p.id), neben = !nach.has(n), q = nach.get(n) || zu.shift(); if (!q) { if (karte === 'park') dazu(p, p.ort.x, p.ort.y, { rolle: 'aufsicht' }); return; } if (!neben) alt.set(p.id, n); // neben: An seinem Platz steht eine andere Figur, er stellt sich daneben
      const prueft = zustand === 'prueft' && i < 2, s = q.f != null ? P.fest[q.f] : R[(q.r + b) % R.length];
      if (s.karte === karte) dazu(p, s.x, s.y, { rolle: prueft ? 'pruefer' : s.rolle, neben, fest: q.f != null && !neben && !gruppe(s.x, s.y), ort: s.ort, tut: prueft ? 'prüft die Bahn' : zustand === 'leer' ? 'wartet auf den leeren Zug' : '' });
    });
  }
  for (const p of leute) if (p.zusatz) { const q = aus.find(a => `${a.p.id}9` === p.id); if (q) aus.push({ ...q, p, x: q.x + 1.1, bei: q, fest: false }); } // zu zweit: neben dem, der hier ohnehin geht
  if (karte === 'park-kantine') {
    const l = leute.filter(istInKantine), holt = new Set(l.filter(p => rnd(hashStr(p.id), Math.floor(uhr / 4)) < 0.12).slice(0, 4)), A = ORTE['park-kantine.ausgabe'].spots.schlange, sitze = halbe(K.spots.sitz), leer = sitze.map(p => !voll(p[0], p[1], 0.45)), platz = p => alt.get(`k:${p.id}`); let i = 0;
    l.sort((a, b) => (platz(b) != null) - (platz(a) != null)); // wer schon sitzt, behält seinen Stuhl
    for (const p of l) if (holt.has(p)) dazu(p, A[i][0], A[i++][1], { rolle: 'ansteht', tut: 'holt sich etwas' }); else for (let d = 0, ab = platz(p) ?? hashStr(p.id) % sitze.length; d < sitze.length; d++) { const j = (ab + d) % sitze.length; if (!leer[j]) continue; leer[j] = false; alt.set(`k:${p.id}`, j); dazu(p, sitze[j][0], sitze[j][1], { rolle: 'isst', haltung: 'sitzt', fest: true, tut: 'isst' }); break; }
  }
  if (karte === 'park-gaenge') {
    const raum = umkleide(N), je = new Map(); let a = 0, s = 0;
    const spind = p => alt.get(`u:${p.id}`), am = new Set(), um3 = leute.filter(q => q.status === 'umkleide').sort((p, q) => (spind(q) != null) - (spind(p) != null)); // wer schon an einem Spind steht, bleibt dort; die Bänke gehören zuerst denen am Spind
    for (const p of [...um3, ...leute.filter(q => q.status !== 'umkleide')]) {
      if (p.status === 'umkleide' && am.size < raum.length) { let n = spind(p); if (n == null || am.has(n)) for (n = 0; am.has(n);) n++; am.add(n); alt.set(`u:${p.id}`, n); const fest = n < U.spots.spind.length, q = fest ? raum[n] : schief(raum[n], p); dazu(p, q[0], q[1], { rolle: 'zieht sich um', haltung: raum[n][2] || 'steht', fest, tut: 'zieht sich um' }); }
      else if ((p.status === 'ausgabe' || p.status === 'rueckgabe') && a < ANSTEHEN.length + raum.length) { const q = a < ANSTEHEN.length ? ANSTEHEN[a] : schief(raum[a - ANSTEHEN.length], p); a++; dazu(p, q[0], q[1], { rolle: `kleider-${p.status}`, tut: p.status === 'ausgabe' ? 'holt die Arbeitskleidung' : 'gibt die Arbeitskleidung zurück' }); }
      else if (p.status === 'pause' && p.ort.karte === karte && s < U.spots.sitz.length && Math.hypot(p.ort.x - 357, p.ort.y - 380) < 12) { const q = U.spots.sitz[s++]; if (!voll(q[0], q[1], 0.45) && !aus.some(a => a.x === q[0] && a.y === q[1])) dazu(p, q[0], q[1], { rolle: 'isst', haltung: 'sitzt', fest: true, tut: 'macht Pause' }); }
      else if (p.status === 'pause' && p.ort.karte === karte) dazu(p, p.ort.x, p.ort.y, { rolle: 'isst', tut: 'macht Pause' }); // nachts in den kleinen Pausenräumen
      else if (p.status === 'zugang' && p.ort.karte === karte) { const z = `${Math.round(p.ort.x)}:${Math.round(p.ort.y)}`, n = je.get(z) || 0; if (n < 8) { je.set(z, n + 1); dazu(p, p.ort.x + [0, 1, -1, 0, 1, -1, 0, 1][n], p.ort.y + Math.floor(n / 3) * 0.9, { rolle: 'wartet', tut: 'wartet auf den Aufzug' }); } }
    }
  }
  if (karte === 'park-wc') { // achtzehn Anlagen, ein Raum: Alle zwanzig Minuten kommt jemand putzen und bleibt fünf
    const p = leute.find(q => q.status === 'dienst' && q.station.startsWith('rein-')), e = ORTE['park-wc.putzecke']?.spots.personal[0];
    if (p && e && um.wc != null && (uhr + um.wc) % 20 < 5) dazu(p, e[0], e[1], { rolle: 'reinigung', fest: true, tut: 'putzt' });
  }
  return N.G[karte] ? entzerre(aus, N.G[karte], (x, y) => voll(x, y) || gastplatz(karte, x, y), karte === 'park' || karte === 'park-gaenge' ? () => true : q => q.neben || (!q.fest && voll(q.x, q.y))) : aus; // im Haus weicht nur aus, wer auf seiner Runde auf eine andere Figur trifft
}
// Im Freien und in den Gängen treffen sich Truppen auf demselben Punkt (die Simulation stellt Einlass und Sicherheit auf dieselben Felder): Wer später kommt, stellt sich daneben. weicht(q): Darf dieser zur Seite
function entzerre(l, G, besetzt, weicht) {
  const zellen = new Map(), z = (x, y) => (Math.floor(x) << 12) | Math.floor(y), eng = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) for (const q of zellen.get(z(x + dx, y + dy)) || []) if (Math.hypot(q.x - x, q.y - y) < 0.85) return true; return false; };
  const geht = new Set(l.filter(weicht)), frei = (x, y) => stehplatz(G, x, y) && !eng(x, y) && !besetzt(x, y);
  for (const q of [...l.filter(q => !geht.has(q)), ...[...geht].filter(q => !q.bei), ...[...geht].filter(q => q.bei)]) { // der Zweite einer Streife zuletzt: Er rückt an seinen Partner, und keiner rückt seinetwegen
    if (q.bei) { if (q.bei.weg) { q.weg = true; continue; } const [dx, dy] = [[1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1]].find(([a, b]) => frei(q.bei.x + a, q.bei.y + b)) || [1.1, 0]; q.x = q.bei.x + dx; q.y = q.bei.y + dy; }
    let x = q.x, y = q.y, ok = !geht.has(q) || (stehplatz(G, x, y) || q.fest) && !eng(x, y) && !besetzt(x, y);
    if (!ok) suche: for (let r = 1; r <= 7; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const a = Math.floor(q.x) + dx + 0.5, b = Math.floor(q.y) + dy + 0.5; if (frei(a, b)) { x = a; y = b; ok = true; break suche; } }
    if (!ok) { q.weg = true; continue; } // so voll, dass keiner mehr hineinpasst (Umkleiden um drei)
    q.x = x; q.y = y; (zellen.get(z(x, y)) || zellen.set(z(x, y), []).get(z(x, y))).push(q);
  }
  return l.filter(q => !q.weg);
}
