// Lichterkrieg, Agent A: gemeinsame Hilfen der Tests (keine eigenen Tests): Mission starten, Karte prüfen und der Bot, der sie bis zum
// Erfolg spielt. Der Bot schleicht nicht: Er arbeitet die Ziele stur ab und lässt sich festquatschen, verwarnen, zurückwerfen und
// Sachen abnehmen. Das beweist, dass jede Mission auch dann lösbar bleibt, und liefert eine Obergrenze für die Spieldauer.
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { createQuest, tick, ENEMY_TYPES } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';

export const M = J.monat('m12-lichterkrieg'), A = M.a, EV = A.events[0], KAL = A.kalender;
export const Q = Object.fromEntries(A.missions.map(q => [q.id, q]));
export const MISSIONEN = ['m12-stromkasten', 'm12-plaetzchen', 'm12-gluehwein', 'm12-geschenkeberg', 'm12-rentier', 'm12-tuev'], FINALE = 'm12-heiligabend';
export const TUEREN = Array.from({ length: 24 }, (_, i) => `m12-tuer-${String(i + 1).padStart(2, '0')}`);
export const ALLE = ['christian', 'hildegard', 'viktor', 'micha', 'ramona'];
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const feinde = (q, vi) => new Set((vi == null ? q.layouts[0].variants : [q.layouts[0].variants[vi]]).flatMap(v => v.enemies.map(e => ENEMY_TYPES[e.type].face).filter(Boolean)));
// Besetzung: Monats-Mission laut Event (solo, fest, gesetzt, sonst so viele wie erlaubt), Tür = der empfohlene Rüther (sonst der erste,
// der in dieser Variante nicht als Hindernis auf der Karte steht)
export function besetzung(id, vi = null) {
  const d = EV.missions[id], q = Q[id], weg = feinde(q, vi);
  if (d) { const t = d.team || {}; return d.solo ? [d.solo] : t.fixed || [...new Set([...(t.lead || []), ...ALLE.filter(r => !(t.exclude || []).includes(r) && (!t.only || t.only.includes(r)) && !weg.has(r))])].slice(0, t.max ?? 3); }
  const door = KAL.doors.find(x => x.id === id);
  return [door.ruether && !weg.has(door.ruether) ? door.ruether : ALLE.find(r => !weg.has(r))];
}
export function start(id, vi = 0, seed = 7, team = besetzung(id, vi), mission = Q[id]) {
  const l = mission.layouts[0];
  return createQuest({ mission, setup: { layoutId: l.id, variantId: l.variants[vi].id, mirror: false, seed }, team: team.map(t => makeFighter(RUETHER_BY_ID[t])), rng: rngOf(seed), maxUnits: mission.units || 3 });
}
export const T = 50, mid = o => ({ x: o.x + 0.5, y: o.y + 0.5 }), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const objs = (st, ch) => st.objs.filter(o => o.ch === ch);
export const lauf = (st, ms, cmds = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += T) ev.push(...tick(st, T, t ? [] : cmds)); return ev; };
const idle = u => !u.busy && !u.intent && !u.path.length && !u.held && !u.down;
const useN = D => D.n ?? ((D.gives && !D.goal) || D.oven ? Infinity : 1);
const offen = (st, o) => { const D = st.legend[o.ch]; return D.kind === 'search' ? !o.open || (o.content === 'hit' && !!D.gives && !o.count) : o.count < useN(D); };

// Der Bot: je freier Einheit ein Befehl pro Sekunde.
//   pre      Zeichen, die die erste Einheit vor den Zielen erledigt (Klingel mit clears, Glocke); preMit: erst, wenn sie etwas trägt
//   ofen     unter so vielen ms Rest läuft die letzte Einheit zum nächsten freien Objekt mit oven
//   vorsicht Ziel bzw. Tisch nur anfassen, wenn keine aufmerksame Wache näher als so viele Kacheln daran steht (wer im Takt wegschaut,
//            zählt nicht, solange er noch 3 s wegschaut); bis dahin bei warte: [x, y] stehen
//   sicher   Teller: nur diese Ablageorte; tisch: [x, y] = nur dieser Tisch; takt: Teller nur holen, solange der Takt der Mission in Phase b ist
// Zonen mit Leiste (Schneekanonen) betritt der Bot nur, wenn sie noch mindestens 1,8 s aus sind.
export function loese(st, { pre = '', ofen = 0, maxMs = 1_500_000, sicher = null, tisch = null, takt = false, warte = null, vorsicht = 0, preMit = false, spur = null } = {}) {
  const L = st.legend, alle = st.objs.filter(o => o.kind === 'obj'), claim = new Map(), log = {}, last = st.units.map(() => -1e9);
  const nah = (u, list) => list.slice().sort((a, b) => dist(mid(a), u) - dist(mid(b), u))[0] || null;
  // schaut diese Wache noch mindestens ms lang im Takt weg?
  const weg = (e, ms) => { const k = e.opt.takt === true ? st.mission.takt : e.opt.takt; if (!k || !e.away) return false; return k.a + k.b - (st.time + (k.offset || 0)) % (k.a + k.b) >= ms; };
  const ruhig = o => !vorsicht || !st.enemies.some(e => !e.gone && e.state !== 'sleep' && !weg(e, 3000) && dist(e, mid(o)) < vorsicht);
  const zurueck = u => (warte && dist(u, { x: warte[0] + 0.5, y: warte[1] + 0.5 }) > 2.9 ? { type: 'move', to: { x: warte[0] + 0.5 + (u.i % 2), y: warte[1] + 0.5 + (u.i >> 1) } } : null);
  // Objekt benutzen; fehlt die Sache dafür, erst das Objekt, das sie hergibt (auch über mehrere Stufen: Antrag → Stempel → Kopie)
  function benutze(u, o, tiefe = 0) {
    const D = L[o.ch];
    if (!D.needs || o.free || u.thing === D.needs) return D.goal && !ruhig(o) ? zurueck(u) : { type: 'interact', obj: o.id };
    const quelle = nah(u, alle.filter(x => L[x.ch].gives === D.needs && offen(st, x) && x.cdUntil <= st.time));
    return quelle && tiefe < 6 ? benutze(u, quelle, tiefe + 1) : null;
  }
  const nimm = (u, thing) => { const o = nah(u, alle.filter(x => L[x.ch].gives === thing && offen(st, x))); return o ? benutze(u, o) : null; };
  function teller(u) {
    const Tl = st.mission.teller, thing = Tl.thing || 'teller', tk = st.mission.takt, ph = tk ? (st.time + (tk.offset || 0)) % (tk.a + tk.b) : 0;
    const ablagen = alle.filter(x => L[x.ch].ablage && (!sicher || sicher.includes(x.ch)) && x.count < useN(L[x.ch]) && x.cdUntil <= st.time);
    if (u.thing === thing) { const o = nah(u, ablagen); return o ? { type: 'interact', obj: o.id } : zurueck(u); }
    const frei = st.teller.left - st.units.filter(x => x.thing === thing).length;
    if (frei <= 0) return zurueck(u);
    const t = tisch ? alle.find(x => x.x === tisch[0] && x.y === tisch[1]) : nah(u, alle.filter(x => L[x.ch].tisch));
    const singt = !takt || !tk || (ph >= tk.a && ph < tk.a + tk.b - 3200);
    const platz = (Tl.mitnehmen?.[u.id] || 0) > (st.teller.taken[u.id] || 0) || ablagen.length > st.units.filter(x => x.thing === thing).length;
    return singt && ruhig(t) && platz ? { type: 'interact', obj: t.id } : zurueck(u);
  }
  const ziel = u => mid(st.zone[u.i % st.zone.length]);
  // Zone mit Leiste, die gleich an ist und zwischen der Einheit und ihrem Ziel liegt
  const gefahr = u => alle.some(o => { const Z = L[o.ch].zone; if (!Z?.meter || Z.a == null) return false; const d = dist(u, mid(o)), t = (st.time + (Z.offset || 0)) % (Z.a + Z.b);
    return d > Z.r && d < Z.r + 1.3 && dist(mid(o), ziel(u)) < dist(u, ziel(u)) && (t >= Z.a || Z.a - t < 1800); });
  function befehl(u) {
    const tuer = st.mission.key && st.doors.find(d => d.locked);
    if (tuer && u.i === 0) return u.thing === st.mission.key ? { type: 'door', door: tuer.id } : nimm(u, st.mission.key);
    if (ofen && st.oven && st.oven.until - st.time < ofen && u.i === st.units.length - 1 && !u.thing) { const o = nah(u, alle.filter(x => L[x.ch].oven && x.cdUntil <= st.time)); if (o) return { type: 'interact', obj: o.id }; }
    if (u.i === 0 && (!preMit || u.thing)) for (const ch of pre) { const o = nah(u, alle.filter(x => x.ch === ch && offen(st, x) && x.cdUntil <= st.time)); if (o) return benutze(u, o); }
    const typ = st.objective.type;
    if (typ === 'teller') return teller(u);
    if (typ === 'survive') return null;
    if (typ === 'reach') return st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] === 'Z' || gefahr(u) ? null : { type: 'move', to: ziel(u) };
    if (typ === 'bring') return u.thing === st.objective.thing ? { type: 'move', to: mid(st.pads[0]) } : nimm(u, st.objective.thing);
    const open = alle.filter(o => L[o.ch].goal && (L[o.ch].kind === 'search' ? !o.open : o.count < useN(L[o.ch])) && o.cdUntil <= st.time);
    let o = st.objs[claim.get(u.i)];
    if (!o || !open.includes(o)) { // nächstes offenes Ziel, das noch keine andere Einheit hat
      const vergeben = new Set([...claim].filter(([k]) => k !== u.i).map(([, v]) => v));
      o = nah(u, open.filter(x => !vergeben.has(x.id) || useN(L[x.ch]) > 1));
      if (o) claim.set(u.i, o.id); else claim.delete(u.i);
    }
    return o ? benutze(u, o) : null;
  }
  while (!st.over && st.time < maxMs) {
    const cmds = [];
    for (const u of st.units) {
      if (u.busy?.hold && u.busy.ready) { cmds.push({ type: 'stop', unit: u.i }); continue; } // Stehenbleiben: fertig, loslassen
      if (st.objective.type === 'reach' && u.path.length && !u.held && gefahr(u)) { cmds.push({ type: 'stop', unit: u.i }); last[u.i] = st.time - 800; continue; } // vor der Schneekanone warten
      if (!idle(u) || st.time - last[u.i] < 1000) continue;
      const c = befehl(u);
      if (c) { cmds.push({ ...c, unit: u.i }); last[u.i] = st.time; }
    }
    for (const e of tick(st, T, cmds)) { log[e.type] = (log[e.type] || 0) + 1; spur?.(e, cmds); }
  }
  return log;
}

// Was der Bot je Mission (und Variante) wissen muss: Finale = Teller nur holen, solange Mutter Rubbert singt, und nur dort ablegen,
// wo kein Rubbert steht
export const PLAN = {
  'm12-tuer-05': { vorsicht: 4, warte: [16, 3], sicher: 'brm' }, 'm12-tuer-12': { pre: 'g', preMit: true, vorsicht: 5, warte: [8, 10] }, 'm12-tuer-13': { pre: 'e' }, 'm12-tuer-18': { ofen: 35_000 },
  'm12-heiligabend': { bescherung: { takt: true, tisch: [22, 19], warte: [22, 11], sicher: 'cosb' }, nachtisch: { tisch: [20, 19], warte: [22, 11], vorsicht: 5, sicher: 'cgr' } },
};
export const planFuer = (id, variante) => PLAN[id]?.[variante] || PLAN[id] || {};

// Karten-Prüfung einer Variante: Rand, Zeichen, Türen, Plattform, alles vom Start erreichbar (Objekte, Böden, Standorte, Zielbereich)
export function pruefeKarte(q, V, { pads = 9, boden = '.DLPWT~Zki+=:_,' } = {}) {
  const L = q.layouts[0], rows = L.map.map(r => r.split('')), h = rows.length, w = rows[0].length, at = (x, y) => rows[y]?.[x], leg = { ...q.legend, ...L.legend }, wo = `${q.id}/${V.id}`;
  for (const [x, y, ch] of V.patch || []) rows[y][x] = ch;
  const wasser = !!(q.vehicle?.water), fest = wasser ? '#T' : '#WT';
  const walk = (x, y) => { const c = at(x, y); return c != null && !fest.includes(c) && !leg[c]; };
  assert.ok(rows.every(r => r.length === w && r[0] === '#' && r[w - 1] === '#') && rows[0].every(c => c === '#') && rows[h - 1].every(c => c === '#'), `${wo}: Rand`);
  const P = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = at(x, y);
    assert.ok(('#' + boden).includes(c) || leg[c], `${wo}: Zeichen ${c} bei ${x},${y}`);
    if (c === 'P') P.push([x, y]);
    if (c === 'D' || c === 'L') assert.ok((walk(x, y - 1) && walk(x, y + 1)) || (walk(x - 1, y) && walk(x + 1, y)), `${wo}: Tür ${x},${y}`);
  }
  assert.equal(P.length, pads, `${wo}: Plattform`);
  const seen = new Set([P[0].join()]), todo = [P[0]];
  while (todo.length) { const [x, y] = todo.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && walk(x + dx, y + dy)) { seen.add(k); todo.push([x + dx, y + dy]); } } }
  assert.ok(seen.has(L.gate.join()), `${wo}: gate`);
  for (const ch of Object.keys(leg)) assert.ok(rows.some(r => r.includes(ch)), `${wo}: ${ch} fehlt auf der Karte`);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (leg[at(x, y)]) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)), `${wo}: ${at(x, y)} ${x},${y} unerreichbar`);
    if (walk(x, y) && at(x, y) !== 'i' && !(q.objective.type === 'reach' && rows.some(r => r.includes('i')))) assert.ok(seen.has(`${x},${y}`), `${wo}: Boden ${x},${y} unerreichbar`);
  }
  if (q.objective.type === 'reach') assert.ok(rows.some((r, y) => r.some((c, x) => c === 'Z' && seen.has(`${x},${y}`))), `${wo}: Zielbereich`);
  for (const e of V.enemies) for (const p of [e.at, ...(e.patrol || []), ...(e.to ? [e.to] : [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${wo}: ${e.type} ${p[0]},${p[1]} steht nicht auf erreichbarem Boden`);
  return { w, h, seen };
}

// ---------- Hilfen für die Regel-Tests ----------
// Einheit auf eine Kachel stellen; alle Gegner von der Karte nehmen (für Tests einer einzelnen Mechanik)
export const setze = (st, u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, tile: y * st.w + x, path: [], goal: null, intent: null, busy: null });
export const allein = st => { st.enemies.splice(0); return st; };
export const typ = (ev, t) => ev.filter(e => e.type === t);
// 4 s nach dem Start hat mit keinem Seed jemand jemanden gesehen (Wachen starten an einem zufälligen Punkt ihrer Runde)
export function ruhigerStart(id, vi, seeds = 8) {
  for (let seed = 1; seed <= seeds; seed++) {
    const st = start(id, vi, seed);
    for (let t = 0; t < 4000; t += T) tick(st, T, []);
    assert.equal(st.caught, 0, `${id}/${vi} Seed ${seed}: am Start erwischt`);
    assert.ok(st.enemies.every(e => e.suspicion === 0), `${id}/${vi} Seed ${seed}: am Start gesehen von ${st.enemies.filter(e => e.suspicion > 0).map(e => e.type)}`);
  }
}
// Kachelmaler eines Schauplatzes auf jeder Kachel der Karte aufrufen (wie js/quest/draw.js paintOwn), mit einer Leinwand-Attrappe:
// Kein Maler darf werfen, auch nicht die der anderen Monate auf Karten, die deren Zusatzfelder (layout.outdoor …) nicht haben.
export function maleAlles(st, theme) {
  const g = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => g), set: (o, k, v) => { o[k] = v; return true; } });
  const KIT = { px: () => {}, hash: (x, y, k = 0) => ((x * 7 + y * 13 + k * 31) % 100) / 100, P: 2, TILE: 32 };
  let n = 0;
  if (!theme.paint) return n;
  for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) {
    const ch = st.tiles[y * st.w + x], f = ch === '#' ? theme.paint.wall : ch === '~' ? theme.paint.cover : ch === 'T' ? theme.paint.deco : ch === 'W' ? theme.paint.water : theme.paint.floor;
    if (f) { f(g, theme, st, x, y, KIT); n++; }
  }
  return n;
}
