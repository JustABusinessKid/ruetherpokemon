// Ibiza-Welt, Bildschicht. Fassaden: Fenster, die abends an- und ausgehen, Fernseher, Leute am Fenster, Wäsche an den Geländern. Schnittstelle: ./index.js
// Wer wann Licht hat, folgt aus Tag, Uhr und Fenster (für beide Spieler gleich). Aus dem Spielstand kommen nur das eigene Zimmer, geweckte Nachbarn und
// eingesteckte Handtücher. Die Bewohner sind echt: 24 Fenster in Flügel 2000 und 14 auf White Island gehören den Engländern. Ihr Handtuch hängt abends
// am Geländer, wenn sie am nächsten Morgen damit zum Pool gehen, und um halb sechs brennt dort Licht. Gelesen und geweckt wird in entdecken/fassaden.js.
import DATEN from './fenster.gen.js';
import { REG, rnd, hashStr, offen } from '../kern.js';
import { aufLeine, farbeVon, teil } from '../zimmer/stoff.js';
import { fern } from '../../quest/ibiza-life.js';

const TILE = 32, BAY = 44, FH = 13, GLAS = 6, SALZ = hashStr('fassaden'), klemm = v => Math.max(0, Math.min(1, v));
export const VOR = { 2000: [52, 87], 3000: [76, 118] };                          // hier steht man unter dem Flügel (Punkte in entdecken/fassaden.js)
const ENG = 'gaeste-englaender', GRUPPEN = [[ENG, 24, ['2000'], VOR[2000]], [`${ENG}-wi`, 14, ['9000', '6000', 'wi-haupt'], [165, 140]]];
const EIGEN = ['3000', 35], PARTY = ['2000', 53];                                  // Zimmer 3102 und Zimmer 2107 (von dem der Nachtwächter erzählt)
const LOKAL = { tanit: 'nassau-tanit', portofino: 'portofino', beachouse: 'beachouse', spa: 'spa', 'dona-palazzo': 'dona-palazzo', gym: 'gym', kids: 'kids', kongress: 'kongress' }, UNTEN = { 1000: 'la-sal', 'wi-haupt': 'sa-prunera' };
export const LICHT = 'entdecken-licht', TUCH = 'zimmer-tuch-balkon', GEKLAUT = 'entdecken-geklaut', UM = 'entdecken-wach-um', WACH = haus => `entdecken-wach-${haus}`, RUHE = 'entdecken-2107';

// ---------- Fenster und ihre Bewohner: einmal gebaut ----------
let alle = null;
const kacheln = new Map(), kachel = (x, y) => (x << 8) | y;
export function fenster() {
  if (alle) return alle;
  alle = [];
  for (const [haus, H] of Object.entries(DATEN)) H.f.forEach((f, nr) => {
    const st = f[0], r = []; let b = 0, dy = 0;
    for (let i = 1; i < f.length; i += 4) {
      const [x, y, w, d] = f.slice(i, i + 4), steil = Math.abs(d) > w * 1.4 ? 2 : 1; b += w; dy += Math.abs(d);
      for (let q = 0; q < w; q += steil) {
        const y0 = y + Math.round(d * q / Math.max(1, w - 1)), y1 = y + Math.round(d * Math.min(w - 1, q + steil - 1) / Math.max(1, w - 1)), oben = Math.min(y0, y1), h = GLAS + Math.abs(y1 - y0), X = x + q;
        const bx = (X + Math.floor((y0 + FH * st + (H.flach ? 9 : 10)) / 3)) % BAY, sprosse = H.flach ? bx % 9 === 0 : bx === 16 || bx === 28, teil = bx < 17 ? 0 : bx < 29 ? 1 : 2, z = r[r.length - 1];
        if (sprosse && steil === 1) continue; // die gebackenen Sprossen bleiben dunkel
        if (z && z[1] === oben && z[3] === h && z[4] === teil && z[0] + z[2] === X) z[2] += steil; else r.push([X, oben, steil, h, teil]);
      }
    }
    const m = r[r.length >> 1];
    alle.push({ i: alle.length, haus, nr, st, r, x: m[0] / TILE, y: (m[1] + 3) / TILE, b, steil: dy / b, seed: hashStr(`${haus}:${nr}`) | 0, lokal: LOKAL[haus] || (st === 0 && UNTEN[haus]) || null, zimmer: H.f.length > 30 && haus !== 'kongress', eng: null, rang: 1e9 });
  });
  for (const f of alle) { f.eigen = f.haus === EIGEN[0] && f.nr === EIGEN[1]; f.party = f.haus === PARTY[0] && f.nr === PARTY[1]; const k = kachel(f.x >> 3, f.y >> 3); kacheln.get(k)?.push(f) || kacheln.set(k, [f]); }
  const nahe = (haus, p) => alle.filter(f => haus.includes(f.haus)).sort((a, b) => Math.hypot(a.x - p[0], a.y - p[1]) - Math.hypot(b.x - p[0], b.y - p[1]));
  for (const [def, n, haus, p] of GRUPPEN) nahe(haus, p).filter(f => f.st && f.steil < 1.36 && f.b >= 14 && !f.party).slice(0, n).forEach((f, i) => { f.eng = { def, i, seed: (hashStr(def) + i * 7919) | 0 }; });
  for (const haus of Object.keys(VOR)) nahe([haus], VOR[haus]).filter(f => !f.eng && !f.eigen && !f.party).forEach((f, i) => { f.rang = i; }); // wen Lärm von unten weckt: der Nächste zuerst. Die Engländer singen dann selbst noch
  return alle;
}
export const vomHaus = haus => fenster().filter(f => f.haus === String(haus));
export const vorn = haus => vomHaus(haus).filter(f => !f.eigen && Math.hypot(f.x - VOR[haus][0], f.y - VOR[haus][1]) < 15);   // was man vom Punkt aus sieht, ohne das eigene

// ---------- Wer legt morgen ein Handtuch? ----------
// Nicht jeder kommt jeden Morgen aus dem Bett: 55 bis 95 Prozent, je Tag fest. Wer liegen bleibt, taucht am Pool gar nicht erst auf (bleibt, gefragt von figuren.js)
export const kommt = (e, tag) => rnd(e.seed, tag, 6) < 0.55 + 0.4 * rnd(tag, SALZ, 5);
export const geht = e => 360 + Math.floor(rnd(e.seed, 3) * 20);                      // dann bricht er auf (dieselbe Rechnung wie in figuren.js: versatz 20)
export const abVon = e => `ab:${e.def}#${e.i}:${REG.figuren.get(e.def)?.tag.findIndex(t => t.legt)}:0`;
const nassVon = L => !!(L.wetter?.regen || L.wetter?.flut);
export const imBett = (e, L, s) => !!L.wetter?.nachflut || nassVon(L) || !kommt(e, L.tag) || s.einmal[abVon(e)] === L.tag; // nach der Flut geht auch keiner (so steht es in ihrem Tagesplan)
let liegen = new Set(); // wer heute wegen uns liegen bleibt (Durchsage, Gesang, Abmachung): aus dem Spielstand, solange er noch nicht losgegangen ist
export const bettruhe = (L, s) => { liegen = new Set(fenster().filter(f => f.eng && s.einmal[abVon(f.eng)] === L.tag && (L.min < geht(f.eng) || liegen.has(`${f.eng.def}#${f.eng.i}`))).map(f => `${f.eng.def}#${f.eng.i}`)); };
export const bleibt = (fig, L) => !kommt(fig, L.tag) || liegen.has(fig.id);
export function tuchAmGelaender(f, L, s) {                                           // hängt sein Handtuch gerade draußen?
  const e = f.eng;
  if (!e || nassVon(L)) return false;
  return L.min < 720 ? L.min < geht(e) && !imBett(e, L, s) : L.min > 1060 + geht(e) - 360 && kommt(e, L.tag + 1) && s.flags[GEKLAUT] !== f.i + 1;
}

// ---------- Licht ----------
export const strom = L => !L.ereignisse.some(id => REG.ereignisse.get(id)?.ohneStrom);
const SCHLUSS = 1458; // 00:18: Danach brennt nur noch, wer heimkommt
function programm(f, L) { // Abschnitte [von, bis, Art] dieses Abends: Essen und Show (dunkel), Kinder ins Bett, Heimkommen, Fernseher, Schlafen
  const nass = nassVon(L), key = `${L.tag}${nass}`;
  if (f.key === key) return f.prog;
  const z = n => rnd(f.seed, L.tag, n), typ = rnd(f.seed, SALZ), a = [], an = (von, bis, art = 'licht') => { if (bis > von) a.push([von, Math.min(bis, SCHLUSS), art]); };
  f.key = key; f.prog = a;
  if (f.party) an(1275, 1470, 'party');
  else if (f.eng) a.push([1450 + geht(f.eng) - 360, 1454 + geht(f.eng) - 360 + z(1) * 6, 'licht']); // bis zehn nach zwölf im Xtra Time und auf dem Heimweg, dann nur noch Schuhe aus
  else if (typ < 0.12 || (f.steil > 1.4 && z(0) < 0.5)) return a;                                    // steht leer (auf den schrägen Seiten seltener: Dort laufen die Fenster zu Streifen zusammen)
  else if (typ < 0.30) { an(1255 + z(1) * 30, 1310 + z(2) * 25); if (z(3) < 0.6) an(1312 + z(2) * 20, 1360 + z(4) * 40, 'tv'); }
  else if (typ < 0.42) { an(1185 + z(1) * 30, 1220 + z(2) * 30); an(1222 + z(2) * 30, 1340 + z(4) * 55, 'tv'); } // hat keine Lust auf die Show
  else if (typ < 0.70) { const h = 1290 + z(1) * 80, b = h + 14 + z(2) * 25; an(h, b); if (z(3) < 0.35) an(b, b + 20 + z(4) * 35, 'tv'); }
  else if (typ < 0.92) { const h = 1350 + z(1) * 70, b = h + 8 + z(2) * 22; an(h, b); if (z(3) < 0.35) an(b, b + 15 + z(4) * 25, 'tv'); }
  else { const h = 1405 + z(1) * 40; an(h, h + 8 + z(2) * 22); }
  if (z(5) < 0.06) an(1425 + z(6) * 30, 1428 + z(6) * 30);                                           // nachts einmal ins Bad
  if (nass && z(7) < 0.45) an(1170, 1280 + z(8) * 60);                                               // bei Regen sitzt man drin
  if (f.haus === '2000' && !f.eng && z(9) < 0.16) an(1424 + z(10) * 18, 1428 + z(10) * 22);          // „One more song!“ auf dem Heimweg: Der halbe Flügel sucht den Lichtschalter
  return a;
}
export const geweckt = (f, L, s) => { // Lärm von unten: einer nach dem anderen, nach zehn bis zwanzig Minuten ist wieder Ruhe
  if (!(f.rang < (+s.flags[WACH(f.haus)] || 0))) return false;
  const seit = L.tag * 2000 + L.min - (+s.flags[UM] || 0);
  return seit >= Math.min(1.6, f.rang * 0.12) && seit < 10 + rnd(f.seed, L.tag, 12) * 11;
};
// → null (dunkel) | 'licht' | 'tv' | 'party' | 'eigen'. da: Ist gerade jemand von uns im eigenen Zimmer?
export function licht(f, L, s, da = false) {
  const m = L.min;
  if (!strom(L)) return null;
  if (f.eigen) return s.flags[LICHT] || da ? 'eigen' : null;
  if (geweckt(f, L, s)) return 'licht';
  if (m < 720) return f.eng && !imBett(f.eng, L, s) && m >= 330.5 + rnd(f.seed, L.tag, 11) * 9 && m < geht(f.eng) ? 'licht' : null;
  if (f.party && s.einmal[RUHE] === L.tag) return null;
  for (const [von, bis, art] of programm(f, L)) if (m >= von && m < bis) return art;
  return m >= 1470 && f.zimmer && rnd(f.seed, L.tag, 40 + Math.floor((m + rnd(f.seed, 41) * 14) / 14)) < 0.012 ? (rnd(f.seed, 42) < 0.3 ? 'tv' : 'licht') : null; // nach halb eins: einzelne, jede Viertelstunde andere (Durst, Bad, Krimi zu Ende)
}
export function stand(haus, L, s) { // was man von unten zählt
  const l = vorn(haus), a = l.map(f => licht(f, L, s));
  return { n: l.length, hell: a.filter(Boolean).length, tv: a.filter(x => x === 'tv').length, tuecher: l.filter(f => tuchAmGelaender(f, L, s)).length, waesche: l.reduce((n, f) => n + waesche(f, L, s).length, 0) };
}

// ---------- Wäsche an den Geländern ----------
const MENGE = [[330, 0.22], [540, 0.1], [660, 0.25], [840, 0.5], [960, 0.85], [1140, 0.85], [1260, 0.5], [1380, 0.3], [1470, 0.25]];
const STOFF = ['#3F8EF5', '#F2C94C', '#FFFFFF', '#3CA050', '#F28FB0', '#B7D36B', '#F2994A', '#8E6BD1'];
const menge = L => { let i = 1; while (i < MENGE.length - 1 && MENGE[i][0] < L.min) i++; const [a, x] = MENGE[i - 1], [b, y] = MENGE[i]; return (x + (y - x) * klemm((L.min - a) / (b - a))) * (L.wetter?.nachflut ? 0.4 : 1) * [1, 1, 0.65, 0.1][L.wind?.st ?? 0]; };
// Am eigenen Fenster hängt, was wirklich auf der Leine hängt (zimmer/stoff.js), auch bei Regen: Das nimmt ja keiner ab
function eigene(s, L) {
  const l = [...(s.flags[TUCH] && !nassVon(L) ? [['tuch', '#3FC1B0']] : []), ...aufLeine(s).map(id => [teil(id).platz === 'oben' ? 'hemd' : 'hose', farbeVon(id)])].slice(0, 5);
  return l.map(([art, farbe], i) => [(i + 0.5) / l.length, art, farbe]);
}
export function waesche(f, L, s) { // → [[Anteil der Breite, 'tuch' | 'hose' | 'hemd' | 'eng', Farbe], …]; bei Regen ist alles drinnen, bei Sturm fast alles
  if (f.eigen) return eigene(s, L);
  if (f.st < 1 || f.steil > 1.36 || f.b < 14 || !f.zimmer || nassVon(L)) return [];
  if (f.eng) return tuchAmGelaender(f, L, s) ? [[0.35 + 0.3 * rnd(f.seed, 21), 'eng', '#C8402E']] : [];
  const a = [], w = menge(L);
  for (let i = 0; i < 2; i++) if (rnd(f.seed, L.tag, 20 + i) < w * (i ? 0.5 : 0.75)) a.push([0.22 + i * 0.5 + 0.1 * rnd(f.seed, L.tag, 24 + i), rnd(f.seed, L.tag, 26 + i) < 0.55 ? 'tuch' : 'hose', STOFF[Math.floor(rnd(f.seed, L.tag, 28 + i) * STOFF.length)]]);
  return a;
}

// ---------- Bild: Was im Ausschnitt zu sehen ist, wird einmal je Sekunde neu bestimmt ----------
const WARM = ['#FFD27A', '#FFC65E', '#FFE2A6', '#F8BC62', '#FFF1D0'], VORHANG = ['#D9883E', '#C97B4A', '#E0A050'], TV = ['#7FB4FF', '#4E83E0', '#A9D0FF', '#3A62B8', '#8FA8F0'], PARTY_F = ['#FF5FA2', '#6FD0FF', '#FFE05A', '#9B6BFF'];
const S = { key: '', hell: [], waesche: [], licht: [], eigen: null };
const an = (f, anteil) => { let x = anteil * f.b; for (const r of f.r) { if (x < r[2]) return [Math.round(r[0] + x), r[1]]; x -= r[2]; } const r = f.r[f.r.length - 1]; return [r[0], r[1]]; };
function sicht(c) {
  const v = c.view, L = c.L, fl = c.s.flags, x0 = (v.x0 - 1) >> 3, y0 = (v.y0 - 1) >> 3, x1 = (v.x1 + 1) >> 3, y1 = (v.y1 + 1) >> 3, key = `${x0},${y0},${x1},${y1},${Math.floor(L.min * 5)},${L.tag},${L.sig},${fl[UM]},${fl[LICHT]},${fl[TUCH]},${fl[GEKLAUT]}`;
  if (key === S.key) return S;
  fenster();
  const nacht = c.hell.dunkel > 0.05, k = nacht ? c.kx?.() : null, da = !!k?.da?.(fl.zimmer), auf = new Map(), m = Math.floor(L.min);
  S.key = key; S.hell = []; S.waesche = []; S.licht = []; S.eigen = null;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (const f of kacheln.get(kachel(x, y)) || []) {
    if (f.eigen) S.eigen = f;
    for (const w of waesche(f, L, c.s)) S.waesche.push([...an(f, w[0]), w[1], w[2], f.seed]);
    if (!nacht) continue;
    let art = null;
    if (f.lokal) { if (!auf.has(f.lokal)) auf.set(f.lokal, !!k && offen(f.lokal, k)); art = strom(L) && rnd(f.seed, L.tag, 30) < (auf.get(f.lokal) ? 0.85 : 0.06) ? 'licht' : null; }   // hell heißt: offen. Oder jemand hat vergessen auszumachen
    else if (!f.zimmer) art = strom(L) && L.min > 1100 && L.min < 1400 && rnd(f.seed, L.tag, 30) < 0.4 ? 'licht' : null;
    else art = licht(f, L, c.s, da);
    if (!art) continue;
    const wach = f.zimmer && geweckt(f, L, c.s), q = { f, art, wer: null, geht: 0, ton: WARM[Math.floor(rnd(f.seed, 40) * WARM.length)], zu: f.zimmer && !wach && rnd(f.seed, L.tag, 41) < 0.5 ? Math.floor(rnd(f.seed, L.tag, 42) * 3) : -1, stoff: VORHANG[Math.floor(rnd(f.seed, 43) * 3)] };
    if (f.b >= 12 && (wach || (art !== 'tv' && rnd(f.seed, m, 44) < 0.2))) { q.wer = 0.2 + 0.6 * rnd(f.seed, wach ? 1 : m, 45); q.geht = wach ? 0 : rnd(f.seed, m, 46) < 0.6 ? 1 : 0; }
    S.hell.push(q);
    if (S.licht.length < 60) S.licht.push([f.x, f.y + 0.1, 1.5, art === 'tv' ? [0.45, 0.65, 1] : art === 'party' ? [1, 0.5, 0.8] : [1, 0.78, 0.46], art === 'tv' ? 0.16 : 0.26]);
  }
  return S;
}
// Schräge Fenster bestehen aus vielen schmalen Streifen. Von weitem zusammengefasst, wo sie höchstens vier Punkte auseinanderliegen
const fasse = (r, egal) => r.reduce((l, [x, y, b, h, teil]) => { const z = l[l.length - 1], o = z && Math.min(z[1], y), u = z && Math.max(z[1] + z[3], y + h); if (z && (egal || z[4] === teil) && u - o <= GLAS + 4) { z[2] = x + b - z[0]; z[1] = o; z[3] = u - o; } else l.push([x, y, b, h, teil]); return l; }, []).map(([x, y, b, h, teil]) => [x, y + ((h - GLAS) >> 1), b, GLAS, teil]);
const vorhang = (g, f, farbe) => { g.fillStyle = farbe; for (const p of [0, 0.09, 0.18, 0.27, 0.7, 0.79, 0.88, 0.95]) { const [x, y] = an(f, p); g.fillRect(x, y, 2, GLAS); } }; // unsere: türkis, damit man das Fenster von unten findet
function male(g, q, L, t, al, weit) { // weit: 1 halbe Größe, 2 kleiner: Da ist das Glas ein Strich, Vorhänge sieht man nicht mehr
  const { f, art } = q, schein = weit ? f.schein ||= fasse(f.r, true) : f.r, zu = weit > 1 ? -1 : q.zu, rs = !weit ? f.r : zu < 0 ? schein : f.grob ||= fasse(f.r), tick = Math.floor(t / 170), ton = art === 'tv' ? TV[Math.floor(rnd(f.seed, tick >> (rnd(f.seed, tick >> 3) < 0.5 ? 1 : 0)) * 5)] : art === 'party' ? PARTY_F[Math.floor(t / 420 + f.nr) % 4] : art === 'eigen' ? '#FFF3D6' : q.ton;
  g.globalAlpha = al * 0.3; g.fillStyle = ton;
  for (const r of schein) g.fillRect(r[0], r[1] - 1, r[2], r[3] + 6);                    // Schein auf Balkon und Geländer
  g.globalAlpha = al;
  for (const r of rs) if (zu < 0 || r[4] !== zu) g.fillRect(r[0], r[1], r[2], r[3]);
  if (zu >= 0) { g.globalAlpha = al * 0.85; g.fillStyle = art === 'tv' ? '#2C4A86' : q.stoff; for (const r of rs) if (r[4] === zu) g.fillRect(r[0], r[1], r[2], r[3]); g.globalAlpha = al; } // zugezogener Vorhang
  if (art === 'eigen') vorhang(g, f, '#22B5A2');
  if (q.wer != null) { // jemand geht vorbei oder steht am Fenster
    const p = q.geht ? klemm(q.wer + Math.sin((L.min % 1) * Math.PI) * 0.35 - 0.1) : q.wer, [x, y] = an(f, Math.min(0.94, p));
    g.fillStyle = '#33241F'; g.fillRect(x - 1, y, 3, 3); g.fillRect(x - 2, y + 3, 5, 3);
  }
}
export default {
  id: 'fassaden', karten: ['out'],
  figuren(g, c) { // unter der Nacht und unter den Kronen: Handtücher und Badehosen, im Wind mit losem Saum
    const { waesche: l, eigen } = sicht(c), wi = c.L.wind, weit = fern(g, 0.6);
    if (eigen) vorhang(g, eigen, '#2FA99A');
    for (const [x, y, art, farbe, seed] of l) {
      if (weit) { g.fillStyle = farbe; g.fillRect(x - 4, y + 5, 8, art === 'hose' ? 5 : 8); continue; }
      const w = wi?.st ? Math.round(Math.sin(c.t / (420 - 90 * wi.st) + seed % 7) * 0.8 + wi.x * 0.7) : 0;
      if (art === 'hose') { g.fillStyle = farbe; g.fillRect(x - 3, y + 5, 7, 3); g.fillRect(x - 3 + w, y + 8, 3, 3); g.fillRect(x + 1 + w, y + 8, 3, 3); continue; }
      if (art === 'hemd') { g.fillStyle = farbe; g.fillRect(x - 4, y + 5, 9, 3); g.fillRect(x - 2, y + 8, 5, 2); g.fillRect(x - 2 + w, y + 10, 5, 3); continue; }
      g.fillStyle = '#1E2A22'; g.fillRect(x - 5, y + 5, 10, 1);
      g.fillStyle = farbe; g.fillRect(x - 4, y + 5, 8, 4); g.fillRect(x - 4 + w, y + 9, 8, 4);
      g.fillStyle = art === 'eng' ? '#F2C94C' : '#FFFFFF'; if (art === 'eng') g.fillRect(x - 1, y + 7, 3, 3); else if (farbe !== '#FFFFFF') g.fillRect(x - 4 + w, y + 11, 8, 1);
    }
  },
  kronen(g, c) { // liegt über der Nacht: Fenster leuchten wirklich
    const d = c.hell?.dunkel; if (!(d > 0.05)) return;
    const a0 = g.globalAlpha, al = Math.min(1, d * 1.2), weit = fern(g) ? 2 : fern(g, 0.6) ? 1 : 0;
    for (const q of sicht(c).hell) male(g, q, c.L, c.t, al, weit);
    g.globalAlpha = a0;
  },
  licht: c => (c.hell?.dunkel > 0.05 ? sicht(c).licht : []),
};
