// Paket sicherheit: die Bühne. Viermal in der Sekunde wird gerechnet, was die laufenden Störfälle zeigen (szene.js), und auf die Leute aus dem Vorrat (figuren.js) verteilt: Wer neu dazukommt,
// läuft herein, wer eine neue Stelle bekommt, geht hin, wer fertig ist, geht weg. Gestellt wird nur, was um den Spieler herum zu sehen ist. bild.js malt stand.dinge und stand.fahrten.
import * as F from '../../ibiza/figuren.js';
import { rnd, hashStr, wirke } from '../../ibiza/kern.js';
import { EINTREFF } from '../sim/sicherheit/eintreff.gen.js';
import { faelle, fach, jetzt, eben, gestern, letzte, FELD } from './lage.js';
import { szene, nachtag, GEHT, TORE, quer } from './szene.js';
import { rolle, kart } from './funk.js';
import { park } from '../simwelt.js';
import { VORRAT } from './figuren.js';
import { klein } from './klein.js';

const WEIT = 46, TAKT = 250, MS = 5000; // Felder um den Spieler · echte ms · so lange dauert eine Parkminute
export const stand = { dinge: [], fahrten: [], um: 0, seit: 0, faelle: [] };
let W = null, karte = null, ab = -1e9, da = new Map(), frei = {}, kannte = new Set(), geht = [];
let tueren = []; // getarnte Türen, je das begehbare Feld davor
const w01 = (key, s) => rnd(hashStr(key), s);

function neu(c) { ab = -1e9; for (const r of da.values()) r.fig.lokal = null; for (const g of geht) g.fig.lokal = null; da.clear(); geht = []; rolle.clear(); kannte.clear(); W = c.W; karte = c.karte; stand.dinge = []; stand.fahrten = []; tueren = karte === 'park' && W ? EINTREFF.zugaenge.map(z => freiBei({ karte, x: z.at[0] / FELD, y: z.at[1] / FELD }, 6)).filter(Boolean) : [];
  frei = {}; if (W) for (const [r, n] of Object.entries(VORRAT)) frei[r] = Array.from({ length: n }, (_, i) => F.figur(W, `sicherheit-${r}-${i}`)).filter(Boolean); }
export const raeume = () => { if (W) neu({ W, karte: null }); W = null; };

// Wege: höchstens drei neue Suchen je Takt, sonst stockt das Bild
let suchen = 0;
const laenge = leg => F.wegVon(W, leg)?.len ?? null;
function schicke(r, zx, zy, tempo, start = null) {
  const L = r.L, G = W.N.G[karte], p = start ?? F.stand(W, r.fig, L) ?? r.p, a = F.naheFrei(G, p.x, p.y), b = F.naheFrei(G, zx, zy), leg = { karte, x0: a[0], y0: a[1], x1: b[0], y1: b[1], ms: 0 };
  const len = laenge(leg); if (len == null) return false;
  leg.ms = Math.max(200, len / tempo * 1000); const e = r.e;
  r.fig.lokal = { p: { karte, x: p.x, y: p.y, haltung: 'steht', pi: -1, dx: zx - p.x || 1, e, lokal: true }, leg, start: L.ms, ziel: { karte, x: zx, y: zy, haltung: r.haltung, pi: -1, dx: r.dx, e, lokal: true }, zu: null }; r.fig.q = r.fig.c = null; r.len = len; return true;
}
function stelle(r, x, y) { F.setze(r.fig, karte, x, y, r.e); Object.assign(r.fig.lokal.p, { haltung: r.haltung, dx: r.dx }); }

// Wo jemand herkommt: aus der nächsten getarnten Tür, sonst von da, wo man ihn nicht sieht
function herkunft(o, key) {
  const z = tueren.map(q => ({ ...q, d: Math.hypot(q.x - o.x, q.y - o.y) })).filter(q => q.d < 30 && q.d > 4).sort((a, b) => a.d - b.d)[0]; if (z) return z;
  const G = W.N.G[karte]; for (let i = 0; i < 8; i++) { const w = (w01(key, 3) + i / 8) * 6.283, [x, y] = F.naheFrei(G, o.x + Math.cos(w) * 13, o.y + Math.sin(w) * 9, 5); if (G.frei(x, y)) return { x: x + 0.5, y: y + 0.5 }; }
  return { x: o.x, y: o.y };
}
const eins = new Map(); // dasselbe Aussehen, dasselbe Objekt: figuren.js hält fertige Bilder je Eintrag vor
function eintrag(L) { const key = `${L.tut}|${JSON.stringify(L.als ?? '')}`; if (!eins.has(key)) { if (eins.size > 600) eins.clear(); eins.set(key, { tut: L.tut, ...(L.als && { als: L.als }) }); } return eins.get(key); }
const SCHWEBT = new Set(['wasser', 'strahl', 'rauch', 'frost', 'tropfen']);
const freiBei = (o, r = 7) => { const G = W?.N.G[o.karte]; if (!G || G.frei(o.x, o.y)) return o; const [x, y] = F.naheFrei(G, o.x, o.y, r); return G.frei(x, y) ? { ...o, x: x + 0.5, y: y + 0.5 } : null; }; // null: im Umkreis kein Weg

/** Ein langes Ding (Rohr, drei Felder) liegt in seiner Richtung ganz auf dem Boden: an der nächsten Stelle im Gang, an der beide Enden Platz haben. */
export function laengs(o) {
  const G = W?.N.G[o.karte], [a, b] = o.richtung; if (!G) return o;
  for (const v of [0, -1, 1, -2, 2, -3, 3, -4, 4]) for (const q of [0, 0.7, -0.7, 1.4]) { const x = o.x + a * v - b * q, y = o.y + b * v + a * q; if ([-1.45, -0.7, 0, 0.7, 1.45].every(d => G.frei(x + a * d, y + b * d))) return { ...o, x, y }; }
  return freiBei(o, 4) ?? o;
}

/** Alles, was jetzt zu zeigen ist, ohne es zu stellen: { leute, dinge, fahrten, ids }. */
export function spiel(k, l, s) {
  const um = jetzt(l, s), P = fach(s), out = { leute: [], dinge: [], fahrten: [], ids: [], um }; if (um == null) return out;
  const nimm = (S, art) => { for (const q of S.leute) q.art = art; for (const n of ['leute', 'dinge', 'fahrten']) out[n].push(...S[n]); };
  for (const f of faelle(k)) { out.ids.push(f.id); nimm(szene(f, { um, hilfe: P.hilfe[f.id], frei: freiBei }), f.art); }
  for (const a of eben(l, s)) { const f = letzte.get(a.id); if (f) { out.ids.push(a.id); nimm(szene({ ...f, wahl: a.wahl, seit: a.ende }, { um, nach: Math.max(0, um - a.ende), hilfe: a.hilfe, frei: freiBei }), a.art); } }
  const L = park(k)?.lies('sicherheit'), dazu = { leute: [], dinge: [], fahrten: [] }; // was die Zentrale angeordnet hat: geschlossene Tore, losgeschickte Teams
  for (const t of L?.tore ?? []) if (t.zu) for (const [i, o] of TORE[t.nr].seiten.entries()) { // auf beiden Seiten: quer über den Weg, davor einer, der jeden hinauslässt
    const key = `tor${t.nr}:${i}`; for (const d of [-2.3, 0, 2.3]) dazu.dinge.push({ form: 'absperrung', key: `${key}:${d}`, ...quer(o, TORE[t.nr].r, d) });
    dazu.leute.push({ rolle: 'dienst', key, fall: key, ...o, y: o.y + 1.1, tut: 'lässt hinaus, wer hinaus will, und keinen hinein' });
  }
  for (const g of P.geschickt) { const T = L?.teams.find(t => t.id === g.team), o = { karte: 'park', x: g.x, y: g.y }; if (T) for (const i of [0, 1]) dazu.leute.push({ rolle: T.zivil ? 'zivil' : 'dienst', key: `team-${g.team}:${i}`, fall: `team-${g.team}`, ...o, x: o.x + i * 1.4, y: o.y + 1 + i * 0.4, tut: i ? 'hört zu, was die Leute sagen' : 'ist da, weil ihr es gesagt habt', satz: 'Die Zentrale sagt, ihr wolltet uns hier. Dann sind wir hier. Sechzig Minuten.' }); }
  if (kart.o && um < kart.bis && kart.bis - um < 20) dazu.fahrten.push({ form: 'kart', key: 'abgeholt', steht: true, ...kart.o }); // womit die Familie gebracht wurde (funk.js)
  const K = klein(L, um); dazu.leute.push(...K.leute); dazu.dinge.push(...K.dinge); // ein Rucksack ohne Besitzer, ein Kind an seinen Schuhen
  nimm(dazu, 'sonst');
  if (l.min >= 540 && l.min < 1080) for (const a of gestern(l, s)) nimm(nachtag(a), a.art);
  out.dinge = out.dinge.map(o => (o.karte !== 'park-gaenge' || SCHWEBT.has(o.form) ? o : o.richtung ? laengs(o) : freiBei(o, 4) ?? o)); // unten ist der Boden schmal: Was steht oder liegt, liegt nie in der Wand
  return out;
}

export function takt(c) {
  if (!c.W || !c.u) return;
  if (c.W !== W || c.karte !== karte) neu(c);
  if (c.echt - ab < TAKT && c.echt >= ab) return; ab = c.echt;
  const k = c.kx(), S = spiel(k, c.L, c.s), u = c.u, L = c.L, nah = (o, d = WEIT) => o.karte === karte && Math.hypot(o.x - u.x, o.y - u.y) < d;
  if (Math.abs(S.um - stand.um) > 1) gesehen.clear(); seither = Math.max(0, Math.min(1, S.um - (stand.um ?? S.um))); stand.um = S.um; stand.seit = L.ms; stand.faelle = S.ids; stand.dinge = S.dinge.filter(o => nah(o)); suchen = 3;
  stand.fahrten = fahre(S.fahrten.filter(o => o.karte === karte), S.um, u);
  const soll = new Map(), jetztDa = new Set(); for (const q of S.leute) if (!q.weg && nah(q) && !soll.has(q.key)) { soll.set(q.key, q); jetztDa.add(q.fall); }
  // Mitte der Szene: Wer steht, schaut dorthin
  const mitte = new Map(); for (const q of soll.values()) { const m = mitte.get(q.fall) ?? { x: 0, n: 0 }; m.x += q.x; m.n++; mitte.set(q.fall, m); }
  for (const [key, r] of da) if (!soll.has(key)) { da.delete(key); rolle.delete(r.fig.def.id); r.L = L; verlasse(r, u); }
  for (const g of geht) if (g.fig.lokal?.zu) continue; else if (!g.fig.lokal || L.ms > g.bis || Math.hypot((F.stand(W, g.fig, L)?.x ?? 1e9) - u.x, (F.stand(W, g.fig, L)?.y ?? 1e9) - u.y) > 26) { g.fig.lokal = null; g.fertig = true; frei[g.r].push(g.fig); }
  geht = geht.filter(g => !g.fertig);
  for (const q of [...soll.values()].sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))) {
    let r = da.get(q.key); const o = freiBei(q); if (!o) continue; const m = mitte.get(q.fall), dx = (m.x / m.n - o.x) || 1, haltung = q.haltung ?? 'steht', e = eintrag(q), erst = !r;
    if (!r) { const fig = frei[q.rolle]?.shift(); if (!fig) continue; r = { fig, r: q.rolle, x: null, y: null, marke: null }; da.set(q.key, r); }
    Object.assign(r, { L, e, haltung, dx, q }); rolle.set(r.fig.def.id, { fall: q.fall, key: q.key, x: r.p?.x ?? o.x, y: r.p?.y ?? o.y, art: q.art, tut: q.tut, satz: q.satz, leiter: q.leiter, n: hashStr(q.key) });
    if (r.fig.lokal?.zu) continue; // er spricht gerade mit euch
    if (!r.fig.lokal && !erst) { stelle(r, r.p?.x ?? o.x, r.p?.y ?? o.y); r.x = null; } // nach einem Gespräch hat der Rahmen ihn losgelassen
    if (q.strom) { strom(r, q, o); continue; }
    if (erst && q.start && q.marke) { if (!unterwegs(r, q, o)) stelle(r, o.x, o.y); Object.assign(r, { x: o.x, y: o.y, marke: q.marke }); continue; }
    if (erst) { const live = kannte.has(q.fall) && suchen > 0, h = live && !q.eng ? q.start ?? herkunft(o, q.key) : null; if (h) { suchen--; stelle(r, h.x, h.y); if (!schicke(r, o.x, o.y, q.tempo ?? GEHT, h)) stelle(r, o.x, o.y); } else stelle(r, o.x, o.y); Object.assign(r, { x: o.x, y: o.y, marke: q.marke }); }
    else if (r.x == null || Math.hypot(r.x - o.x, r.y - o.y) > 0.3 || r.marke !== q.marke) {
      if (q.start && q.marke && r.marke !== q.marke) { if (!unterwegs(r, q, o)) stelle(r, o.x, o.y); Object.assign(r, { x: o.x, y: o.y, marke: q.marke }); continue; }
      const p = F.stand(W, r.fig, L) ?? o, d = Math.hypot(p.x - o.x, p.y - o.y); if (d > 0.3 && d < 60) { if (suchen <= 0) continue; suchen--; if (!schicke(r, o.x, o.y, q.tempo ?? GEHT)) stelle(r, o.x, o.y); } else stelle(r, o.x, o.y);
      Object.assign(r, { x: o.x, y: o.y, marke: q.marke });
    }
    const z = r.fig.lokal; if (z && !z.zu) { const p = z.leg && L.ms - z.start < z.leg.ms ? z.p : z.leg ? z.ziel : z.p; if (p.e !== e || p.haltung !== haltung) { z.p.e = e; if (z.leg) Object.assign(z.ziel, { e, haltung }); else Object.assign(z.p, { haltung, dx }); } }
    r.p = F.stand(W, r.fig, L);
  }
  kannte = jetztDa; amTor(c, k, L);
}
// Ein geschlossenes Tor hält auf: Wer bis an die Absperrung läuft, bleibt stehen, und der Posten davor redet (funk.js). Je Tor und Tag einmal, danach kennt er euch. Wer gerade mit einem Ziel unterwegs ist, wird durchgelassen.
let vorher = null;
function amTor(c, k, L) {
  const u = { x: c.u.x, y: c.u.y }, war = vorher; vorher = u; if (karte !== 'park' || !war || Math.hypot(u.x - war.x, u.y - war.y) > 4 || c.reise) return;
  for (const t of park(k)?.lies('sicherheit')?.tore ?? []) {
    if (!t.zu || c.s.einmal[`sicherheit-tor-${t.nr}`] === L.tag) continue;
    const { r, seiten: [a, b] } = TORE[t.nr], M = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, laengs = p => (p.x - M.x) * r[0] + (p.y - M.y) * r[1], vor = Math.hypot(b.x - a.x, b.y - a.y) / 2 + 0.9, q = laengs(u);
    if (Math.abs(q) >= vor || Math.abs(laengs(war)) < vor || Math.abs((u.x - M.x) * r[1] - (u.y - M.y) * r[0]) > 5) continue;
    const P = da.get(`tor${t.nr}:${q < 0 ? 0 : 1}`); if (!P) return;
    c.s.einmal[`sicherheit-tor-${t.nr}`] = L.tag; for (const w of c.v?.st.units ?? []) { w.path = []; w.goal = null; w.intent = null; }
    wirke({ tun: { frei: true, gleich: true, rede: P.fig.def } }, k); c.fertig(k); return;
  }
}
// Ein langer Weg, von dem man nur ein Stück sieht: marke 'los', 'ab' = unterwegs seit Beginn des Schritts; 'da', 'an' = kurz vor dem Ziel (nah Felder davor)
function unterwegs(r, q, o) {
  const G = W.N.G[karte], z = F.naheFrei(G, o.x, o.y), a = F.naheFrei(G, q.start.x, q.start.y); if (q.start.karte !== karte) return false;
  const leg = { karte, x0: a[0], y0: a[1], x1: z[0], y1: z[1], ms: 1 }, w = F.wegVon(W, leg); if (!w) return false;
  if (q.nah) { const [x, y] = F.aufWeg(w, Math.max(0, 1 - q.nah / Math.max(1, w.len))); if (Math.hypot(x - o.x, y - o.y) < 1) return false; return schicke(r, o.x, o.y, q.tempo ?? GEHT, { x, y }); }
  if (!schicke(r, o.x, o.y, q.tempo ?? GEHT, q.start)) return false;
  if (q.seit != null) r.fig.lokal.start -= Math.max(0, stand.um - q.seit) * MS; return true;
}
// Einer von vielen, die hintereinander denselben Weg gehen: Ist er drüben, fängt er vorn wieder an
function strom(r, q, o) {
  const a = freiBei(q.strom) ?? o, z = r.fig.lokal; if (r.sx === a.x && r.zx === o.x && r.zy === o.y && z?.leg) { if (r.L.ms - z.start > z.leg.ms + 300) { z.start = r.L.ms; } z.p.e = r.e; z.ziel.e = r.e; r.p = F.stand(W, r.fig, r.L); return; }
  if (suchen <= 0 && z) return; suchen--;
  const v = w01(q.key, 5) * 0.5; if (!schicke(r, o.x, o.y, (q.tempo ?? GEHT) * (0.9 + v * 0.3), a)) return stelle(r, a.x, a.y);
  const l = r.fig.lokal, vor = (q.folge ?? 0) * 1700; l.p = { ...l.p, x: a.x, y: a.y }; l.start -= vor % l.leg.ms; Object.assign(r, { sx: a.x, zx: o.x, zy: o.y, x: o.x, y: o.y }); r.p = F.stand(W, r.fig, r.L);
}
function verlasse(r, u) { // sichtbar weggehen, außer man sähe es ohnehin nicht
  const p = r.fig.lokal && F.stand(W, r.fig, r.L); if (!p || Math.hypot(p.x - u.x, p.y - u.y) > 24 || suchen <= 0) { if (r.fig.lokal && !r.fig.lokal.zu) r.fig.lokal = null; if (!r.fig.lokal) return void frei[r.r].push(r.fig); }
  suchen--; const h = herkunft(p ?? r.p, `${r.q.key}weg`); r.haltung = 'steht'; r.e = eintrag({ tut: 'hat Feierabend von diesem Einsatz' }); if (!r.fig.lokal.zu) schicke(r, h.x, h.y, GEHT);
  geht.push({ fig: r.fig, r: r.r, bis: r.L.ms + (r.fig.lokal.leg?.ms ?? 9000) + 200 });
}

// ---------- Fahrzeuge ----------
// Fahrt: { form, x, y (Ziel), kommt (woher), an (Parkminute der Ankunft) oder seit + tempo, geht + gehtSeit, steht } → { …, px, py, wx, wy (Richtung), faehrt }
const wege = new Map();
function strecke(von, nach) {
  const G = W.N.G[karte], a = F.naheFrei(G, von.x, von.y, 9), b = F.naheFrei(G, nach.x, nach.y, 9), key = `${a}|${b}`; if (wege.has(key)) return wege.get(key);
  if (suchen <= 0) return null; suchen--; const w = F.wegVon(W, { karte, x0: a[0], y0: a[1], x1: b[0], y1: b[1], ms: 1 }); if (wege.size > 40) wege.clear(); wege.set(key, w ?? null); return w;
}
const RUECK = 1.6; // Felder: Über so ein Stück wird die Richtung gemittelt, sonst zuckt der Wagen an jeder Ecke
function auf(w, s) { const p = F.aufWeg(w, Math.max(0, Math.min(1, s / w.len))), q = F.aufWeg(w, Math.max(0, Math.min(1, (s - RUECK) / w.len))), n = F.aufWeg(w, Math.max(0, Math.min(1, (s + RUECK) / w.len))); return { px: p[0], py: p[1], wx: n[0] - q[0] || 1, wy: n[1] - q[1] }; }
let seither = 0; const verzug = new Map(); // Wagen → Parkminuten hinter dem Plan: Er hält, wenn die Familie im Weg steht, auch mit Blaulicht
function rollt(o, w, s, tempo, u) {
  const v = verzug.get(o.key) ?? 0; s -= v * tempo; if (s < 0) return null; if (s >= w.len) return { ...o, ...auf(w, w.len), px: o.x, py: o.y, faehrt: false, da: true };
  const wart = [0.5, 2, 3.5].some(d => { const q = auf(w, s + d); return Math.hypot(q.px - u.x, q.py - u.y) < 2; }); if (wart) verzug.set(o.key, v + seither);
  return { ...o, ...auf(w, s), w, s, tempo: wart ? 0 : tempo, faehrt: true, wartet: wart };
}
function fahre(l, um, u) {
  for (const M of [verzug, daneben, gesehen]) for (const key of M.keys()) if (!l.some(o => o.key === key)) M.delete(key);
  return l.map(o => {
    if (daneben.has(o.key)) { const [x, y] = daneben.get(o.key); o = { ...o, x: o.x + x, y: o.y + y }; } else if (!['heli', 'trage'].includes(o.form) && !gesehen.has(o.key)) o = platz(o, u); // nach einem Zeitsprung wäre er schon da, und die Familie steht womöglich auf seinem Platz
    gesehen.add(o.key);
    if (o.form === 'heli') return o;
    const steht = { ...o, px: o.x, py: o.y, wx: 1, wy: 0, faehrt: false }; if (o.steht) return steht;
    const von = o.start ?? o.kommt ?? herkunft(o, o.key), tempo = o.tempo * MS / 1000; // Felder je Parkminute
    if (o.geht && um >= o.gehtSeit) { const w = strecke(o, o.geht); if (!w) return steht; const q = rollt(o, w, (um - o.gehtSeit) * tempo, tempo, u); return q?.da ? null : q; }
    const w = strecke(von, o); if (!w) return um - o.seit > 3 ? steht : null;
    return rollt(o, w, o.nah ? w.len - o.nah + Math.max(0, um - o.seit - (o.halb ?? 0)) * tempo : o.an != null ? w.len - (o.an - um) * tempo : (um - o.seit) * tempo, tempo, u);
  }).filter(o => o && Math.hypot((o.px ?? o.x) - u.x, (o.py ?? o.y) - u.y) < WEIT + (o.form === 'heli' ? 40 : 0));
}
const daneben = new Map(), gesehen = new Set(), LANG = 3.2; // Wagen → um wie viel er neben seinem Platz hält · schon einmal gezeigt · Felder Abstand
function platz(o, u) {
  if (Math.hypot(o.x - u.x, o.y - u.y) >= LANG) return o;
  for (const d of [LANG + 0.6, LANG + 2.4]) for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, x = u.x + Math.cos(w) * d, y = u.y + Math.sin(w) * d, G = W.N.G[karte]; if ([-1.2, 0, 1.2].every(q => G.frei(x + q, y))) { daneben.set(o.key, [x - o.x, y - o.y]); return { ...o, x, y }; } }
  return o;
}
/** Wo ein fahrender Wagen in diesem Bild ist (zwischen zwei Takten). */
export function fahrt(o, ms) { if (!o.faehrt) return o; const s = o.s + (ms - stand.seit) / MS * o.tempo; return s >= o.w.len ? { ...o, ...auf(o.w, o.w.len) } : { ...o, ...auf(o.w, s) }; }
export const gestellt = () => [...da.values()].map(r => ({ key: r.q.key, rolle: r.r, id: r.fig.def.id, fig: r.fig, leiter: r.q.leiter, fall: r.q.fall }));
/** Wo eine gestellte Figur gerade ist. */
export const ort = (fig, L) => F.stand(W, fig, L);
