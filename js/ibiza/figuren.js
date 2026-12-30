// Ibiza-Welt: Figuren mit Tagesablauf. Ohne DOM (gezeichnet wird in ein übergebenes Canvas-Kontextobjekt).
// Wo eine Figur ist, ergibt sich allein aus ihrem Plan, der Lage (uhr.js) und der Karte: kein Zustand, der sich aufschaukelt, beide
// Spieler sehen dasselbe. Sehr viele Figuren kosten fast nichts: Je Figur liegt ein Abschnitt im Zwischenspeicher („steht bis 10:30
// an der Theke“), Wege (A*) werden nur für Figuren gesucht, die auf der gezeigten Karte im Bild laufen, höchstens ein paar je Bild.
// Nur drei Dinge sind örtlich (jeder Spieler für sich): eine Figur bleibt stehen, solange man mit ihr spricht (halte/lasse), sie
// kommt zur Gruppe (hole), und die Gruppe selbst steht in einer Schlange (W.gast).
//
// Figur (Paketdaten): { id, name, gesicht: 'hildegard' (sprites/hildegard.png, echtes Gesicht) | bild: 'ibiza-welt/gaeste/kellner' (art/…png)
//   | look: { haut, haar, hemd, hose, hut: 'stroh' | 'kappe', brille, hand: <Ding-Form>, rot: 0..1 },
//   n: 12 (Gruppe gleicher Figuren, jede etwas anders), versatz: 10 (Minuten Streuung der Zeiten in der Gruppe), zusammen: true (die Gruppe
//   geht gemeinsam und sitzt beieinander), tags: ['personal'],
//   tag: [{ von: '05:30', ort, platz: 'sitz' | 'theke' | 'liege' | …, was: 'tretboot' (drittes Feld der Stelle), reihe: 1, im: 'wasser',
//           wenn: Bedingung der Welt, als: { …look, bewegt: 'tanzt' }, tut: 'Text', tags, weg: true (nicht in der Welt), runde: [ort, …] + takt,
//           schlange: '<schlange>', mit: '<figur>' (tut, was sie tut, neben ihr), legt: { form: 'handtuch', bis: '18:00' }, voll: { ort, platz } }], rede: […] }
import { REG, MIN_MS, TAG0, SPERRSTUNDE, WT, rnd, hashStr, minuten, verschoben, gilt, stellen, istGemalt, mitAnhang, aussen, weltDef } from './kern.js';
import { tagBeginn, TAG_MS } from './uhr.js';
import { findPath } from '../quest/path.js';

const GEH = 2.4, INK = '#1E2A22';         // Kacheln je echte Sekunde
const ENDE = TAG0 + TAG_MS / MIN_MS;      // Ende des Urlaubstags in Minuten
// Sperrstunde (00:30): Wer im Plan nichts Eigenes für die Nacht stehen hat, geht heim: Personal zum Bus in der Vorfahrt, Gäste in ihren Flügel. Bleiben: Tiere, Figuren
// mit nachts: true und wer einen Eintrag ab 00:30 hat. heim: gilt nur, wenn sie davor da war (abschnitt), sonst stünde das Hochzeitspaar jede Nacht an der Straße.
const NACHTPLAN = new WeakMap();
export function mitNacht(def) {
  if (def.nachts || def.tags?.includes('tier') || def.tag.some(e => minuten(e.von) >= SPERRSTUNDE)) return def;
  let d = NACHTPLAN.get(def);
  if (!d) NACHTPLAN.set(def, d = { ...def, tag: [...def.tag, { von: '00:30', heim: true, ort: def.tags?.includes('personal') ? 'vorfahrt-palace' : `wing-${2 + hashStr(def.id) % 8}000.flur`, tut: 'geht schlafen' }, { von: '01:15', weg: true }] });
  return d;
}
// anker (kern.js verschoben): Plan, Zurufe, Gespräche und Schlangenzeiten einer Figur wandern zusammen. Was keine Uhrzeit nennt, bleibt dasselbe Objekt (at einer Gruppe wird an seiner Identität erkannt)
export function mitUhr(def) {
  const A = def.anker?.(); if (!A) return def;
  const um = z => verschoben(minuten(z), A), zeit = z => (Array.isArray(z) ? z.map(zeit) : um(z));
  const wenn = w => { if (!w || typeof w !== 'object') return w; if (Array.isArray(w)) { const l = w.map(wenn); return l.some((x, i) => x !== w[i]) ? l : w; }
    let o = w; for (const [n, v] of Object.entries(w)) { const x = n === 'zeit' ? zeit(v) : wenn(v); if (x !== v) o = { ...o, [n]: x }; } return o; };
  const satz = e => { if (!e || typeof e !== 'object') return e; const w = wenn(e.wenn), l = e.wahl?.map(satz), neu = w !== e.wenn || l?.some((x, i) => x !== e.wahl[i]); return neu ? { ...e, wenn: w, ...(l && { wahl: l }) } : e; };
  return { ...def, ...(def.tag && { tag: def.tag.map(e => ({ ...e, von: um(e.von), wenn: wenn(e.wenn) })) }), ...(def.nah && { nah: def.nah.map(satz) }), ...(def.rede && { rede: def.rede.map(satz) }), ...(def.ab != null && { ab: zeit(def.ab) }) };
}
const FREI = new Set([...',._:=+P']);
const HALTUNG = { liege: 'liegt', bett: 'liegt', tagesbett: 'liegt', handtuch: 'liegt', sitz: 'sitzt', bank: 'sitzt' };
const HAUT = ['#F6C9A8', '#EDB48E', '#D99A6C', '#B9774E', '#F2A28C'], HAAR = ['#3A2A1E', '#6B4A2A', '#C9A24A', '#E8E0D0', '#B5532E', '#1E1E22'];
const STOFF = ['#E0634C', '#3F8EF5', '#F2C94C', '#3FC1B0', '#F2994A', '#F28FB0', '#9B6BDF', '#FFFFFF', '#3CA050', '#28282F'];
// Bummeln: Gäste, die draußen sitzen oder stehen, vertreten sich zwischendurch die Beine (hin zu einem Ort in der Nähe, kurz schauen, zurück).
// So ist auf den Wegen immer jemand unterwegs, ohne dass eine Figur dazukommt. Ihr Platz bleibt solange ihrer.
const BUMMEL_MIN = 16, BUMMEL_PAUSE = 11_000, BUMMEL_ZIELE = ['platz-lobby-west', 'the-stage', 'pool-palace', 'bossa', 'pool-ovalada', 'shake-it', 'kinderpool-palace', 'portofino-terrasse', 'bruecke', 'baumplatz', 'rondell', 'zierbecken', 'kinder-terrasse',
  'vorfahrt-palace', 'vorfahrt-white-island', 'kreisel', 'zufahrt-strand', 'pool-white-island', 'olivera', 'sa-figuera', 'minigolf', 'volleyball', 'rettungsturm', 'strand-beachouse', 'strand-tanit', 'xtra-time-terrasse', 'la-sal-terrasse'];
const oct = (dx, dy) => { dx = Math.abs(dx); dy = Math.abs(dy); return dx + dy - 0.59 * Math.min(dx, dy); };

// ---------- Karten: Raster und Türnetz ----------
export function gitter(mission) {
  const rows = mission.layouts[0].map, h = rows.length, w = rows[0].length, tuer = new Set(Object.keys(mission.legend || {}));
  const ch = (x, y) => { x = Math.floor(x); y = Math.floor(y); return x >= 0 && y >= 0 && x < w && y < h ? rows[y][x] : '#'; };
  const ok = new Uint8Array(w * h); // begehbare Felder als Raster: die Wegsuche fragt sehr oft
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (FREI.has(rows[y][x]) || tuer.has(rows[y][x])) ok[y * w + x] = 1;
  // >>> ibiza:gaeste  Warum: Zwischen Möbeln, hinter Theken und auf Beckenrändern liegen einzelne freie Felder, die niemand erreicht (die
  // Wegsuche schneidet keine Ecken). Figuren, die dort ihren Platz bekamen, liefen in gerader Linie durch die Wand. Taschen unter 30 Feldern gelten darum als zu.
  const gesehen = new Uint8Array(w * h);
  for (let i = 0; i < ok.length; i++) if (ok[i] && !gesehen[i]) {
    const T = [i]; gesehen[i] = 1;
    for (let q = 0; q < T.length; q++) { const j = T[q], x = j % w; for (const m of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, j - w, j + w]) if (m >= 0 && m < ok.length && ok[m] && !gesehen[m]) { gesehen[m] = 1; T.push(m); } }
    if (T.length < 30 && !T.some(j => tuer.has(rows[Math.floor(j / w)][j % w]))) for (const j of T) ok[j] = 0;
  }
  // <<<
  // frei = zu Fuß begehbar (Kommazahl erlaubt) · feld = dasselbe für ganze Felder innerhalb der Karte (Wegsuche) · wasser = Meer und
  // Becken (Fahrzeuge, Schwimmen) · wand = versperrt die Sicht (Möbel nicht)
  return { w, h, rows, frei: (x, y) => { x = Math.floor(x); y = Math.floor(y); return x >= 0 && y >= 0 && x < w && y < h && ok[y * w + x] === 1; }, feld: (x, y) => ok[y * w + x] === 1,
    wasser: (x, y) => ch(x, y) === 'W', wand: (x, y) => ch(x, y) === '#' };
}
export function naheFrei(G, x, y, max = 6, ok = G.frei) { // nächstes begehbares Feld (Plätze liegen oft auf Möbeln)
  x = Math.floor(x); y = Math.floor(y);
  for (let r = 0; r <= max; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && ok(x + dx, y + dy)) return [x + dx, y + dy];
  return [x, y];
}
// Freie Sicht von a nach b: keine Wand dazwischen (Möbel, Büsche und Wasser versperren nichts)
export function sieht(G, x0, y0, x1, y1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
  for (let i = 1; i < n; i++) if (G.wand(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false;
  return true;
}
const pos = (m, ch) => { const rows = m.layouts[0].map; for (let y = 0; y < rows.length; y++) { const x = rows[y].indexOf(ch); if (x >= 0) return [x, y]; } return null; };
// Türziel mit Feld: enter: '<karte>:<x>,<y>' führt auf genau dieses Feld der anderen Karte ('out:x,y' ist derselbe Fall) → { karte, x, y } | null.
// Eine solche Tür ist ein Paar aus ihrem eigenen Feld und dem Zielfeld. baueNetz legt daraus beide Richtungen an; die andere Karte braucht dafür keine eigene Angabe
export const tuerZiel = enter => { const m = /^([a-z0-9-]+):(\d+),(\d+)$/.exec(enter || ''); return m ? { karte: m[1], x: +m[2], y: +m[3] } : null; };
// Wo kommt an, wer auf der Karte von am Feld at durch eine Tür mit dem Ziel enter geht? → { karte, x, y } | null (js/app.js ruft das über welt.tuerAnkunft)
//   '<karte>:<x>,<y>'  genau dieses Feld
//   '<karte>'          Gegenrichtung desselben Paars: die Tür der Zielkarte, deren Feldziel '<von>:<x>,<y>' at am nächsten liegt, höchstens nah Felder (Summe aus quer und hoch);
//                      ihr Ausgang ('back') zählt mit, wenn seine Heimtür dort liegt. Führen nur Türen mit bloßer Kennung zurück (Treppe und fünf Aufzüge eines Hotels,
//                      die Geschosse liegen übereinander), die nächste davon
//   sonst null:        kein Paar im Spiel, es gilt wie bisher ('back', Gegentür über ihr Zeichen)
export function tuerAnkunft(karten, von, at, enter, nah = 4) {
  const z = tuerZiel(enter), B = karten[enter];
  if (z) return karten[z.karte] ? z : null;
  let best = null;
  for (const [ch, D] of Object.entries(B?.legend || {})) {
    const q = D.enter === 'back' ? heimTuer(karten, enter) : tuerZiel(D.enter), d = q?.karte === von ? Math.abs(q.x - at.x) + Math.abs(q.y - at.y) : Infinity, p = d <= nah && (!best || d < best.d) && pos(B, ch);
    if (p) best = { karte: enter, x: p[0], y: p[1], d };
  }
  if (!best) for (const [ch, D] of Object.entries(B?.legend || {})) {
    const p = D.enter === von && pos(B, ch), d = p ? Math.abs(p[0] - at.x) + Math.abs(p[1] - at.y) : Infinity;
    if (d < (best?.d ?? Infinity)) best = { karte: enter, x: p[0], y: p[1], d };
  }
  return best && { karte: best.karte, x: best.x, y: best.y };
}
// Wohin führt der Ausgang (enter: 'back') eines Raums? Im Hotel an seine Außentür (karten.out.doors). Eine Zusatzkarte nennt die Stelle selbst
// (welt.tuer: { karte, at: [x, y] }), sonst ist es die erste Tür einer anderen Karte, die in sie hineinführt (enter: '<id>'). null = kein Ausgang dieser Art
const heime = new WeakMap(), netze = new WeakMap(); // netze: Ortsverzeichnis → Türnetz der Welt, die damit gebaut ist (baue); stelleVon fragt dort nach begehbarem Boden
export function heimTuer(karten, id) {
  let C = heime.get(karten);
  if (!C) heime.set(karten, C = new Map());
  if (C.has(id)) return C.get(id);
  const d = karten.out?.doors?.[id], m = karten[id], t = m?.welt?.tuer;
  let h = d ? { karte: 'out', x: d[0], y: d[1] } : t ? { karte: t.karte || 'out', x: t.at[0], y: t.at[1] } : null;
  if (!h && m?.welt) for (const [k, B] of Object.entries(karten)) { // Hotelräume ohne Außentür bleiben, wie sie waren
    const ch = k !== id && Object.keys(B.legend || {}).find(c => B.legend[c].enter === id || tuerZiel(B.legend[c].enter)?.karte === id), p = ch && pos(B, ch); // auch eine Tür mit Feldziel ('<id>:x,y') führt hinein
    if (p) { h = { karte: k, x: p[0], y: p[1] }; break; }
  }
  C.set(id, h);
  return h;
}
// karten = { out: Mission der Außenkarte, '<raum>': Mission des Innenraums } (js/quest/ibiza.js: default und INTERIORS; Zusatzkarten: js/quest/karten/index.js).
// Karten ohne Tür nach draußen (Stadt, Dach, Tunnel, Meer) hängen an keiner Kante oder nur untereinander: Dorthin führt kein Weg, nur versetze.
// Notausgänge und Privateingänge (Legende ohneWeg: true) gehen auf, sind aber für niemanden ein Weg.
// Zweite Welt (weltDef().netz = { nieDurch: [Karte …] }): Eine Karte hat dort hundert Türen. Es zählt der kürzeste Weg statt der ersten Tür (naechste), und auf ein Zielfeld,
// das selbst eine Tür mit anderem Ziel trägt (Kulissentür → Treppe ins Haus), führt die Kante nur hin. her: Ausgang, der dorthin führt, woher man kam (eine Karte für 18 Toiletten)
export function baueNetz(karten) {
  const G = {}, kanten = {}, Z = weltDef().netz, da = new Set();
  const add = (a, p, b, q, her = false) => { const key = `${a}|${p}|${b}|${q}`; if (Z && da.has(key)) return; da.add(key); (kanten[a] ||= []).push({ zu: b, x: p[0], y: p[1], zx: q[0], zy: q[1], ...(her && { her }) }); };
  const anderswohin = (karte, [x, y], von) => { const m = karten[karte], e = m.legend?.[m.layouts[0].map[y]?.[x]]?.enter; return !!Z && !!e && (tuerZiel(e)?.karte ?? (e === 'back' ? heimTuer(karten, karte)?.karte : e)) !== von; };
  for (const [id, m] of Object.entries(karten)) G[id] = gitter(m);
  for (const [id, m] of Object.entries(karten)) {
    if (id === 'out') continue;
    for (const [ch, D] of Object.entries(m.legend || {})) {
      const p = D.enter && pos(m, ch), o = tuerZiel(D.enter); // 'out:x,y' und jedes andere '<karte>:x,y'
      if (!p || D.ohneWeg) continue;
      if (D.enter === 'back' || o) {
        const d = o || heimTuer(karten, id);
        if (!d || !G[d.karte]) continue;
        const q = naheFrei(G[d.karte], d.x, d.y);
        add(id, p, d.karte, q); if (!o || !anderswohin(d.karte, q, id)) add(d.karte, q, id, p);
      } else if (karten[D.enter]) {
        const B = karten[D.enter], t = Z && tuerAnkunft(karten, id, { x: p[0], y: p[1] }, D.enter), gegen = Object.keys(B.legend || {}).find(c => B.legend[c].enter === id), q = t ? [t.x, t.y] : gegen && pos(B, gegen);
        if (q) add(id, p, D.enter, q);
        else if (Z) { const x = Object.keys(B.legend || {}).find(c => B.legend[c].enter === 'back'), r = x && pos(B, x); if (r) { add(id, p, D.enter, r); add(D.enter, r, id, p, true); } }
      }
    }
  }
  return { G, kanten, wege: new Map(), hops: new Map(), ...(Z && { nieDurch: new Set(Z.nieDurch || []) }) };
}
// Kürzester Weg über Türen (Dijkstra, Knoten = Tür samt der Karte dahinter; Strecken als Luftlinie in Feldern, alle Karten der zweiten Welt haben denselben Maßstab).
// ponytail: Luftlinie statt Wegsuche je Türpaar. Trennt ein Kanal zwei Türen, kann die weitere die nähere sein; dann hier weg() einsetzen und die Längen merken.
// A.tuer: durch diese Tür kam die Gruppe in eine Karte mit her-Ausgängen, nur dort geht es hinaus. Figuren gehen durch die Tür, die ihrem nächsten Ziel am nächsten liegt
const TUERZEIT = 30, UMWEG = 3000; // in Feldern: eine Tür mehr (auch ein Stockwerk Treppe statt des Aufzugs) lohnt sich erst ab 38 m Ersparnis; Servicegänge und Toiletten sind kein Durchgang
function naechste(N, A, B) {
  const key = `${A.karte},${A.zx},${A.zy},${A.tuer ? `${A.tuer.x},${A.tuer.y}` : ''}>${B.karte},${B.zx},${B.zy}`;
  if (N.hops.has(key)) return N.hops.get(key);
  const best = new Map(), offen = new Set(), K0 = N.kanten[A.karte] || [], her = A.tuer && K0.some(e => e.her);
  const weiter = (von, karte, x, y, d, l) => { for (const e of l) { const n = d + oct(e.x - x, e.y - y) + TUERZEIT + (N.nieDurch.has(e.zu) && e.zu !== B.karte ? UMWEG : 0); if (n < (best.get(e)?.d ?? Infinity)) { best.set(e, { d: n, von }); offen.add(e); } } };
  weiter(null, A.karte, A.zx, A.zy, 0, her ? K0.filter(e => e.zu === A.tuer.karte && e.zx === A.tuer.x && e.zy === A.tuer.y) : K0);
  let ende = null, out = null;
  while (offen.size) {
    let e = null; for (const q of offen) if (!e || best.get(q).d < best.get(e).d) e = q;
    const { d } = best.get(e); offen.delete(e);
    if (ende && d >= ende.d) break;
    if (e.zu === B.karte) { const g = d + oct(B.zx - e.zx, B.zy - e.zy); if (!ende || g < ende.d) ende = { d: g, e }; }
    weiter(e, e.zu, e.zx, e.zy, d, N.kanten[e.zu] || []);
  }
  if (ende) { out = []; for (let e = ende.e; e; e = best.get(e).von) out.unshift(e); }
  if (N.hops.size > 4000) N.hops.clear();
  N.hops.set(key, out);
  return out;
}
function hops(N, a, b) { // kürzeste Folge von Türen von Karte a nach Karte b
  if (a === b) return [];
  const key = `${a}>${b}`;
  if (N.hops.has(key)) return N.hops.get(key);
  const vor = new Map([[a, null]]), q = [a];
  let out = null;
  while (q.length && !out) {
    const m = q.shift();
    for (const e of N.kanten[m] || []) {
      if (vor.has(e.zu)) continue;
      vor.set(e.zu, { von: m, e }); q.push(e.zu);
      if (e.zu === b) { out = []; for (let c = vor.get(b); c; c = vor.get(c.von)) out.unshift(c.e); break; }
    }
  }
  N.hops.set(key, out);
  return out;
}
const dauer = (x0, y0, x1, y1) => Math.max(500, oct(x1 - x0, y1 - y0) * 1.25 / GEH * 1000);
function route(N, A, B) { // Abschnitte je Karte: [{ karte, x0, y0, x1, y1, ms }]
  const hs = A.karte !== B.karte && N.nieDurch ? naechste(N, A, B) : hops(N, A.karte, B.karte);
  if (!hs) return [];
  const legs = [];
  let c = { karte: A.karte, x: A.zx, y: A.zy };
  for (const h of hs) { legs.push({ karte: c.karte, x0: c.x, y0: c.y, x1: h.x, y1: h.y, ms: dauer(c.x, c.y, h.x, h.y) }); c = { karte: h.zu, x: h.zx, y: h.zy }; }
  legs.push({ karte: c.karte, x0: c.x, y0: c.y, x1: B.zx, y1: B.zy, ms: dauer(c.x, c.y, B.zx, B.zy) });
  return legs;
}
function weg(N, leg, budget) { // Linienzug über die Feldmitten; null = diesmal kein Rechenbudget mehr
  const key = `${leg.karte}:${leg.x0},${leg.y0}>${leg.x1},${leg.y1}`;
  let w = N.wege.get(key);
  if (w) return w;
  if (budget && budget.n-- <= 0) return null;
  const G = N.G[leg.karte], p = G && findPath(G.w, G.h, G.feld, leg.x0, leg.y0, leg.x1, leg.y1, 0);
  const pts = [[leg.x0 + 0.5, leg.y0 + 0.5], ...(p?.length ? p : [{ x: leg.x1, y: leg.y1 }]).map(q => [q.x + 0.5, q.y + 0.5])], cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  if (N.wege.size > 800) N.wege.clear();
  N.wege.set(key, w = { pts, cum, len: cum[cum.length - 1] || 1 });
  return w;
}
function aufWeg(w, k) { // Punkt bei Anteil k des Wegs → [x, y, dx]
  const s = k * w.len;
  let j = 1;
  while (j < w.cum.length - 1 && w.cum[j] < s) j++;
  const p = w.pts[j - 1], q = w.pts[j], f = (s - w.cum[j - 1]) / ((w.cum[j] - w.cum[j - 1]) || 1);
  return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, q[0] - p[0], q[1] - p[1]];
}

// Weg der Gruppe über Karten und Türen: [{ karte, x0, y0, x1, y1 }], leer = kein Weg. wegVon: der Linienzug dazu, aufWeg: Punkt darauf (Anteil 0..1)
export const reiseweg = (W, a, b) => { const f = q => { const z = naheFrei(W.N.G[q.karte], q.x, q.y, 9); return { karte: q.karte, zx: z[0], zy: z[1], tuer: q.tuer || null }; }; return W.N.G[a.karte] && W.N.G[b.karte] ? route(W.N, f(a), f(b)) : []; };
export const wegVon = (W, leg) => weg(W.N, leg, null);
export { aufWeg };

// ---------- Aufbau: aus den Paketdaten werden Figuren mit festem Tagesplan und festen Plätzen ----------
const GILT = new WeakMap(); // im selben Augenblick wird dieselbe Bedingung für jede Schlange und jeden Abschnitt neu gefragt: einmal rechnen reicht (Lage und Zeit wie bei fig.c)
const weltGilt = (b, L) => {
  const o = b !== null && typeof b === 'object', m = o && GILT.get(b); if (m && m.L === L && m.ms === L.ms && m.sig === L.sig) return m.r;
  let r; try { r = gilt(b, { l: L }); } catch { r = false; } if (o) GILT.set(b, { L, ms: L.ms, sig: L.sig, r }); return r;
};
// In der Stadt ist '_' Fahrbahn: Dort steht keiner herum und verkauft, solange der Ort Gehweg oder Platz hat. Im Hotel bleibt jede Stelle, wo sie war.
const fahrbahn = (karte, G) => (karte === 'stadt' ? (x, y) => G.rows[y]?.[x] === '_' : null);
function punktIn(G, rect, seed, salz, ok = G.frei, meide = null) { // fester Punkt im Ort (für „steht herum“, „schwimmt“); meide(x, y): solche Felder nur, wenn der Ort keine anderen hat
  const [x0, y0, x1, y1] = rect, gut = meide ? (x, y) => ok(x, y) && !meide(x, y) : ok;
  for (let i = 0; i < 16; i++) { const x = Math.floor(x0 + rnd(seed, salz, i * 2) * (x1 - x0 + 1)), y = Math.floor(y0 + rnd(seed, salz, i * 2 + 1) * (y1 - y0 + 1)); if (gut(x, y)) return [x, y]; }
  // >>> ibiza:gaeste  Warum: In Orten mit wenig begehbarer Fläche (Salinen: 190 von 3.000 Feldern) treffen die 16 Würfe oft nichts, und um die
  // Mitte herum ist auch nichts frei: Die Figur stand dann im Wasser. Darum vor der Notlösung alle begehbaren Felder des Orts ansehen.
  if (ok === G.frei) { const alle = [], rest = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (ok(x, y)) (gut(x, y) ? alle : rest).push([x, y]); const l = alle.length ? alle : rest; if (l.length) return l[Math.floor(rnd(seed, salz, 32) * l.length)]; }
  // <<<
  return ok === G.frei ? naheFrei(G, (x0 + x1) / 2, (y0 + y1) / 2, 12) : null;
}
// Stelle aus Paketdaten → { karte, x, y } (genau) | null. { ort, platz, i, was } = Stelle i dieser Art am Ort (ohne platz: Mitte des Orts) ·
// { at: [x, y], karte } = Feld (seine Mitte)
export function stelleVon(p, ORTE, N = netze.get(ORTE)) {
  if (!p) return null;
  if (p.at) return { karte: p.karte || ORTE[p.ort]?.map || 'out', x: p.at[0] + 0.5, y: p.at[1] + 0.5 };
  const O = ORTE[p.ort];
  if (!O) return null;
  const sp = p.platz ? stellen(p.ort, p.platz, p.was)[p.i ?? 0] : null;
  if (sp || p.platz) return sp ? { karte: O.map, x: sp[0], y: sp[1], ...(p.platz === 'bildschirm' && schirmAn(sp)) } : null;
  const m = { karte: O.map, x: Math.floor((O.rect[0] + O.rect[2]) / 2) + 0.5, y: Math.floor((O.rect[1] + O.rect[3]) / 2) + 0.5 }, G = N?.G[O.map], t = G && !G.frei(m.x, m.y) && stellen(p.ort, 'treff')[0];
  // Die Mitte liegt auf festem Grund, und ringsum ist nichts begehbar (ein Dach, so weit die Suche von versetze reicht): dann der Treffpunkt des Orts, wenn er einen hat
  if (t) { const f = naheFrei(G, m.x, m.y, 8); if (!G.frei(f[0], f[1])) return { karte: O.map, x: t[0], y: t[1] }; }
  return m;
}
// Ein Bildschirm hängt an der Wand: mass = seine Größe in Feldern, vor = das Bodenfeld, von dem aus man ihn sieht (orte.gen.js [x, y, was, b, h, vx, vy])
export const schirmAn = sp => (sp[3] ? { mass: [sp[3], sp[4]], vor: [sp[5], sp[6]] } : null);
// Planeinträge einer Figur mit aufgelösten Runden und Begleitungen: [{ …Eintrag, von, bis (Minuten), ei, ti }]
// dreh: Die Kollegen einer Gruppe mit verteilt: true beginnen ihre Runde an verschiedenen Stationen (sonst stehen fünf Kellner auf einem Fleck)
function roh(def, tiefe = 0, dreh = 0) {
  const zeiten = [...new Set(def.tag.map(e => minuten(e.von)))].sort((a, b) => a - b), out = [];
  def.tag.forEach((e, ei) => {
    const v0 = minuten(e.von), bis = zeiten.find(z => z > v0) ?? ENDE, A = e.mit && tiefe < 3 && REG.figuren.has(e.mit) ? mitNacht(mitUhr(REG.figuren.get(e.mit))) : null;
    if (A) { // mit: sie tut in dieser Zeit, was die andere Figur tut, und bleibt neben ihr (gleicher Weg, Nachbarplatz)
      const plan = roh(A, tiefe + 1), t0 = Math.max(-1, ...plan.filter(a => a.von <= v0).map(a => a.von));
      plan.filter(a => a.von === t0 || (a.von > v0 && a.von < bis)).forEach((a, k) => out.push({ ...a, von: Math.max(a.von, v0), bis: Math.min(a.bis, bis), wenn: e.wenn && a.wenn ? { alle: [e.wenn, a.wenn] } : e.wenn || a.wenn,
        als: e.als ?? a.als, tut: e.tut ?? a.tut, tags: e.tags, legt: e.legt, neben: a.neben || (A.n > 1 ? `${A.id}#0` : A.id), ei, ti: k }));
    } else if (e.runde?.length) for (let k = 0, t = e.takt || 20; v0 + k * t < bis; k++) out.push({ ...e, ort: e.runde[(k + dreh) % e.runde.length], von: v0 + k * t, bis: Math.min(bis, v0 + (k + 1) * t), ei, ti: k });
    else out.push({ ...e, ...(e.kreis && dreh && { ort: e.kreis[(e.nr + dreh) % e.kreis.length] }), von: v0, bis, ei, ti: 0 }); // kreis, nr: schon aufgelöste Runde (gaeste/bau.js)
  });
  return out;
}
// Schlange: Stellplätze vom Kopf weg, in der genannten Richtung (ohne: dorthin, wo am meisten Platz ist); an Hindernissen biegt sie ab
function baueSchlange(N, ORTE, def) {
  const k = stelleVon(def.kopf || def, ORTE), G = k && N.G[k.karte];
  if (!G) return null;
  const s0 = naheFrei(G, k.x, k.y), lauf = (d, n = 30) => { let i = 0; while (i < n && G.frei(s0[0] + d[0] * (i + 1), s0[1] + d[1] * (i + 1))) i++; return i; };
  let d = def.richtung || [[0, 1], [1, 0], [-1, 0], [0, -1]].sort((a, b) => lauf(b) - lauf(a))[0], x = s0[0] + 0.5, y = s0[1] + 0.5;
  const slots = [[x, y]], ab = def.abstand || 0.9;
  for (let i = 1; i < (def.laenge || 14); i++) {
    const dir = [d, [-d[1], d[0]], [d[1], -d[0]]].find(q => G.frei(x + q[0] * ab, y + q[1] * ab));
    if (!dir) break;
    d = dir; x += d[0] * ab; y += d[1] * ab; slots.push([x, y]);
  }
  const O = ORTE[def.ort] || Object.entries(ORTE).filter(([, o]) => o.map === k.karte && s0[0] >= o.rect[0] && s0[0] <= o.rect[2] && s0[1] >= o.rect[1] && s0[1] <= o.rect[3]).sort((a, b) => (a[1].rect[2] - a[1].rect[0]) * (a[1].rect[3] - a[1].rect[1]) - (b[1].rect[2] - b[1].rect[0]) * (b[1].rect[3] - b[1].rect[1]))[0]?.[1];
  return { id: def.id, def, karte: k.karte, slots, ort: ORTE[def.ort] ? def.ort : Object.keys(ORTE).find(id => ORTE[id] === O) || null, glieder: [], sig: null, d: null, pos: null };
}
// So nah dürfen besetzte Plätze einer Art beieinanderliegen (Felder); enger nur, wenn sonst nichts frei ist
export const ENGE = { sitz: 0.48, theke: 0.48, liege: 0.39, handtuch: 0.48, bank: 0.48 };
// Wann kann ein Planeintrag gelten? Je Eintrag Abschnitte { m, bis }: m = Bits über 7 Wochentage × 4 Wetter, bis = dann ruft der nächste Eintrag,
// der sicher gilt. Ereignisse „können“ an den Tagen gelten, an denen sie stattfinden dürfen.
const WX = ['schoen', 'regen', 'flut', 'nachflut'].map(w => ({ [w]: true, klar: w === 'schoen' || w === 'nachflut', nass: w !== 'schoen', regen: w === 'regen' || w === 'flut' }));
let maske = { stand: -1, map: new Map(), tage: [] };
function masken(wenn) {
  if (maske.stand !== REG.stand) maske = { stand: REG.stand, map: new Map(), tage: WT.map(wt => ({ thema: REG.themen[wt]?.id || null, ereignisse: [...REG.ereignisse.values()].filter(E => { const P = E.in ? REG.ereignisse.get(E.in) : E; return !P?.tage || P.tage.includes(wt); }).map(E => E.id) })) };
  if (!wenn) return { kann: 0xFFFFFFF, sicher: 0xFFFFFFF };
  let q = maske.map.get(wenn);
  if (q) return q;
  let kann = 0, sicher = 0;
  for (let wt = 0; wt < 7; wt++) for (let w = 0; w < 4; w++) {
    const T = maske.tage[wt], L = { tag: 0, wt, min: 720, zeit: '12:00', phase: 'pool', wetter: WX[w], thema: null, ereignisse: [], gestern: [] }, a = weltGilt(wenn, L), b = weltGilt(wenn, { ...L, thema: T.thema, ereignisse: T.ereignisse, gestern: T.ereignisse }), bit = 1 << (wt * 4 + w);
    if (a || b) kann |= bit;
    if (a && b) sicher |= bit;
  }
  maske.map.set(wenn, q = { kann, sicher });
  return q;
}
function wann(def) {
  const E = def.tag.map((e, i) => ({ i, von: minuten(e.von), ...masken(e.wenn), ...(e.teil != null && { sicher: 0 }) })).sort((a, b) => a.von - b.von || a.i - b.i), out = [];
  E.forEach((e, k) => {
    let m = e.kann;
    for (let j = k - 1; j >= 0 && E[j].von === e.von; j--) m &= ~E[j].sicher; // bei gleicher Zeit gilt der zuerst genannte
    const teile = [];
    for (let j = k + 1; j < E.length && m; j++) if (E[j].von > e.von && m & E[j].sicher) { teile.push({ m: m & E[j].sicher, bis: E[j].von }); m &= ~E[j].sicher; }
    if (m) teile.push({ m, bis: ENDE });
    out[e.i] = teile;
  });
  return out;
}
// W = { N: Türnetz, figs: […], ORTE, stand, schlangen, ablagen, gast }. ORTE = js/ibiza/orte.gen.js
export function baue(karten, ORTE, N = baueNetz(karten)) {
  const W = { N, ORTE, figs: [], stand: REG.stand, schlangen: new Map(), ablagen: [], gast: null, sitze: null }, anspruch = [], reihe = new Map();
  netze.set(ORTE, N);
  for (const def of REG.schlangen.values()) { const Q = baueSchlange(N, ORTE, mitUhr(def)); if (Q) W.schlangen.set(def.id, Q); }
  for (const roheDef of REG.figuren.values()) {
    // >>> ibiza:liegen  Warum: Was ein Paket an alle Figuren mit einem Merkmal hängt (kern.js mitAnhang), gilt überall, wo die Figur redet oder reagiert
    const def = mitNacht(mitUhr(mitAnhang(roheDef)));
    // <<<
    const n = Math.max(1, def.n | 0);
    for (let i = 0; i < n; i++) {
      const plan = roh(def, 0, def.verteilt ? i : 0);
      const fig = { id: n > 1 ? `${def.id}#${i}` : def.id, def, i, nr: W.figs.length, seed: (hashStr(def.id) + i * 7919) | 0, plan: [], c: null, look: null, stamm: new Map(), hatSchlange: false, lokal: null, q: null, spur: 0,
        bummelt: !!def.tags?.includes('gast') && !def.tags.includes('englaender') && !def.zeigName && !def.gesicht };
      fig.spur = (rnd(fig.seed, 9) - 0.5) * 0.56; // jede Figur hat ihre Spur: Entgegenkommende laufen aneinander vorbei
      const schub = n > 1 && !def.zusammen ? Math.floor(rnd(fig.seed, 3) * (def.versatz ?? 10)) : 0, ab = v => (v > TAG0 ? v + schub : v);
      // >>> ibiza:gaeste  Warum: Bei Regen soll nicht die ganze Gruppe dasselbe tun. teil: 0.4 am Planeintrag = gilt nur für diesen Anteil der Gruppe
      // (zusammen: die ganze Gruppe oder keiner); für die übrigen ist der Eintrag nicht da
      const los = def.zusammen || n === 1 ? rnd(hashStr(def.id) | 0, 77) : (i + 0.5) / n;
      // <<<
      for (const t of plan) {
        if (t.teil != null && los >= t.teil) continue;
        // >>> ibiza:chaos  Warum: Die Schlange an der Poolbar soll wachsen, Mann für Mann. at: [[x, y, wenn?], …] an einem Eintrag mit vorrang = feste Felder, jede
        // Figur nimmt das nächste freie (wenn: gilt erst dann, etwa ab dem zweiten Schwung); sind alle vergeben, betrifft es die übrigen nicht.
        // Ohne vorrang ebenso, reihum je Eintrag (auch runde und mit: So stehen zwei nebeneinander); sind alle vergeben, steht die Figur irgendwo im Ort. at: [x, y] = genau dieses Feld
        const liste = Array.isArray(t.at?.[0]), st = (liste ? t.at[reihe.get(t.at) || 0] : t.at) || null;
        if (st && liste) reihe.set(t.at, (reihe.get(t.at) || 0) + 1); else if (!st && t.vorrang && t.at) continue;
        // <<<
        const Q = t.schlange ? W.schlangen.get(t.schlange) : null, ort = Q ? Q.ort : t.ort, O = ORTE[ort], G = O ? N.G[O.map] : Q ? N.G[Q.karte] : null, von = ab(t.von);
        if (t.weg || !G) { fig.plan.push({ von, weg: true, wenn: t.wenn, ei: t.ei, vorrang: !!t.vorrang }); continue; }
        const E = { von, bis: Math.min(ENDE, ab(t.bis)), ort, raum: O?.teil || null, karte: Q ? Q.karte : O.map, x: 0, y: 0, zx: 0, zy: 0, platz: null, pi: -1, haltung: 'steht', als: t.als, tut: t.tut, tags: t.tags, wenn: st?.[2] || t.wenn, ei: t.ei, ti: t.ti, heim: !!t.heim, vorrang: !!t.vorrang, fest: st, eigen: !!st && liste, sofort: !!t.sofort,
          schlange: Q ? Q.id : null, legt: t.legt || null, neben: t.neben || (def.zusammen && i > 0 ? `${def.id}#0` : null), im: t.im || null, will: t };
        E.e = E; fig.plan.push(E); // e = der Planeintrag selbst (Aussehen, Tätigkeit), auch unterwegs
        if (Q) { fig.hatSchlange = true; Q.glieder.push({ fig, E }); } else if (t.platz) anspruch.push({ fig, E, t });
      }
      fig.plan.sort((a, b) => !!a.vorrang - !!b.vorrang || a.von - b.von);
      W.figs.push(fig);
    }
  }
  // Plätze: Wer zuerst kommt, hat ihn, solange er bleibt (oder sein Handtuch dort liegt). Gemalte Gäste (belegt) sitzen schon. Wer an einen
  // Ort zurückkehrt, nimmt seinen Platz von vorhin, wenn er noch frei ist; wer jemanden begleitet, den nächsten daneben.
  // Zwei Einträge stören sich nur, wenn sie an einem Tag bei einem Wetter zusammentreffen können (wann): Wer nur bei Regen oder nur freitags
  // kommt, nimmt den anderen Tagen keinen Stuhl weg. Wo Stühle und Liegen enger stehen, als eine Figur breit ist, bleibt der Nachbarplatz frei.
  const besetztBis = new Map(), letzter = new Map(), felder = new Map(), wannVon = new Map(), pk = (karte, p) => `${karte}:${p[0]},${p[1]}`, fk = (karte, x, y) => `${karte}:${Math.floor(x)},${Math.floor(y)}`;
  const stoert = (z, fig, W0) => { for (const b of z) if (b.fig !== fig) for (const w of W0) if (b.m & w.m && b.von < w.bis && w.von < b.bis) return true; return false; };
  const nimm = (fig, E, t) => {
    const list = stellen(t.ort, t.platz, t.was), key = `${t.ort}|${t.platz}|${t.was ?? ''}`, karte = ORTE[t.ort].map, eng = ENGE[t.platz] || 0;
    if (!wannVon.has(fig.def)) wannVon.set(fig.def, wann(fig.def));
    const schub = E.von - minuten(fig.def.tag[E.ei].von), bisL = E.legt ? (E.legt.bis ? minuten(E.legt.bis) : ENDE) : 0; // Runden und Begleitungen: ihr Abschnitt, sonst so lange, wie der Plan sie dort lässt
    const roh1 = t.neben || E.ti || fig.def.tag[E.ei].runde || fig.def.tag[E.ei].mit, W0 = (wannVon.get(fig.def)[E.ei] || []).map(w => ({ m: w.m, von: E.von, bis: Math.max(bisL, roh1 ? E.bis : Math.min(ENDE, w.bis + (w.bis < ENDE ? schub : 0))) }));
    const nah = p => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of felder.get(fk(karte, p[0] + a, p[1] + b)) || []) if (q.p !== p && Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < eng && stoert(q.z, fig, W0)) return true; return false; };
    let luft = eng > 0;
    const ok = i => { const b = besetztBis.get(pk(karte, list[i])); return !istGemalt(t.ort, list[i]) && (!b || !stoert(b.z, fig, W0)) && !(luft && nah(list[i])); };
    let pi = -1;
    for (let runde = 0; runde < 2 && pi < 0; runde++, luft = false) { // erst mit Abstand; ist alles voll, rückt man zusammen
    const stamm = fig.stamm.get(key), anker = E.neben && letzter.get(`${E.neben}|${t.ort}|${t.platz}`);
    if (t.nr != null && ok(t.nr)) pi = t.nr; // nr: genau dieser Platz der Liste, wenn er frei ist (vorn in der Schlange, der eigene Stuhl)
    else if (stamm != null && ok(stamm)) pi = stamm;
    else if (anker) { let bd = 1e9; list.forEach((p, i) => { const d = Math.hypot(p[0] - anker[0], p[1] - anker[1]); if (d < bd && ok(i)) { bd = d; pi = i; } }); }
    else if (list.length) {
      const start = Math.floor(rnd(fig.seed, hashStr(key)) * list.length);
      if (t.reihe != null) for (let k = 0; k < list.length && pi < 0; k++) { const i = (start + k) % list.length; if (list[i][2] === t.reihe && ok(i)) pi = i; }
      for (let k = 0; k < list.length && pi < 0; k++) { const i = (start + k) % list.length; if (ok(i)) pi = i; }
    }
      if (!eng) break;
    }
    if (pi < 0) return false;
    const p = list[pi], bis = E.legt ? Math.max(E.bis, bisL) : E.bis, pkey = pk(karte, p);
    let b = besetztBis.get(pkey);
    if (!b) { besetztBis.set(pkey, b = { p, z: [] }); const f = fk(karte, p[0], p[1]); (felder.get(f) || felder.set(f, []).get(f)).push(b); }
    for (const w of W0) b.z.push({ ...w, fig });
    fig.stamm.set(key, pi); letzter.set(`${fig.id}|${t.ort}|${t.platz}`, p);
    Object.assign(E, { ort: t.ort, raum: ORTE[t.ort].teil || null, karte, x: p[0], y: p[1], platz: t.platz, pi, haltung: t.haltung || HALTUNG[t.platz] || 'steht' });
    if (E.legt) W.ablagen.push({ ...E.legt, id: `${fig.id}:${E.ei}:${E.ti}`, fig, E, karte, x: p[0], y: p[1], von: E.von, bis });
    return true;
  };
  anspruch.sort((a, b) => a.E.von - b.E.von || (a.E.neben ? 1 : 0) - (b.E.neben ? 1 : 0) || a.fig.nr - b.fig.nr);
  for (const { fig, E, t } of anspruch) if (!nimm(fig, E, t) && t.voll && ORTE[t.voll.ort]) { E.voll = true; if (!t.voll.platz || !nimm(fig, E, { ...t, ...t.voll })) Object.assign(E, { ort: t.voll.ort, raum: ORTE[t.voll.ort].teil || null, karte: ORTE[t.voll.ort].map }); }
  // Lage jedes Eintrags: Platz, Wasser, Schlange oder ein fester Punkt im Ort; dazu das begehbare Feld, zu dem die Figur läuft
  for (const fig of W.figs) for (const E of fig.plan) {
    if (E.weg) continue;
    const G = N.G[E.karte], Q = E.schlange && W.schlangen.get(E.schlange), O = ORTE[E.ort];
    if (Q) { const s = Q.slots[Math.min(Q.slots.length - 1, Q.glieder.findIndex(g => g.E === E))] || Q.slots[0]; E.x = s[0]; E.y = s[1]; }
    else if (E.fest) { E.x = E.fest[0] + 0.5 + (E.neben && !E.eigen ? 0.9 : 0) /* aus der Liste hat jeder sein Feld schon */; E.y = E.fest[1] + 0.5; }
    else if (E.pi < 0) {
      const nass = E.im === 'wasser' ? punktIn(G, O.rect, fig.seed, E.ei * 31 + E.ti, G.wasser) : null, b = E.im === 'wasser' && !nass ? stellen(E.ort, 'becken')[0] : null;
      const xy = nass || (b ? [b[0] - 0.5 + (rnd(fig.seed, E.ei, 5) - 0.5) * 2.4, b[1] - 0.5 + (rnd(fig.seed, E.ei, 6) - 0.5) * 1.6] : punktIn(G, O.rect, fig.seed, E.ei * 31 + E.ti, G.frei, fahrbahn(E.karte, G)));
      E.x = xy[0] + 0.5; E.y = xy[1] + 0.5;
      if (nass || b) E.haltung = 'schwimmt';
      else if (E.neben) { E.x += 0.35; E.y += 0.2; } // zu zweit: nicht auf demselben Fleck
    }
    if (E.will?.haltung) E.haltung = E.will.haltung;
    const z = naheFrei(G, E.x, E.y);
    E.zx = z[0]; E.zy = z[1];
    E.will = null; // nicht löschen: delete macht aus dem Eintrag ein langsames Objekt, und planIndex liest ihn in jedem Bild
  }
  const ziele = BUMMEL_ZIELE.filter(id => ORTE[id]?.map === 'out' && N.G.out).map(id => { const R = ORTE[id].rect; return naheFrei(N.G.out, (R[0] + R[2]) / 2, (R[1] + R[3]) / 2, 9); });
  for (const fig of W.figs) if (fig.bummelt) for (const E of fig.plan) { // wohin man von hier aus bummelt; wer bei einem Ereignis mitmacht, bleibt dabei
    if (E.weg || E.karte !== 'out' || E.schlange || E.haltung === 'schwimmt' || E.ti || E.bis - E.von < 40 || /wartet/.test(E.tut || '') || /ereignis/.test(JSON.stringify(E.wenn || ''))) continue;
    const nah = ziele.map(z => ({ z, d: Math.hypot(z[0] - E.zx, z[1] - E.zy) })).filter(q => q.d > 11 && q.d < 48).sort((a, b) => a.d - b.d).slice(0, 5).map(q => q.z);
    if (nah.length) E.ziele = nah;
  }
  for (const Q of W.schlangen.values()) Q.glieder.sort((a, b) => a.E.von - b.E.von || a.fig.nr - b.fig.nr);
  return W;
}

// ---------- Wo ist die Figur jetzt? ----------
// >>> ibiza:chaos  Warum: Ein Ereignis geht dem eigenen Tagesablauf vor (kern.js mitVorrang), aber nur bei denen, die gerade in der Welt sind. eigener: nur der eigene Plan (Handtücher bleiben liegen).
// Danach gehen sie von da zurück, wo sie standen (abschnitt: e.vorrang)
function planIndex(fig, L, min, eigener = false) { // letzter Eintrag, dessen Zeit erreicht ist und dessen Bedingung gilt; bei gleicher Zeit der zuerst genannte
  let best = -1, vor = -1;
  for (let i = 0; i < fig.plan.length; i++) {
    const e = fig.plan[i];
    if (e.vorrang) { if (vor < 0 && !eigener && weltGilt(e.wenn, L)) vor = i; continue; } // stehen hinten
    if (e.von > min) continue;
    if ((best < 0 || e.von > fig.plan[best].von) && (!e.wenn || weltGilt(e.wenn, L)) && !(e.legt && fig.def.bleibt?.(fig, L))) best = i; // bleibt: Wer verschläft, legt auch nichts hin
  }
  return vor >= 0 && best >= 0 && !fig.plan[best].weg && !fig.plan[best].heim ? vor : best;
}
// <<<
const msVon = (L, min) => tagBeginn(L.tag) + (min - TAG0) * MIN_MS;
// Schlange bedienen: Ab „ab“ ist alle „takt“ Urlaubsminuten der Nächste dran, in der Reihenfolge der Ankunft. Je Lage einmal gerechnet.
// → Map Eintrag → { a (Ankunft), x (geht aus der Schlange: bedient, oder der Plan ruft) } in Welt-ms
function dienst(W, Q, L) {
  if (Q.sig === L.sig) return Q.d;
  const d = new Map(), fenster = Q.def.ab == null ? [[TAG0, ENDE]] : Array.isArray(Q.def.ab) ? (Array.isArray(Q.def.ab[0]) ? Q.def.ab : [Q.def.ab]).map(z => [minuten(z[0]), minuten(z[1])]) : [[minuten(Q.def.ab), ENDE]];
  const offenAb = min => { for (const [a, b] of fenster) if (min < b) return Math.max(min, a); return Infinity; };
  let frei = TAG0;
  for (const g of Q.glieder) {
    if (g.fig.plan[planIndex(g.fig, L, g.E.von)] !== g.E) continue; // heute nicht (Wetter, Ereignis)
    const nach = g.fig.plan.find(e => e.von > g.E.von)?.von ?? ENDE, nach2 = g.fig.plan.find(e => e.von > nach)?.von ?? ENDE;
    const s = offenAb(Math.max(g.E.von, frei)) + Q.def.takt;
    if (s < Infinity) frei = s;
    d.set(g.E, { fig: g.fig, a: msVon(L, g.E.von), x: msVon(L, Math.min(s, nach2)), dran: s <= nach2 });
  }
  Q.sig = L.sig; Q.pos = null;
  return (Q.d = d);
}
export const schlangeOffen = (Q, L) => (Q.def.ab == null ? true : gilt({ zeit: Array.isArray(Q.def.ab) ? Q.def.ab : [Q.def.ab, '05:00'] }, { l: L }));
// Welcher Planeintrag gilt jetzt? Wer in einer Schlange steht, bleibt, bis er dran war (auch über die Zeit des nächsten Eintrags hinaus),
// und geht danach gleich weiter zum nächsten. → { i, ab (ms: seit wann, wenn es an der Schlange hing), bis (ms: bis wann höchstens), aus (Eintrag der Schlange) }
function planJetzt(W, fig, L) {
  const i = planIndex(fig, L, L.min);
  if (!fig.hatSchlange || i < 0) return { i };
  const e = fig.plan[i], j = planIndex(fig, L, e.von - 0.01), q = j >= 0 ? fig.plan[j] : null;
  if (q?.schlange) { const x = dienst(W, W.schlangen.get(q.schlange), L).get(q)?.x ?? 0; return L.ms < x ? { i: j, bis: x } : { i, ab: x, aus: q }; }
  if (e.schlange) { const x = dienst(W, W.schlangen.get(e.schlange), L).get(e)?.x ?? Infinity; return L.ms < x ? { i, bis: x } : { i: planIndex(fig, L, e.bis), ab: x, aus: e }; }
  return { i };
}
const legBei = (c, ms) => { let t = c.start; for (const leg of c.legs) { if (ms < t + leg.ms) return { leg, k: (ms - t) / leg.ms }; t += leg.ms; } return null; };
function grob(N, c, ms) { // Lage ohne Wegsuche (für den Start eines neuen Abschnitts)
  if (c.weg) return null;
  if (ms >= c.ende || !c.von) return c.ziel;
  if (ms < c.start) return c.von;
  const b = legBei(c, ms);
  if (!b) return c.ziel;
  // Die Luftlinie des Abschnitts führt durch Häuser und Wasser. Von einem gesperrten Feld aus findet die Wegsuche nichts, und die Figur ginge in
  // gerader Linie durch die Wand: also das nächste freie Feld, und liegt keins in der Nähe (Hafenbecken), der Anfang des Abschnitts.
  const l = b.leg, G = N.G[l.karte], f = naheFrei(G, Math.round(l.x0 + (l.x1 - l.x0) * b.k), Math.round(l.y0 + (l.y1 - l.y0) * b.k), 12), z = G.frei(f[0], f[1]) ? f : [l.x0, l.y0];
  return { karte: l.karte, zx: z[0], zy: z[1] };
}
const kopfVon = (W, e) => { const s = W.schlangen.get(e.schlange).slots[0]; return { karte: e.karte, zx: Math.floor(s[0]), zy: Math.floor(s[1]) }; };
// Abschnitt = was für diese Figur gilt, bis sich ihr Plan oder die Lage ändert
function abschnitt(W, fig, L, alt) {
  const pj = planJetzt(W, fig, L), i = pj.i, e = i >= 0 ? fig.plan[i] : null, t0 = tagBeginn(L.tag), nach = fig.plan.find(x => x.von > L.min);
  const c = { sig: L.sig, tag: L.tag, ab: L.ms, bis: Math.min(nach ? t0 + (nach.von - TAG0) * MIN_MS : t0 + TAG_MS, pj.bis ?? Infinity), weg: !e || !!e.weg, e, ziel: e && !e.weg ? e : null, von: null, start: 0, ende: 0, legs: [] };
  if (c.weg) return c;
  let start = pj.ab ?? t0 + (e.von - TAG0) * MIN_MS;
  const lageNeu = alt && !alt.weg && alt.tag === L.tag && alt.sig !== L.sig;
  if (alt?.e === e && !alt.weg && alt.tag === L.tag && (lageNeu || e.vorrang)) return { ...alt, sig: L.sig, ab: L.ms, bis: c.bis }; // die Lage hat sich geändert, ihr Plan nicht
  // Der Eintrag war schon fällig, als der alte Abschnitt begann: Dann hat die Lage sie umgeworfen (Regen!), sie geht von da los, wo sie gerade ist
  if (lageNeu && (start <= alt.ab || alt.e?.vorrang)) { c.von = grob(W.N, alt, L.ms); start = L.ms; }
  else if (pj.aus) c.von = kopfVon(W, pj.aus); // sie war dran: vom Kopf der Schlange aus weiter
  else { const j = planIndex(fig, L, e.von - 0.01), v = j >= 0 ? fig.plan[j] : null; c.von = v && !v.weg ? (v.schlange ? kopfVon(W, v) : v) : null; if (e.heim && !c.von) return { ...c, weg: true, ziel: null }; }
  if (!c.von || (c.von.karte === e.karte && c.von.zx === e.zx && c.von.zy === e.zy)) { c.von = null; return c; }
  c.legs = route(W.N, c.von, e);
  // nicht alle im Gleichschritt: Gäste brechen über eine halbe Urlaubsstunde verteilt auf, zu einem Programmpunkt zügig. Eine Gruppe (zusammen) geht
  // gemeinsam los, wer jemanden begleitet (mit), bleibt dran
  // Es fängt an zu regnen: Wer draußen ist, rennt los, fast alle gleichzeitig. Danach kommen sie über zwei Minuten verteilt zurück
  const nass = s => /[rf]/.test(s.split('|')[1]), schauer = lageNeu && nass(L.sig) !== nass(alt.sig), eilt = schauer && nass(L.sig) && aussen(c.von.karte);
  if (eilt) { c.eilt = true; for (const l of c.legs) l.ms *= 0.5; }
  const spanne = eilt ? 14_000 : schauer ? 120_000 : e.ziele && !lageNeu ? 150_000 : /wartet/.test(e.tut || '') ? 20_000 : 60_000;
  if (pj.aus) c.start = start;
  else if (fig.def.zusammen) c.start = start + rnd(hashStr(fig.def.id), i) * spanne + fig.i * 500;
  else if (e.sofort) c.start = start; // geht auf die Minute los: Daran hängt etwas im Bild (Ole zündet die Feuer an, js/park/polar)
  else c.start = start + rnd(fig.seed, i) * (e.neben ? 4000 : spanne) + (e.neben && !lageNeu ? 700 : 0);
  c.ende = c.start + c.legs.reduce((s, l) => s + l.ms, 0);
  return c;
}
const anfuehrer = e => hashStr(e.neben.split('#')[0]) | 0;
// Ist die Figur gerade auf einem Bummel? → { hin: Abschnitt, k: 0..1 hin, null = schaut sich um, zurueck } | null. Rechnet nur mit der Uhr (für beide Spieler gleich)
function bummel(fig, c, L) {
  const e = c.e, Z = e?.ziele;
  if (!Z || fig.lokal) return null;
  const wer = e.neben ? anfuehrer(e) : fig.seed, P = BUMMEL_MIN * MIN_MS, u = L.ms - tagBeginn(L.tag) + rnd(wer, 21) * P, slot = Math.floor(u / P), t = u - slot * P, z = Z[Math.floor(rnd(wer, slot, e.von) * Z.length)];
  const ms = dauer(e.zx, e.zy, z[0], z[1]), ab = L.ms - t;
  if (t >= 2 * ms + BUMMEL_PAUSE || ab < (c.von ? c.ende : msVon(L, e.von)) || ab + 2 * ms + BUMMEL_PAUSE > c.bis || rnd(wer, slot, 7) > 0.92) return null;
  return { leg: { karte: 'out', x0: e.zx, y0: e.zy, x1: z[0], y1: z[1] }, k: t < ms ? t / ms : t < ms + BUMMEL_PAUSE ? null : 1 - (t - ms - BUMMEL_PAUSE) / ms, zurueck: t >= ms };
}
function bummelStand(W, fig, c, b, budget) {
  const e = c.e, w = weg(W.N, b.leg, budget);
  if (!w) return null;
  const [x, y, dx0, dy0] = aufWeg(w, b.k ?? 1), r = b.zurueck ? -1 : 1, dx = dx0 * r, dy = dy0 * r, l = Math.hypot(dx, dy) || 1, spur = fig.spur + (e.neben ? 0.3 : 0), sx = x - dy / l * spur - (b.k == null ? fig.spur : 0), sy = y + dx / l * spur, ok = W.N.G.out.frei(sx, sy);
  return { karte: 'out', x: ok ? sx : x, y: ok ? sy : y, haltung: b.k == null ? 'steht' : 'geht', geht: b.k != null, dx: b.k == null ? fig.spur : dx, dy, e, bummel: true };
}
const abschnittVon = (W, fig, L) => { const c = fig.c; return c && c.sig === L.sig && L.ms < c.bis && L.ms >= c.ab ? c : (fig.c = abschnitt(W, fig, L, c)); };
// Platz in der Schlange: so viele stehen vor ihr (die früher kamen, schon da und noch nicht dran sind); alle Viertelsekunde neu gezählt
function reihe(W, Q, L) {
  if (Q.pos && Q.pos.sig === L.sig && Math.abs(L.ms - Q.pos.ms) < 250) return Q.pos;
  const D = dienst(W, Q, L), idx = new Map(), gast = W.gast?.q === Q.id ? W.gast : null;
  let n = 0, vorGast = -1;
  for (const g of Q.glieder) { // in der Reihenfolge der Ankunft
    const r = D.get(g.E);
    if (!r || L.ms >= r.x) continue;
    const c = abschnittVon(W, g.fig, L);
    if (c.e !== g.E || L.ms < c.ende) continue; // noch nicht da
    if (gast && vorGast < 0 && r.a >= gast.a) vorGast = n++; // hier steht die Gruppe
    idx.set(g.E, n++);
  }
  if (gast && vorGast < 0) vorGast = n++;
  return (Q.pos = { ms: L.ms, sig: L.sig, idx, n, gast: Math.max(0, vorGast) });
}
// schlange.platz(i, gast) → [x, y]: Solange die Gruppe ansteht (gast = ihr Platz), sagt die Schlange selbst, wo der i-te steht (viele Gemalte davor)
const platzIn = (Q, i, gast = null) => { const p = gast == null ? null : Q.def.platz?.(i, gast); if (p) return p; const s = Q.slots[Math.min(i, Q.slots.length - 1)], mehr = Math.max(0, i - Q.slots.length + 1); return [s[0] + (mehr ? ((mehr * 7) % 5 - 2) * 0.22 : 0), s[1] + (mehr ? ((mehr * 3) % 5 - 2) * 0.22 : 0)]; };
function inSchlange(W, fig, c, L) { // rückt vor, sobald vorn jemand geht (örtlich weich gezogen)
  const Q = W.schlangen.get(c.e.schlange), R = reihe(W, Q, L), i = R.idx.get(c.e) ?? 0, s = platzIn(Q, i, W.gast?.q === Q.id ? R.gast : null);
  const q = fig.q && fig.q.e === c.e ? fig.q : (fig.q = { e: c.e, x: s[0], y: s[1], ms: L.ms });
  const d = Math.hypot(s[0] - q.x, s[1] - q.y), kann = GEH * 0.6 * Math.abs(L.ms - q.ms) / 1000, f = d <= kann || d > 6 ? 1 : kann / d, dx = s[0] - q.x;
  q.x += (s[0] - q.x) * f; q.y += (s[1] - q.y) * f; q.ms = L.ms;
  return { karte: c.e.karte, x: q.x, y: q.y, haltung: f < 1 ? 'geht' : 'steht', geht: f < 1, dx: f < 1 ? dx : -1, e: c.e, platz: i };
}
// Die Gruppe in der Schlange (örtlich): einreihen, vorrücken (vor > 0: so viele Plätze nach vorn, < 0: zurück ans Ende), Stand abfragen
export function gastRein(W, L, id) { const Q = W.schlangen.get(id); if (!Q) return null; W.gast = { q: id, a: L.ms }; Q.pos = null; return gastStand(W, L); }
export function gastRaus(W) { const Q = W.gast && W.schlangen.get(W.gast.q); W.gast = null; if (Q) Q.pos = null; }
export function gastVor(W, L, n) {
  const Q = W.gast && W.schlangen.get(W.gast.q);
  if (!Q) return;
  if (n < 0) W.gast.a = L.ms;
  else { const vor = [...dienst(W, Q, L).values()].filter(r => r.a < W.gast.a && r.x > L.ms).sort((a, b) => b.a - a.a); if (vor.length) W.gast.a = vor[Math.min(n, vor.length) - 1].a - 1; }
  Q.pos = null;
}
// n hinter sich vorlassen (sind es weniger: ganz hinten)
export function gastRueck(W, L, n = 1) {
  const Q = W.gast && W.schlangen.get(W.gast.q);
  if (!Q) return;
  const D = dienst(W, Q, L), { idx, gast } = reihe(W, Q, L), g = Q.glieder.find(x => idx.get(x.E) === gast + n);
  W.gast.a = g ? D.get(g.E).a + 1 : L.ms; Q.pos = null;
}
// Wie viele stehen gerade in dieser Schlange (ohne die Gruppe)?
export function inReihe(W, L, id) { const Q = W.schlangen.get(id); return Q ? reihe(W, Q, L).idx.size : 0; }
// Wer steht direkt vor und hinter der Gruppe? → { vor, hinter } (Figuren oder null)
export function nachbarn(W, L) {
  const Q = W.gast && W.schlangen.get(W.gast.q), out = { vor: null, hinter: null };
  if (!Q) return out;
  const { idx, gast } = reihe(W, Q, L);
  for (const g of Q.glieder) { const i = idx.get(g.E); if (i === gast - 1) out.vor = g.fig; else if (i === gast + 1) out.hinter = g.fig; }
  return out;
}
export function gastStand(W, L) { // → { vorne, offen, x, y, karte } | null
  const Q = W.gast && W.schlangen.get(W.gast.q);
  if (!Q) return null;
  const vorne = reihe(W, Q, L).gast, s = platzIn(Q, vorne, vorne);
  const ab = [].concat(Q.def.ab || []).flat().filter((z, i, l) => l.length < 2 || i % 2 === 0).find(z => minuten(z) > L.min); // wann es das nächste Mal weitergeht
  return { vorne, offen: schlangeOffen(Q, L), auf: ab || null, karte: Q.karte, x: s[0], y: s[1], genau: !!Q.def.platz, n: Q.pos.n };
}
// → { karte, x, y, haltung, e (Planeintrag), geht, dx } | null (nicht in der Welt)
export function stand(W, fig, L, budget = null) {
  if (fig.lokal) return lokalStand(W, fig, L, budget);
  const c = abschnittVon(W, fig, L);
  if (c.weg) return null;
  if (L.ms >= c.ende || !c.von) { if (c.e.schlange) return inSchlange(W, fig, c, L); const b = bummel(fig, c, L); return (b && bummelStand(W, fig, c, b, budget)) || c.ziel; }
  if (L.ms < c.start) return c.von.x != null && !c.von.schlange ? c.von : { karte: c.von.karte, x: c.von.zx + 0.5, y: c.von.zy + 0.5, haltung: 'steht', e: c.e };
  const b = legBei(c, L.ms);
  if (!b) return c.ziel;
  const w = weg(W.N, b.leg, budget);
  if (!w) return { karte: b.leg.karte, x: b.leg.x0 + 0.5, y: b.leg.y0 + 0.5, haltung: 'geht', geht: true, dx: 1, e: c.e, eilt: c.eilt };
  const [x, y, dx, dy] = aufWeg(w, b.k), spur = fig.spur + (c.e.neben ? 0.3 : 0), l = Math.hypot(dx, dy) || 1;
  const sx = x - dy / l * spur, sy = y + dx / l * spur, ok = W.N.G[b.leg.karte].frei(sx, sy);
  return { karte: b.leg.karte, x: ok ? sx : x, y: ok ? sy : y, haltung: 'geht', geht: true, dx, dy, e: c.e, eilt: c.eilt };
}
// ---------- Örtlich: stehen bleiben, herkommen ----------
// halte: Die Figur bleibt, wo sie ist (Gespräch). hole: Sie geht zu (x, y) auf ihrer Karte und wartet dort. lasse: Sie geht von dort,
// wo sie steht, zurück in ihren Plan (kein Sprung).
export function halte(W, fig, L, zu = null) {
  const p = fig.lokal ? lokalStand(W, fig, L, null) : stand(W, fig, L);
  if (!p) return null;
  fig.lokal = { p: { karte: p.karte, x: p.x, y: p.y, haltung: p.geht ? 'steht' : p.haltung, e: p.e, pi: p.geht ? -1 : p.pi ?? -1, dx: zu ? zu.x - p.x : p.dx || 1, lokal: true }, leg: null, start: 0, zu: zu && { x: zu.x, y: zu.y } };
  return fig.lokal.p;
}
// Diese Figur steht jetzt hier, gleich wo ihr Plan sie hätte (nur bei diesem Spieler): So kommt jemand durch eine Tür herein (welt.js besuch)
export function setze(fig, karte, x, y, e = {}) { fig.lokal = { p: { karte, x, y, haltung: 'steht', pi: -1, dx: 1, e, lokal: true }, leg: null, start: 0, zu: null }; fig.q = fig.c = null; }
// um = wer sie ruft: Ist (x, y) verstellt, nimmt sie das freie Feld bei ihm, nicht das jenseits der Hecke
export function hole(W, fig, L, x, y, um = null) {
  const p = halte(W, fig, L), G = p && W.N.G[p.karte];
  if (!p) return null;
  const a = naheFrei(G, p.x, p.y); let b = naheFrei(G, x, y), best = 9;
  if (um && !G.frei(x, y)) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = [Math.floor(um.x) + dx, Math.floor(um.y) + dy], d = Math.hypot(q[0] + 0.5 - x, q[1] + 0.5 - y); if ((dx || dy) && d < best && G.frei(...q)) { b = q; best = d; } }
  fig.lokal.leg = { karte: p.karte, x0: a[0], y0: a[1], x1: b[0], y1: b[1], ms: dauer(a[0], a[1], b[0], b[1]) }; fig.lokal.start = L.ms;
  fig.lokal.ziel = { ...p, x: b[0] + 0.5, y: b[1] + 0.5, haltung: 'steht', pi: -1 };
  return fig.lokal;
}
function lokalStand(W, fig, L, budget) {
  const l = fig.lokal;
  if (!l.leg) return l.p;
  const k = (L.ms - l.start) / l.leg.ms, w = k < 1 ? weg(W.N, l.leg, budget) : null;
  if (k >= 1 || k < 0) return l.ziel;
  if (!w) return l.p;
  const [x, y, dx, dy] = aufWeg(w, k);
  return { karte: l.leg.karte, x, y, haltung: 'geht', geht: true, dx, dy, e: l.p.e, lokal: true };
}
export function lasse(W, fig, L) {
  const p = fig.lokal && lokalStand(W, fig, L, null);
  if (!p) return;
  fig.lokal = null; fig.q = null;
  const c = fig.c = abschnitt(W, fig, L, null);
  if (c.weg || !c.ziel) return;
  c.von = null; c.legs = []; c.start = c.ende = 0;
  if (c.e.schlange) { if (p.karte === c.e.karte) fig.q = { e: c.e, x: p.x, y: p.y, ms: L.ms }; return; } // rückt von dort wieder auf ihren Platz in der Schlange
  if (p.karte === c.ziel.karte && Math.hypot(p.x - c.ziel.x, p.y - c.ziel.y) < 0.6) return; // war schon an ihrem Platz
  const f = naheFrei(W.N.G[p.karte], p.x, p.y);
  c.von = { karte: p.karte, zx: f[0], zy: f[1] }; c.legs = route(W.N, c.von, c.ziel); c.start = L.ms; c.ende = L.ms + c.legs.reduce((s, x) => s + x.ms, 0);
}
// Karte einer Figur ohne Wegsuche (zum Aussortieren)
function karteVon(fig, c, ms) { if (fig.lokal) return fig.lokal.p.karte; if (c.weg) return null; if (ms >= c.ende || !c.von) return c.ziel.karte; if (ms < c.start) return c.von.karte; return legBei(c, ms)?.leg.karte ?? c.ziel.karte; }
// Alle Figuren, die auf dieser Karte im Ausschnitt v (Felder) sind: [{ fig, p }]. budget = { n: Wegsuchen in diesem Bild }.
// Wer steht oder geht, weicht Figuren aus, die schon dort sind, und den Stellen in meide ([{ x, y }]: die Reisegruppe).
export function sichtbar(W, L, karte, v, budget = { n: 3 }, meide = null) {
  const out = [];
  for (const fig of W.figs) {
    const c = fig.lokal ? null : abschnittVon(W, fig, L);
    if (karteVon(fig, c, L.ms) !== karte) continue;
    const steht = c && (L.ms >= c.ende || !c.von) && !c.e.schlange, b = steht ? bummel(fig, c, L) : null, z = steht && !b ? c.ziel : null;
    if (z && v && (z.x < v.x0 || z.x > v.x1 || z.y < v.y0 || z.y > v.y1)) continue;
    if (b && v && (Math.max(b.leg.x0, b.leg.x1) < v.x0 - 5 || Math.min(b.leg.x0, b.leg.x1) > v.x1 + 5 || Math.max(b.leg.y0, b.leg.y1) < v.y0 - 5 || Math.min(b.leg.y0, b.leg.y1) > v.y1 + 5)) continue; // ihr Weg führt nicht durchs Bild
    const p = z || stand(W, fig, L, budget);
    if (!p || p.karte !== karte || (v && (p.x < v.x0 || p.x > v.x1 || p.y < v.y0 || p.y > v.y1))) continue;
    out.push({ fig, p });
  }
  if (v && out.length <= 160) weicheAus(W.N.G[karte], out, meide); // ponytail: im Gedränge (mehr als 160 im Bild) spart sich das Ausweichen; Raster je Figur zwischenspeichern, falls das je stört
  return out;
}
const ENG = 0.62;
function weicheAus(G, out, meide) {
  const zellen = new Map(), key = (x, y) => (Math.floor(x) << 12) | Math.floor(y), nahe = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) for (const q of zellen.get(key(x + dx, y + dy)) || []) { const d = Math.hypot(q.x - x, q.y - y); if (d < ENG) return [q, d]; } return null; };
  const lege = q => { const k = key(q.x, q.y); (zellen.get(k) || zellen.set(k, []).get(k)).push(q); };
  for (const q of meide || []) lege(q);
  for (const o of out) if (o.p.pi >= 0 || o.p.e?.schlange || o.p.haltung === 'schwimmt') lege(o.p); // wer sitzt, liegt, ansteht oder schwimmt, bleibt
  for (const o of out) {
    const p = o.p;
    if (p.pi >= 0 || p.e?.schlange || p.haltung === 'schwimmt') continue;
    const t = nahe(p.x, p.y);
    if (t) { // zur Seite: die nächste freie Stelle rund um den, der schon da steht (erst dicht daneben, dann einen Schritt weiter)
      const [q, d] = t, a0 = d > 0.01 ? Math.atan2(p.y - q.y, p.x - q.x) : rnd(o.fig.seed, 11) * 6.283;
      aussen: for (const r of [ENG * 1.05, ENG * 2, ENG * 3]) for (let i = 0; i < 8; i++) {
        const a = a0 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.785, x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a) * r;
        if (G.frei(x, y) && !nahe(x, y)) { o.p = { ...p, x, y }; break aussen; }
      }
    }
    lege(o.p);
  }
}
const amOrt = (e, ort) => e.ort === ort || e.raum === ort;
// Wie viele Figuren sind gerade an diesem Ort angekommen (Andrang, Schlangen)? Ein Raum zählt seine Bereiche mit.
export function zaehle(W, L, ort) { let n = 0; for (const fig of W.figs) { const c = abschnittVon(W, fig, L); if (!c.weg && amOrt(c.e, ort) && (L.ms >= c.ende || !c.von)) n++; } return n; }
// Wer sitzt, liegt oder hat sein Ding liegen, je Urlaubsminute einmal eingesammelt: Map 'karte:x,y' → { fig, nurDing }
function sitze(W, L) {
  const key = `${L.sig}|${Math.floor(L.min)}`;
  if (W.sitze?.key === key) return W.sitze.map;
  const map = new Map();
  for (const a of W.ablagen) if (L.min >= a.von && L.min < a.bis && a.fig.plan[planIndex(a.fig, L, a.E.von, true)] === a.E) map.set(`${a.karte}:${a.x},${a.y}`, { fig: a.fig, nurDing: true, ablage: a });
  for (const fig of W.figs) { const c = abschnittVon(W, fig, L); if (!c.weg && c.e.pi >= 0) map.set(`${c.e.karte}:${c.e.x},${c.e.y}`, { fig, nurDing: false }); }
  W.sitze = { key, map };
  return map;
}
// Sitzt, liegt oder reserviert eine Figur diese Stelle? → { fig, nurDing (nur ihr Handtuch liegt da), ablage } | null
export const besetztBei = (W, L, karte, p) => sitze(W, L).get(`${karte}:${p[0]},${p[1]}`) || null;
export function besetzt(W, L, ort, platz, i) { const p = stellen(ort, platz)[i]; return p ? besetztBei(W, L, W.ORTE[ort].map, p)?.fig || null : null; }
// Was Figuren hingelegt haben und gerade daliegt (Handtuch auf der Liege, Koffer): [{ id, fig, karte, x, y, form, farbe, … }]
export const ablagen = (W, L, karte) => W.ablagen.filter(a => a.karte === karte && L.min >= a.von && L.min < a.bis && a.fig.plan[planIndex(a.fig, L, a.E.von, true)] === a.E);
// Figur mit einem der tags (an der Figur oder am Planeintrag) näher als r Felder an (x, y) auf dieser Karte → Figur | null (Wächter).
// mitSicht: nur, wenn keine Wand dazwischen ist
// Die nächste, nicht die erstbeste; in tags darf auch die Kennung einer Figur stehen
// wacht: nur, wer die Stelle auch im Blick hat (imBlick)
export function nahe(W, L, karte, x, y, tags, r, mitSicht = false, wacht = false) {
  let best = null;
  for (const fig of W.figs) {
    const c = fig.lokal ? null : abschnittVon(W, fig, L);
    if (karteVon(fig, c, L.ms) !== karte) continue;
    if (!tags.some(t => t === fig.def.id || fig.def.tags?.includes(t) || c?.e?.tags?.includes(t))) continue;
    const p = stand(W, fig, L, { n: 1 }), d = p && p.karte === karte ? Math.hypot(p.x - x, p.y - y) : Infinity;
    if (d <= r && (!wacht || imBlick(fig, p, x, y)) && (!mitSicht || sieht(W.N.G[karte], p.x, p.y, x, y))) { best = fig; r = d; }
  }
  return best;
}
// Hinter dem Rücken: Wer mit einem redet (lokal.zu), sieht nur ihn und was gleich neben ihm ist; wer geht, sieht nach vorn. Alle anderen schauen sich um.
export function imBlick(fig, p, x, y) {
  if (/^schläft/.test(p.e?.tut || '')) return false; // Chema auf der Kiste, der Nachtportier: Wer schläft, sieht nichts
  const z = fig.lokal?.zu, vx = z ? z.x - p.x : p.geht ? p.dx : 0, vy = z ? z.y - p.y : p.geht ? p.dy : 0, dx = x - p.x, dy = y - p.y, v = Math.hypot(vx, vy), d = Math.hypot(dx, dy);
  return z ? d <= v + 1 && dx * vx + dy * vy >= d * v * 0.5 : !v || dx * vx + dy * vy >= 0;
}
const nachId = new WeakMap(); // figs → id → Figur: Gefragt wird in jedem Bild ein paar dutzend Mal, und im Park sind es über tausend
export const figur = (W, id) => {
  let m = nachId.get(W.figs); if (!m || m.n !== W.figs.length) { m = { n: W.figs.length, je: new Map() }; for (const f of W.figs) for (const k of [f.id, f.def.id]) if (!m.je.has(k)) m.je.set(k, f); nachId.set(W.figs, m); }
  return m.je.get(id) || null;
};

// ---------- Zeichnen ----------
const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`; };
// Dinge als Pixelbild im 8er-Raster: [Farbe ('f' = die eigene), x, y, b, h]. Für die Hand einer Figur, für Hingelegtes, für das, was
// die Gruppe trägt, und für das, was durch die Luft fliegt (welt.js).
export const DING_FORM = {
  dose: [['f', 3, 2, 2, 4], ['#FFFFFF', 3, 2, 2, 1]], tablett: [['#FFFFFF', 0, 5, 7, 1], ['#F2994A', 1, 3, 1, 2], ['#3FC1B0', 4, 3, 1, 2]], handtuch: [[INK, 0, 0, 8, 8], ['f', 0.5, 0.5, 7, 7], ['#FFFFFF', 0.5, 2, 7, 1], ['#FFFFFF', 0.5, 5, 7, 1]],
  besen: [['#8A5D36', 3.5, -6, 1, 13], ['#F0D48A', 2.5, 6, 3, 2]], lampe: [[INK, 3, 2, 4, 3], ['#FFE58A', 1, 1.5, 2, 4]], klemmbrett: [[INK, 2, 1, 4, 6], ['#FFFFFF', 2.5, 1.5, 3, 5]], handy: [[INK, 3, 1, 3, 5], ['#9fd0ea', 3.5, 1.5, 2, 4]],
  teller: [[INK, 0, 3, 8, 3], ['#FFFFFF', 0.5, 3.5, 7, 2], ['f', 2, 2.5, 4, 2]], glas: [['#FFFFFF', 2, 1, 4, 1], ['f', 2.5, 2, 3, 3], ['#FFFFFF', 3.5, 5, 1, 2], ['#FFFFFF', 2.5, 7, 3, 1]],
  krug: [[INK, 1, 0, 6, 8], ['f', 2, 2, 4, 5], ['#FFFFFF', 2, 1, 4, 1.5], [INK, 7, 2, 1, 4]], koffer: [[INK, 0, 1, 8, 7], ['f', 1, 2, 6, 5], [INK, 3, 0, 2, 1], ['#FFFFFF', 1, 4, 6, 1]],
  tasche: [[INK, 1, 2, 6, 6], ['f', 2, 3, 4, 4], [INK, 2, 0, 1, 2], [INK, 5, 0, 1, 2]], tuete: [['f', 1, 2, 6, 6], ['#FFFFFF', 1, 2, 6, 1], [INK, 3, 0, 2, 2]], eis: [['#F0D48A', 3, 4, 2, 4], ['f', 2, 1, 4, 3]],
  ball: [[INK, 1, 1, 6, 6], ['f', 2, 2, 4, 4], ['#FFFFFF', 2, 2, 2, 2]], zeitung: [['#FFFFFF', 0, 1, 8, 6], [INK, 1, 2, 6, 1], [INK, 1, 4, 4, 1]], kamera: [[INK, 0, 2, 8, 5], ['f', 3, 3, 3, 3], [INK, 2, 1, 2, 1]],
  buch: [[INK, 1, 1, 6, 6], ['f', 2, 2, 4, 4]], eimer: [[INK, 1, 2, 6, 6], ['f', 2, 3, 4, 4], [INK, 1, 1, 6, 1]], wagen: [[INK, 0, 0, 8, 6], ['f', 1, 1, 6, 4], [INK, 1, 6, 2, 2], [INK, 5, 6, 2, 2]],
  schild: [['#8A5D36', 3.5, 4, 1, 4], [INK, 0, 0, 8, 5], ['f', 1, 1, 6, 3]], broetchen: [[INK, 1, 2, 6, 5], ['#E0A860', 2, 3, 4, 3]], blumen: [['#3CA050', 3.5, 3, 1, 5], ['f', 2, 0, 4, 3]], schirm: [['#8A5D36', 3.5, 2, 1, 6], ['f', 0, 0, 8, 2], ['#FFFFFF', 2, 0, 2, 2]],
  pokal: [['f', 2, 0, 4, 4], ['f', 3, 4, 2, 2], [INK, 2, 6, 4, 2]], ring: [['f', 1, 1, 6, 6], ['#9fd0ea', 3, 3, 2, 2]], brief: [['#FFFFFF', 0, 2, 8, 5], [INK, 0, 2, 8, 1]], stuhl: [[INK, 1, -1, 2, 5], ['f', 1.5, -0.5, 1, 4.5], [INK, 5, -1, 2, 5], ['f', 5.5, -0.5, 1, 4.5], [INK, 0, 3, 8, 3], ['f', 0.5, 3.5, 7, 2]], schluessel: [['f', 1, 3, 3, 3], ['f', 4, 4, 4, 1], ['f', 6, 5, 1, 2]],
  traktor: [['#8A5D36', -9, 2, 6, 1], ['#8A5D36', -10, 2, 1, 5], ['#8A5D36', -8, 2, 1, 5], ['#8A5D36', -6, 2, 1, 5], [INK, -3, -1, 13, 6], ['f', -2, 0, 11, 4], [INK, -2, -7, 7, 7], ['#9fd0ea', -1, -6, 5, 4], [INK, -4, 1, 6, 6], ['#9AA0A6', -2, 3, 2, 2], [INK, 6, 3, 4, 4], ['#9AA0A6', 7, 4, 2, 2]],
};
// Ding zeichnen: (x, y) = Mitte in Weltpixeln, u = Pixel je Rasterpunkt. Unbekannte Form: ein Kästchen in der Farbe.
export function maleDing(g, form, farbe, x, y, u = 2) {
  for (const [c, a, b, w, h] of DING_FORM[form] || [[INK, 1, 1, 6, 6], ['f', 2, 2, 4, 4]]) { g.fillStyle = c === 'f' ? farbe || '#F2C94C' : c; g.fillRect(Math.round(x + (a - 4) * u), Math.round(y + (b - 4) * u), Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u))); }
}
export function lookVon(fig, e) {
  const s = fig.seed, d = fig.def.look || {};
  fig.look ||= { haut: d.haut || HAUT[Math.floor(rnd(s, 1) * HAUT.length)], haar: d.haar || HAAR[Math.floor(rnd(s, 2) * HAAR.length)], hemd: d.hemd || STOFF[Math.floor(rnd(s, 4) * STOFF.length)],
    hose: d.hose || STOFF[Math.floor(rnd(s, 5) * STOFF.length)], hut: d.hut ?? (rnd(s, 6) < 0.2 ? 'stroh' : null), brille: d.brille ?? rnd(s, 7) < 0.15, hand: d.hand ?? null, rot: d.rot || 0, kurz: d.kurz ?? true, aermel: !!d.aermel /* lang, bis zur Hand: Winterjacke */, handFarbe: d.handFarbe || null, teile: d.teile || null };
  return e?.als ? { ...fig.look, ...e.als } : fig.look;
}
// g ist auf Weltpixel gestellt; (x, y) = Füße in Weltpixeln, k = Größe. api = { img(src), faceFrame(g, bild, x, y, größe, seltenheit, opt) }
// Haltungen: steht, geht, sitzt, liegt, schwimmt. als.bewegt: 'wippt' (trainiert), 'tanzt', 'jubelt', 'winkt'. p.hops = springt gerade (Jubel).
// Vorrat fertiger Bilder: Wer gewürfelt aussieht und nur steht, sitzt oder geht, wird je Aussehen und Schritt einmal gemalt und danach kopiert
// (im vollen Theater sind das 190 Figuren mit je 15 Rechtecken). Ohne DOM (Tests) oder bei Bewegung (tanzt, winkt) wird wie bisher gemalt.
const VORRAT = new Map(), VORRAT_MAX = 600;
export function vorrat(fig, p, t, api, k) {
  const D = fig.def;
  if (typeof document === 'undefined' || D.gesicht || D.bild || D.bilder || p.hops || (p.haltung !== 'steht' && p.haltung !== 'sitzt' && p.haltung !== 'geht')) return null;
  const schritt = p.geht ? Math.floor(t / 170 + fig.seed) % 2 : -1, links = p.dx < 0, m = fig.vorrat;
  if (m && m.e === p.e && m.h === p.haltung && m.schritt === schritt && m.links === links && m.k === k) return m.c;
  const L = lookVon(fig, p.e);
  if (L.form || (L.bewegt && !p.geht)) return null;
  const key = [L.haut, L.haar, L.hemd, L.hose, L.hut, L.brille, L.hand, L.handFarbe, L.rot, L.kurz, L.aermel, L.teile, p.haltung, schritt, links, k].join('|');
  let c = VORRAT.get(key);
  if (!c) {
    if (VORRAT.size >= VORRAT_MAX) VORRAT.clear();
    const u = 2 * k, cv = document.createElement('canvas'), ox = Math.ceil(14 * u), oy = Math.ceil(24 * u); cv.width = 2 * ox; cv.height = oy + Math.ceil(8 * u);
    maleEcht(cv.getContext('2d'), fig, p, ox, oy, t, api, k); VORRAT.set(key, c = { cv, ox, oy });
  }
  fig.vorrat = { e: p.e, h: p.haltung, schritt, links, k, c };
  return c;
}
export function male(g, fig, p, x, y, t, api, k = 1) {
  const c = vorrat(fig, p, t, api, k);
  if (c) g.drawImage(c.cv, Math.round(x) - c.ox, Math.round(y) - c.oy); else maleEcht(g, fig, p, x, y, t, api, k);
}
// Im Regen unter freiem Himmel: Wer rennt, hält sich ein Handtuch über den Kopf, einzelne haben einen Schirm (fester Anteil je Person)
export function maleSchutz(g, fig, p, x, y, k = 1) {
  if (p.haltung !== 'geht' && (p.haltung !== 'steht' || p.pi >= 0)) return;
  const u = 2 * k, R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x + a * u), Math.round(y + b * u), Math.round(w * u), Math.round(h * u)); }, c = STOFF[Math.floor(rnd(fig.seed, 41) * STOFF.length)], hoch = fig.def.gesicht ? -31 : -22;
  if (rnd(fig.seed, 42) < 0.3) { R(INK, 4, hoch + 3, 1, 14); R(INK, -9, hoch, 19, 4); R(INK, -6, hoch - 2, 13, 3); R(c, -8, hoch + 0.5, 17, 2.5); R(c, -5, hoch - 1.5, 11, 2.5); R('#FFFFFF', -1, hoch - 1.5, 3, 4.5); }
  else if (p.eilt) { R(INK, -7, hoch + 2.5, 14, 4.5); R(c, -6.5, hoch + 3, 13, 3.5); R('#FFFFFF', -6.5, hoch + 4, 13, 0.7); }
}
function maleEcht(g, fig, p, x, y, t, api, k) {
  if (p.haltung === 'liegt' && !fig.def.gesicht) k *= 0.72; // Liegen stehen paarweise 0,45 Felder auseinander: so passt jeder auf seine (echte Gesichter bleiben groß)
  const L = lookVon(fig, p.e), u = 2 * k, R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x + a * u), Math.round(y + b * u), Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u))); };
  if (L.form && DING_FORM[L.form]) { maleDing(g, L.form, L.farbe || L.hemd, x, y - 6 * u, 1.75 * u); return; } // nur ein Ding liegt da (Handtuch)
  const haut = L.rot ? mix(L.haut, '#E5543C', Math.min(1, L.rot)) : L.haut, liegt = p.haltung === 'liegt', sitzt = p.haltung === 'sitzt', nass = p.haltung === 'schwimmt';
  const takt = Math.floor(t / 170 + fig.seed), step = p.geht ? takt % 2 : -1, bild = fig.def.bild && api.img(`art/${fig.def.bild}.png`), bw = p.geht ? null : p.hops ? 'jubelt' : L.bewegt;
  const hopst = bw === 'jubelt' ? -Math.abs(Math.sin(t / 110 + fig.seed)) * 3 : bw === 'wippt' ? Math.round(Math.sin(t / 240 + fig.seed)) : 0, schiebt = bw === 'tanzt' ? Math.round(Math.sin(t / 200 + fig.seed) * 1.5) : 0;
  if (nass) { g.fillStyle = 'rgba(255,255,255,.55)'; const r = 6 + Math.sin(t / 300 + fig.seed) * 1.5; g.fillRect(Math.round(x - r * u), Math.round(y - 5 * u), Math.round(2 * r * u), u); }
  else { g.fillStyle = 'rgba(24,38,46,.28)'; g.fillRect(Math.round(x - 5 * u), Math.round(y - u), 10 * u, 2 * u); }
  // >>> ibiza:familie  Warum: Eine gezeichnete Figur (bild) stand auch auf Stuhl und Liege aufrecht da und hielt immer dasselbe in der Hand.
  // bilder: { sitzt, liegt, <name> } an der Figur = weitere PNGs derselben Figur, gewählt am Planeintrag (als: { ansicht: '<name>' }) oder nach der Haltung
  const anders = fig.def.bilder && ((!p.geht && fig.def.bilder[L.ansicht]) || fig.def.bilder[p.haltung]), abild = anders && api.img(`art/${anders}.png`);
  // Im Wasser schaut nur der Oberkörper heraus (sonst stand Stefan bei der Wassergymnastik auf dem Becken)
  const male1 = im => { const s = 30 * k, h = nass ? 0.6 : 1, w = im.width || 32; g.drawImage(im, 0, 0, w, (im.height || w) * h, Math.round(x - s / 2 + schiebt * u), Math.round(y - s * h + 2 + hopst * u), s, s * h); };
  if (abild) { male1(abild); return; }
  // <<<
  if (bild) { male1(bild); return; }
  if (liegt) { g.save(); g.translate(Math.round(x), Math.round(y - 3 * u)); g.rotate(-Math.PI / 2); g.translate(-Math.round(x), -Math.round(y) - 8 * u); }
  x += schiebt * u; y += hopst * u;
  const dy = sitzt ? 3 : nass ? 6 : 0;
  if (!sitzt && !nass) { R(L.kurz ? haut : L.hose, -3, -5 + (step === 0 ? 1 : 0), 2, 5 - (step === 0 ? 1 : 0)); R(L.kurz ? haut : L.hose, 1, -5 + (step === 1 ? 1 : 0), 2, 5 - (step === 1 ? 1 : 0)); if (L.kurz) { R(L.hose, -3, -6, 2, 2); R(L.hose, 1, -6, 2, 2); } }
  if (nass) R(haut, -4, -11 + dy, 8, 2); else { R(INK, -4, -11 + dy, 8, 7); R(L.hemd, -3, -10 + dy, 6, 5); }
  const hoch = bw === 'jubelt' || (bw === 'winkt' && takt % 4 < 2) || (bw === 'tanzt' && takt % 2);
  if (!nass || hoch) { R(haut, -5, (hoch ? -14 : -10) + dy + (step === 0 ? 1 : 0), 1, 4); R(haut, 4, (hoch && bw !== 'winkt' ? -14 : -10) + dy + (step === 1 ? 1 : 0), 1, 4);
    if (L.aermel) { R(L.hemd, -5, (hoch ? -13 : -10) + dy + (step === 0 ? 1 : 0), 1, 3); R(L.hemd, 4, (hoch && bw !== 'winkt' ? -13 : -10) + dy + (step === 1 ? 1 : 0), 1, 3); } }
  if (L.hand && !nass) maleDing(g, L.hand, L.handFarbe || (L.hand === 'handtuch' ? '#3F8EF5' : '#F2C94C'), x + (p.dx < 0 ? -6 : 6) * u, y + (-8 + dy) * u, 0.8 * u);
  const gesicht = fig.def.gesicht && api.img(`sprites/${fig.def.gesicht}.png`);
  if (fig.def.gesicht) { // echtes Pixel-Gesicht als Kopf, nie ein gemalter Ersatz; solange das Bild lädt, ein leerer Rahmen
    g.save(); g.translate(Math.round(x), Math.round(y + (-19 + dy) * u)); g.scale(k, k);
    api.faceFrame(g, gesicht, 0, 0, 22, null, { color: fig.def.rahmen || '#3FC1B0', src: `sprites/${fig.def.gesicht}.png` });
    g.restore();
  } else {
    R(INK, -3, -16 + dy, 6, 6); R(haut, -2, -15 + dy, 4, 4); R(L.haar, -2, -16 + dy, 4, 1.5);
    R(INK, -1.5, -13.5 + dy, 1, 1); R(INK, 0.5, -13.5 + dy, 1, 1);
    if (L.brille) R(INK, -2, -13.5 + dy, 4, 1);
    if (L.hut === 'stroh') { R('#F0D48A', -4, -16.5 + dy, 8, 1); R('#F0D48A', -2, -18 + dy, 4, 2); } else if (L.hut === 'kappe') { R(L.hemd, -2, -17 + dy, 4, 1.5); R(L.hemd, p.dx < 0 ? -4 : 2, -16 + dy, 2, 1); }
  }
  for (const [c, a, b, w, h] of (!nass && L.teile) || []) R(c, a, b + dy, w, h); // Arbeitskleidung (Schürze, Weste, Mütze): look.teile = [[Farbe, x, y, b, h], …] im Raster der Figur, y 0 = Füße
  if (liegt) g.restore();
}
