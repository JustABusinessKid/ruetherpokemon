// Uptober und Halloween, Agent A: Karten-Prüfung aller Varianten und je Mission und Variante ein Durchlauf mit der echten Engine bis
// zum Erfolg, dazu Tests für die Mechanik jeder Mission. Der Bot schleicht nicht: Er arbeitet sein Ziel stur ab und lässt sich
// festquatschen, verwarnen und zurückwerfen. Das beweist, dass jede Mission lösbar bleibt, egal wie oft man erwischt wird, und liefert
// eine Obergrenze der Spieldauer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import '../../js/jahr/index.js';
import a from '../../js/jahr/m10-uptober/missionen.js';
import { createQuest, tick, ENEMY_TYPES } from '../../js/quest/engine.js';
import { THEMES, paintMap } from '../../js/quest/draw.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';

const A = a;
const M = Object.fromEntries(a.missions.map(m => [m.id, m]));
const T = 50;
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Besetzung je Mission, wie das Event sie vorgibt (missionen.js events)
const TEAM = {
  'm10-kursalarm': ['christian'], 'm10-seed': ['christian'], 'm10-steuer': ['christian', 'micha'], 'm10-hodl': ['christian'],
  'm10-suesses': ['ramona'], 'm10-hexenkueche': ['christian', 'micha', 'ramona', 'viktor'], 'm10-party': ['hildegard', 'christian', 'micha', 'ramona', 'viktor'],
};
function start(id, seed = 7, vi = 0, team = TEAM[id]) {
  const m = M[id], l = m.layouts[0];
  return createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[vi].id, mirror: false, seed }, team: team.map(r => makeFighter(RUETHER_BY_ID[r])), rng: rngOf(seed), maxUnits: m.units || 3 });
}
const idle = u => !u.busy && !u.intent && !u.path.length && !u.held;
const objs = (st, ch) => st.objs.filter(o => o.ch === ch);
const use = (o, unit = 0) => ({ type: 'interact', unit, obj: o.id });
const naechstes = (u, list) => list.slice().sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y))[0];
// Spielt, bis die Mission endet oder fertig() stimmt (höchstens maxMs Spielzeit). kopf(st) liefert je Tick die Befehle, die der Bot geben
// möchte; je Einheit geht höchstens einer pro Sekunde durch, und nur, wenn sie gerade nichts tut ('stop' immer). Zählt die Ereignisse mit.
function spiele(st, kopf, { maxMs = 1_200_000, fertig = () => false, log = {} } = {}) {
  const last = new Map(), end = st.time + maxMs;
  while (!st.over && !fertig() && st.time < end) {
    const cmds = [];
    for (const c of kopf(st) || []) {
      if (c.type === 'stop') { cmds.push(c); continue; }
      if ((!c.force && !idle(st.units[c.unit])) || st.units[c.unit].held || st.time - (last.get(c.unit) ?? -1e9) < 1000) continue;
      last.set(c.unit, st.time); cmds.push(c);
    }
    for (const e of tick(st, T, cmds)) { log[e.type] = (log[e.type] || 0) + 1; (log.events ||= []).push(e); }
  }
  return log;
}
// Zeit vergehen lassen, ohne Befehle
function warte(st, ms, log = {}) { for (let t = 0; t < ms && !st.over; t += T) for (const e of tick(st, T, [])) { log[e.type] = (log[e.type] || 0) + 1; (log.events ||= []).push(e); } return log; }

// ---------- die Bots: je Mission ein Kopf ----------
// Kursalarm: Zettel → Router → PC; sobald die Weck-Leiste halb voll ist, stehen bleiben, bis sie fast leer ist
function kursalarm(st) {
  const [z] = objs(st, 'z'), [r] = objs(st, 'r'), [p] = objs(st, 'p');
  let pause = false;
  return () => {
    const u = st.units[0];
    if (st.wake >= 0.5) pause = true; else if (st.wake <= 0.05) pause = false;
    if (pause) return u.path.length || u.intent ? [{ type: 'stop', unit: 0 }] : [];
    return [use(u.thing === 'netz' ? p : u.thing === 'passwort' ? r : z)];
  };
}
// Seed-Phrase: immer die nächste ungeöffnete Dose; wird die Müllabfuhr knapp, erst die Tonne zurückrollen
function seed(st) {
  const [tonne] = objs(st, 't');
  return () => {
    const u = st.units[0], zu = objs(st, 'd').filter(o => !o.open);
    if (st.oven.until - st.time < 100_000 && tonne.cdUntil <= st.time) return [use(tonne)];
    return zu.length ? [use(naechstes(u, zu))] : [];
  };
}
// Steuererklärung: Christian trägt die Ordner einzeln in die Verstecke, an denen Stefan in dieser Variante nicht vorbeikommt
const SICHER = { oben: ['w', 'u', 't', 'c'], unten: ['b', 's', 'w', 'u'] };
function steuer(st) {
  const ziele = SICHER[st.variantId].map(ch => objs(st, ch)[0]);
  return () => {
    const u = st.units[0], frei = ziele.find(o => !o.count);
    if (!frei) return [];
    if (u.thing === 'ordner') return [use(frei)];
    const q = objs(st, 'o').filter(o => !o.count);
    return q.length ? [use(naechstes(u, q))] : [use(frei)]; // kein Ordner mehr an den Quellen: das Versteck wurde ausgeräumt, der Ordner liegt daneben
  };
}
// HODL: Wallet → Backup → Schließfach, stur
function hodl(st) {
  const [w] = objs(st, 'w'), [s] = objs(st, 's'), [b] = objs(st, 'b');
  return () => { const u = st.units[0]; return [use(u.thing === 'backup' ? b : u.thing === 'wallet' ? s : w.count ? (s.count ? b : s) : w)]; };
}
// Süßes oder Saures: nicht die nächste Tür, sondern die mit dem größten Vorsprung vor den Trollkids (Wegzeit des nächsten Trollkids
// minus die eigene, grob nach Straßenraster). Bleibt bei einer Tür, solange keine andere deutlich besser ist.
function suesses(st) {
  const tueren = 'abcdef'.split('').map(ch => objs(st, ch)[0]), weg = (p, o) => Math.abs(p.x - o.x) + Math.abs(p.y - o.y);
  let ziel = null;
  return () => {
    const u = st.units[0], offen = tueren.filter(o => !o.count), kids = st.enemies.filter(e => e.opt.stalks && st.time >= (e.opt.start || 0));
    if (!offen.length) return [];
    const lead = o => Math.min(99, ...kids.map(e => weg(e, o) / 2.4)) - weg(u, o) / 3;
    const best = offen.slice().sort((p, q) => lead(q) - lead(p))[0];
    if (!ziel || ziel.count || lead(best) > lead(ziel) + 3) ziel = best;
    return [{ ...use(ziel), force: true }];
  };
}
// Hexenküche: Christian wartet südlich vom Esstisch (außer Sichtweite), holt einen Teller, sobald Hildegard in den Kessel schaut,
// und bringt ihn ins Haus: Blumenkübel im Flur oder Gäste-WC (Hof und Küche sind bewacht). Viktor isst zu Beginn seinen Teller auf.
function hexenkueche(st) {
  const [tisch] = objs(st, 't'), ablagen = 'bc'.split('').flatMap(ch => objs(st, ch)), hilde = st.enemies.find(e => e.type === 'hildegard'), vik = st.units.findIndex(u => u.id === 'viktor');
  return () => {
    const u = st.units[0], cmds = [];
    if (vik > 0 && !st.teller.taken.viktor) cmds.push(use(tisch, vik));
    if (u.thing !== 'suppe') {
      if (Math.hypot(u.x - 17.5, u.y - 7.5) > 1.5 && Math.hypot(u.x - tisch.x - 0.5, u.y - tisch.y - 0.5) > 1.6) cmds.push({ type: 'move', unit: 0, to: { x: 17.5, y: 7.5 } });
      else if (hilde.away) cmds.push(use(tisch));
      return cmds;
    }
    const offen = ablagen.filter(o => o.cdUntil <= st.time && o.count < (st.legend[o.ch].n ?? 1));
    cmds.push(offen.length ? use(naechstes(u, offen)) : { type: 'move', unit: 0, to: { x: 15.5, y: 16.5 } });
    return cmds;
  };
}
// Party: Hildegard zündet die vier Batterien, immer am Platz, der gerade am weitesten vom Ordnungsamt weg ist (und holt nach, wenn es
// eine abnimmt), Christian setzt die Bowle an,
// Micha, Ramona und Viktor zünden zum Schluss je eine Laterne an, so oft, bis alle drei gleichzeitig brennen
function party(st) {
  const [wagen] = objs(st, 'c'), [bowle] = objs(st, 'b'), plaetze = [...objs(st, 'g'), ...objs(st, 'l')], laternen = objs(st, 'q');
  let platz = null;
  return () => {
    const cmds = [], u = st.units[0], offen = plaetze.filter(o => !o.count);
    const amt = st.enemies.filter(e => e.type === 'ordnungsamt'), fern = o => Math.min(...amt.map(e => Math.hypot(e.x - o.x, e.y - o.y)));
    const best = offen.slice().sort((p, q) => fern(q) - fern(p))[0];
    if (best && (!platz || platz.count || fern(best) > fern(platz) + 6)) platz = best;
    if (offen.length) cmds.push(u.thing === 'batterie' ? { ...use(platz, 0), force: true } : use(wagen, 0));
    if (!bowle.count) cmds.push(use(bowle, 1));
    if (!offen.length && bowle.count) laternen.forEach((o, k) => { if (!o.count) cmds.push(use(o, 2 + k)); });
    return cmds;
  };
}
const BOT = { 'm10-kursalarm': kursalarm, 'm10-seed': seed, 'm10-steuer': steuer, 'm10-hodl': hodl, 'm10-suesses': suesses, 'm10-hexenkueche': hexenkueche, 'm10-party': party };
// Eine Mission mit ihrem Bot bis zum Ende spielen → { st, log }
function durchlauf(id, seed = 7, vi = 0, opt) {
  const st = start(id, seed, vi), log = spiele(st, BOT[id](st), opt);
  return { st, log };
}

// ====================== Karten ======================
const IDS = ['m10-kursalarm', 'm10-seed', 'm10-steuer', 'm10-hodl', 'm10-suesses', 'm10-hexenkueche', 'm10-party'];
const jede = f => { for (const id of IDS) M[id].layouts[0].variants.forEach((V, vi) => f(M[id], V, vi)); };

test('m10 A: sieben Missionen mit den festen Kennungen, je zwei Varianten, Schauplatz, Kulisse, Texten und allen Bildern', () => {
  assert.deepEqual(A.missions.map(m => m.id), IDS);
  for (const m of A.missions) {
    assert.ok(m.nofight && m.timeMs === null && m.finish === 'goal' && m.mirror === false, m.id);
    assert.ok(m.intro && m.hint && m.texts.success && m.texts.fail && m.place, `${m.id}: Texte`);
    assert.ok(THEMES[m.theme] && existsSync(A.themeBg[m.theme]), `${m.id}: Schauplatz und Kulisse`);
    assert.equal(m.layouts.length, 1);
    assert.equal(m.layouts[0].variants.length, 2, `${m.id}: zwei Varianten`);
    for (const V of m.layouts[0].variants) assert.ok(V.id && V.name && V.desc, `${m.id}: Variante mit Namen und Beschreibung`);
    for (const D of [...Object.values(m.legend), ...Object.values(m.things || {})]) assert.ok(existsSync(`art/${D.art}.png`), `${m.id}: art/${D.art}.png`);
    for (const D of Object.values(m.legend)) { if (D.needs) assert.ok(m.things[D.needs], `${m.id}: ${D.needs}`); if (D.gives) assert.ok(m.things[D.gives], `${m.id}: ${D.gives}`); }
    for (const ch of Object.keys(m.legend)) assert.ok(/^[a-hjl-z]$/.test(ch), `${m.id}: Zeichen ${ch} (i und k sind Eis und Dielen)`);
    for (const e of m.layouts[0].variants.flatMap(v => v.enemies)) { const E = ENEMY_TYPES[e.type]; assert.ok(E, e.type); assert.ok(existsSync(E.face ? `sprites/${E.face}.png` : `art/${E.sprite}.png`), `${e.type}: Bild`); }
    // Spaß statt nur lösbar: Fundstücke mit Spruch, dazu eine Ablenkung (fuse), ein Zeitfenster (takt) oder Tore zum Schließen
    const L = Object.values(m.legend), fund = L.filter(D => D.say && !D.goal && !D.gives && !D.fuse && !D.kind && !D.oven && !D.ablage && D.n !== 0);
    assert.ok(fund.length >= 2, `${m.id}: zwei Fundstücke mit Spruch`);
    assert.ok(L.some(D => D.fuse && !D.goal) || m.closable || m.layouts[0].variants.every(v => v.enemies.some(e => e.takt)), `${m.id}: Ablenkung, Zeitfenster oder Tore`);
  }
  assert.deepEqual(IDS.map(id => `${M[id].layouts[0].map[0].length}x${M[id].layouts[0].map.length}`), ['48x32', '48x32', '48x32', '64x40', '64x40', '48x32', '48x32']);
  // Besetzung: wer als Hindernis auf der Karte steht, spielt nicht mit
  jede((m, V) => { for (const e of V.enemies) assert.ok(!TEAM[m.id].includes(ENEMY_TYPES[e.type].face), `${m.id}/${V.id}: ${e.type} ist im Team`); });
  // Stefan redet über Umverteilung, Steuern und Kaffee, nie über Viktors Geruch (eigener Typ und Sprüche je Mission)
  const stefan = [...Object.values(ENEMY_TYPES['m10-stefan'].lines).flat(), ...A.missions.flatMap(m => Object.values(m.lines?.stefan || {}).flat())];
  assert.ok(stefan.length >= 25 && stefan.some(t => /umverteil/i.test(t)));
  for (const t of stefan) assert.doesNotMatch(t, /riech|geruch|stink|dusch|deo|mief|wasch/i);
  // Rauswurf gibt es nur bei „Süßes oder Saures“, und dort ist jede Tür ein Speicherpunkt; sonst heißt Erwischtwerden nur kurz festgequatscht
  assert.deepEqual(IDS.filter(id => M[id].strikes), ['m10-suesses']);
  assert.ok(Object.values(M['m10-suesses'].legend).filter(D => D.cp).length === 6, 'Speicherpunkte');
});

test('m10 A: Karten sind dicht, Türen führen durch, alle Objekte und Standorte sind vom Start erreichbar (jede Variante)', () => {
  jede((m, V) => {
    const L = m.layouts[0], rows = L.map.map(r => r.split('')), h = rows.length, w = rows[0].length, at = (x, y) => rows[y]?.[x], leg = m.legend, wo = `${m.id}/${V.id}`;
    for (const [x, y, ch] of V.patch || []) rows[y][x] = ch;
    const walk = (x, y) => { const c = at(x, y); return c != null && !'#WT'.includes(c) && !leg[c]; };
    assert.ok(rows.every(r => r.length === w && r[0] === '#' && r[w - 1] === '#') && rows[0].every(c => c === '#') && rows[h - 1].every(c => c === '#'), `${wo}: Rand`);
    const pads = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y);
      assert.ok('#.DPT~k'.includes(c) || leg[c], `${wo}: Zeichen ${c}`);
      if (c === 'P') pads.push([x, y]);
      if (c === 'D') assert.ok((walk(x, y - 1) && walk(x, y + 1)) || (walk(x - 1, y) && walk(x + 1, y)), `${wo}: Tür ${x},${y}`);
    }
    assert.equal(pads.length, 9, `${wo}: Plattform`);
    const seen = new Set([pads[0].join()]), q = [pads[0]];
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && walk(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
    assert.ok(seen.has(L.gate.join()), `${wo}: gate`);
    for (const ch of Object.keys(leg)) assert.ok(rows.some(r => r.includes(ch)), `${wo}: ${ch} fehlt auf der Karte`);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (leg[at(x, y)]) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)), `${wo}: ${at(x, y)} ${x},${y} unerreichbar`);
      else if (walk(x, y)) assert.ok(seen.has(`${x},${y}`), `${wo}: Boden ${x},${y} ist abgeschnitten`);
    }
    for (const e of V.enemies) for (const p of [e.at, ...(e.patrol || [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${wo}: ${e.type} ${p[0]},${p[1]}`);
  });
});

test('m10 A: am Start sieht niemand die Rüther (jede Variante, acht Startlagen der Wachen)', () => {
  jede((m, V, vi) => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const st = start(m.id, seed, vi);
      for (let t = 0; t < 4000; t += T) tick(st, T, []);
      assert.equal(st.caught, 0, `${m.id}/${V.id} Seed ${seed}: am Start erwischt`);
      assert.equal(st.over, false);
    }
  });
});

test('m10 A: fünf Schauplätze; jede Karte lässt sich mit ihrem Schauplatz malen, die eigenen Kachelmaler bleiben in ihrer Kachel', () => {
  assert.deepEqual(Object.keys(A.themes), ['m10-haus', 'm10-hexenhaus', 'm10-worringen', 'm10-spuk', 'm10-schanze']);
  // eigene Maler: 16×16 Kunst-Pixel, nichts ragt hinaus, gültige Farben; im Hof (layout.outdoor) anders als im Haus
  let n = 0;
  const K = { hash: (x, y, k) => ((Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453) % 1 + 1) % 1,
    px(g, c, x, y, w = 1, h = 1) { n++; assert.match(c, /^#[0-9a-fA-F]{6}$/); assert.ok(x >= 0 && y >= 0 && w >= 1 && h >= 1 && x + w <= 16 && y + h <= 16, `Pixel ${x},${y} ${w}×${h}`); } };
  const st = { layout: { outdoor: [[1, 24, 46, 30]] } };
  for (const [id, t] of Object.entries(A.themes)) for (const [art, f] of Object.entries(t.paint || {})) for (const [x, y] of [[5, 5], [20, 11], [3, 26], [40, 29], [9, 14], [12, 27]]) {
    const vorher = n, r = f({}, t, st, x, y, K);
    if (r !== false) assert.ok(n > vorher, `${id}.${art} malt bei ${x},${y}`);
  }
  assert.equal(A.themes['m10-haus'].paint.floor({}, A.themes['m10-haus'], st, 5, 5, K), false, 'im Haus malt das Thema die Dielen');
  assert.equal(A.themes['m10-haus'].paint.floor({}, A.themes['m10-haus'], st, 5, 26, K), true, 'im Hof liegen Platten');
  // ganze Karte mit der echten Malroutine (ohne Browser: ein Canvas, das alles schluckt)
  const g = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  const doc = globalThis.document;
  globalThis.document = { createElement: () => ({ getContext: () => g, width: 0, height: 0 }) };
  try {
    jede((m, V, vi) => {
      const q = start(m.id, 7, vi), c = paintMap(q, THEMES[m.theme]);
      assert.deepEqual([c.width, c.height], [q.w * 32, q.h * 32], `${m.id}/${V.id}`);
      if (m.theme === 'm10-schanze') assert.equal(c.lamps.length, 9, 'neun Laternen bleiben im Dunkeln hell');
    });
  } finally { globalThis.document = doc; }
});

// ====================== Durchläufe ======================
for (const id of IDS) {
  test(`${id}: beide Varianten führen mit jedem Seed zum Erfolg, auch wenn man sich erwischen lässt`, () => {
    const out = [];
    for (const [seed, vi] of [[7, 0], [1, 0], [2, 0], [7, 1], [1, 1], [2, 1]]) {
      const { st } = durchlauf(id, seed, vi);
      assert.equal(st.result, 'success', `${id} Variante ${vi} Seed ${seed}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s`);
      assert.ok(st.objective.done >= st.objective.min);
      out.push(`${Math.round(st.time / 1000)} s (${st.caught}× erwischt, ${st.thrown}× zurück)`);
    }
    console.log(`  ${id}: ${out.join(' / ')}`);
  });
}

// ====================== Mechanik je Mission ======================
const stelle = (st, u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, tile: y * st.w + x, path: [], goal: null, intent: null, busy: null });
const zaehle = (log, type) => (log.events || []).filter(e => e.type === type);

test('Kursalarm: dunkles Haus, knarzende Dielen füllen die Weck-Leiste; wer stur durchläuft, weckt Hildegard („Junge, es ist drei Uhr!“)', () => {
  for (const vi of [0, 1]) {
    const st = start('m10-kursalarm', 7, vi), [z] = objs(st, 'z'), [r] = objs(st, 'r'), [p] = objs(st, 'p');
    assert.equal(st.dark, true);
    assert.ok(st.enemies.some(e => e.type === 'hildegard' && e.state === 'sleep'), 'Hildegard schläft');
    // derselbe Weg wie der Bot, nur ohne zu warten
    const log = spiele(st, () => { const u = st.units[0]; return [use(u.thing === 'netz' ? p : u.thing === 'passwort' ? r : z)]; });
    assert.deepEqual([st.result, st.reason], ['fail', 'wake'], `Variante ${vi}`);
    assert.ok(zaehle(log, 'creak').length >= 4);
    assert.match(zaehle(log, 'end')[0].text, /Junge, es ist drei Uhr!/);
  }
  // die Leiste sinkt von allein: ein Dielenpaar im Flur, dann warten
  const st = start('m10-kursalarm'), u = st.units[0];
  stelle(st, u, 22, 11);
  spiele(st, () => [{ type: 'move', unit: 0, to: { x: 17.5, y: 11.5 } }], { fertig: () => u.x < 18 });
  assert.ok(Math.abs(st.wake - 0.4) < 0.05, `zwei Dielen = zwei Fünftel der Leiste: ${st.wake}`);
  warte(st, 11_000);
  assert.ok(st.wake < 0.05 && !st.over);
  // oben steht, was zu tun ist: ab 60 Prozent „Stehen bleiben“, unter 20 Prozent wieder der Schritt
  const oben = w => { st.wake = w; tick(st, T, []); return st.mission.regie.auftrag(st); };
  assert.deepEqual([oben(0.5), oben(0.65), oben(0.4), oben(0.15)].map(t => /^Stehen bleiben/.test(t)), [false, true, true, false]);
  // Variante 2: Michas Handy klingelt neben dem schlafenden Micha und füllt die Leiste; Viktor ist wach und unterwegs
  const b = start('m10-kursalarm', 7, 1), [handy] = objs(b, 'g'), lb = {};
  stelle(b, b.units[0], 20, 2); b.units[0].immuneUntil = 1e9;
  spiele(b, () => [use(handy)], { fertig: () => handy.count === 1, log: lb });
  const w0 = b.wake;
  warte(b, 4000, lb);
  assert.equal(lb.bang, 1);
  assert.ok(b.wake > w0 + 0.15, 'der Wecker ist zu laut für den schlafenden Micha');
  assert.ok(b.enemies.filter(e => e.state === 'sleep').length === 2 && b.enemies.some(e => e.type === 'viktor' && e.patrol.length === 4));
  // Variante 1: Micha schaut im Takt auf den Fernseher und sieht dann nichts
  const a = start('m10-kursalarm', 7, 0), micha = a.enemies.find(e => e.type === 'micha');
  let weg = 0, da = 0;
  for (let t = 0; t < 26_000; t += T) { tick(a, T, []); if (micha.away) weg++; else da++; }
  assert.ok(weg > 0 && da > 0 && Math.abs(weg / (weg + da) - 8 / 13) < 0.05);
});

test('Seed-Phrase: zehn Dosen in fünf Zimmern, in sechs je vier Wörter, drei Nieten und genau ein M&M von 2019 (je Seed woanders); Müllabfuhr als Uhr, die Tonne bringt Zeit', () => {
  const lage = seed => { const st = start('m10-seed', seed); return objs(st, 'd').map(o => o.content[0]).join(''); };
  for (const seed of [1, 2, 3]) {
    const c = lage(seed);
    assert.deepEqual([c.length, c.split('h').length - 1, c.split('t').length - 1, c.split('e').length - 1], [10, 6, 1, 3]);
  }
  assert.notEqual(lage(1), lage(2));
  const st = start('m10-seed');
  assert.deepEqual([st.objective.total, st.objective.min, st.oven.ms], [6, 6, 240_000]);
  // die Führung geht von Zimmer zu Zimmer und verrät die Dose nicht: im Zimmer keine Spur, nur die Zahl der Dosen
  stelle(st, st.units[0], 23, 11); tick(st, T, []);
  assert.match(st.mission.regie.auftrag(st), /^Weitersuchen: /); assert.equal(st.regie.ziel.id, undefined);
  stelle(st, st.units[0], 6, 6); warte(st, 500);
  assert.equal(st.mission.regie.auftrag(st), 'M&M-Dosen öffnen: 2 hier im Zimmer'); assert.equal(st.regie.ziel, null);
  // die Falle hält Christian 6 s fest und zählt nicht
  const u = st.units[0], falle = objs(st, 'd').find(o => o.content === 'trap'), log = {};
  u.immuneUntil = 1e9;
  spiele(st, () => [use(falle)], { fertig: () => falle.open, log });
  const e = zaehle(log, 'use').at(-1);
  assert.deepEqual([e.content, e.ms, e.text, st.objective.done], ['trap', 6000, 'Ein echtes M&M von 2019. Christian probiert es.', 0]);
  assert.ok(u.held && u.held.until - st.time > 5000);
  // Tonne zurückrollen: 45 s mehr, aber nie über die volle Uhr hinaus, danach 40 s Sperre
  warte(st, 60_000);
  const [tonne] = objs(st, 't');
  stelle(st, u, 4, 29); u.held = null;
  const vorher = st.oven.until;
  spiele(st, () => [use(tonne)], { fertig: () => tonne.count === 1 });
  assert.equal(st.oven.until, vorher + 45_000);
  assert.ok(tonne.cdUntil - st.time > 39_000);
  const voll = start('m10-seed'), [t2] = objs(voll, 't');
  stelle(voll, voll.units[0], 4, 29);
  spiele(voll, () => [use(t2)], { fertig: () => t2.count === 1 });
  assert.ok(voll.oven.until - voll.time <= 240_000 && voll.oven.until - voll.time > 239_000, 'nie über die volle Uhr hinaus');
  // nichts tun: Die Müllabfuhr kommt
  const b = start('m10-seed'), lb = warte(b, 250_000);
  assert.deepEqual([b.result, b.reason], ['fail', 'burnt']);
  assert.match(zaehle(lb, 'end')[0].text, /Die Müllabfuhr war da/);
});

test('Stefans Steuererklärung: Stefan räumt Verstecke an seiner Runde aus, nimmt getragene Ordner ab und sieht beim Rechnen nichts', () => {
  // Variante „oben“: Der Backofen liegt an Stefans Weg, die Truhe nicht
  const st = start('m10-steuer', 7, 0), u = st.units[0], log = {};
  assert.equal(ENEMY_TYPES['m10-stefan'].sprite, 'jahr/m10-uptober/a/q-stefan-rechner', 'Stefan läuft mit dem Taschenrechner durchs Haus');
  const [ofen] = objs(st, 'b'), [truhe] = objs(st, 't'), quellen = objs(st, 'o');
  assert.deepEqual([st.objective.total, st.objective.min, quellen.length, st.units.map(x => x.id).join()], [6, 4, 4, 'christian,micha']);
  u.immuneUntil = 1e9; st.units[1].immuneUntil = 1e9;
  stelle(st, u, 45, 2); spiele(st, () => [use(quellen[0])], { fertig: () => u.thing === 'ordner', log });
  stelle(st, u, 45, 20); spiele(st, () => [use(truhe)], { fertig: () => truhe.count === 1, log });
  stelle(st, u, 45, 2); spiele(st, () => [use(quellen[1])], { fertig: () => u.thing === 'ordner', log });
  stelle(st, u, 8, 2); spiele(st, () => [use(ofen)], { fertig: () => ofen.count === 1, log });
  assert.equal(st.objective.done, 2);
  stelle(st, u, 3, 27);
  warte(st, 120_000, log);
  assert.deepEqual([ofen.count, truhe.count, st.objective.done], [0, 1, 1], 'Backofen ausgeräumt, Truhe bleibt');
  const reset = zaehle(log, 'reset');
  assert.ok(reset.length >= 1 && st.enemies[reset[0].enemy].type === 'm10-stefan' && /Zeile 54|Privateigentum/.test(reset[0].say));
  // der ausgeräumte Ordner liegt am Versteck: wieder hineinlegen geht ohne neuen Ordner
  assert.equal(ofen.free, true);
  // Abnehmen: Christian trägt einen Ordner an Stefan vorbei
  const b = start('m10-steuer', 7, 0), v = b.units[0], stefan = b.enemies.find(e => e.type === 'm10-stefan'), lb = {}, q = objs(b, 'o');
  b.units[1].immuneUntil = 1e9;
  v.immuneUntil = 1e9; stelle(b, v, 45, 2); spiele(b, () => [use(q[0])], { fertig: () => v.thing === 'ordner', log: lb });
  assert.equal(q[0].count, 1);
  v.immuneUntil = 0;
  spiele(b, () => [{ type: 'move', unit: 0, to: { x: stefan.x, y: stefan.y }, force: true }], { fertig: () => lb.talk >= 1, log: lb, maxMs: 120_000 });
  const talk = zaehle(lb, 'talk')[0];
  assert.deepEqual([talk.took, v.thing, q[0].count, b.thrown], ['ordner', null, 0, 0], 'der Ordner liegt wieder an seinem Platz');
  assert.match(talk.say, /Kollektiv|umverteilt/);
  // Taschenrechner: 5 von 15 s schaut er weg
  const c = start('m10-steuer', 7, 1), s2 = c.enemies.find(e => e.type === 'm10-stefan');
  for (const x of c.units) x.immuneUntil = 1e9;
  let weg = 0, n = 0;
  for (let t = 0; t < 60_000; t += T) { tick(c, T, []); n++; if (s2.away) weg++; }
  assert.ok(Math.abs(weg / n - 1 / 3) < 0.03);
  // Variante „unten“: dort räumt er die Truhe aus
  const [truhe2] = objs(c, 't'), [o2] = objs(c, 'o'), w = c.units[0], lc = {};
  stelle(c, w, 45, 2); spiele(c, () => [use(o2)], { fertig: () => w.thing === 'ordner', log: lc });
  stelle(c, w, 45, 20); spiele(c, () => [use(truhe2)], { fertig: () => truhe2.count === 1, log: lc });
  stelle(c, w, 3, 27); warte(c, 150_000, lc);
  assert.equal(truhe2.count, 0);
  // die Spur nennt nur Verstecke, an denen er nicht vorbeikommt; mehr als zweimal räumt er nichts aus
  const g = start('m10-steuer', 7, 1), t = g.units[0];
  assert.equal(ENEMY_TYPES['m10-stefan'].opt.resetMax, 2);
  t.thing = g.units[1].thing = 'ordner';
  for (const [x, y] of [[45, 20], [23, 18], [8, 2], [15, 20], [3, 21]]) { stelle(g, t, x, y); t.immuneUntil = 1e9; g.regie.neu = 0; tick(g, T, []); assert.ok('bswu'.includes(g.regie.ziel.ch), `${x},${y}: ${g.regie.ziel.ch}`); }
});

test('HODL: Viktor weiß immer, wo Christian ist; mit der PS3 ist Christian langsamer; ein geschlossenes Gartentor zwingt Viktor außen herum; nach dem Gespräch hat Christian Vorsprung und behält die Wallet', () => {
  const st = start('m10-hodl', 7, 0), u = st.units[0], viktor = st.enemies.find(e => e.opt.stalks), log = {};
  assert.ok(st.mission.closable && viktor.type === 'viktor' && st.doors.length === 6);
  const p0 = { x: viktor.x, y: viktor.y };
  warte(st, 11_900); assert.deepEqual({ x: viktor.x, y: viktor.y }, p0, 'vor seinem Start steht er');
  const d0 = Math.hypot(viktor.x - u.x, viktor.y - u.y);
  warte(st, 3000); assert.ok(Math.hypot(viktor.x - u.x, viktor.y - u.y) < d0 - 5, 'danach kommt er, ohne Christian zu sehen');
  // Tempo: mit Wallet 2,7 Kacheln/s, Viktor 2,8
  assert.equal(st.things.wallet.slow, 0.9);
  assert.ok(3 * 0.9 < ENEMY_TYPES.viktor.speed && ENEMY_TYPES.viktor.speed < 3);
  // einholen = festquatschen, höchstens 3,5 s; danach redet Viktor noch 9 s allein weiter. Niemand wird zurückgeworfen, die Wallet bleibt in der Hand
  const [w] = objs(st, 'w');
  spiele(st, () => [use(w)], { fertig: () => u.thing === 'wallet', log });
  log.talk = 0; log.events = [];
  spiele(st, () => [], { fertig: () => log.talk >= 1, log, maxMs: 120_000 });
  const rede = zaehle(log, 'talk')[0], hier = { x: viktor.x, y: viktor.y };
  assert.equal(st.enemies[rede.enemy], viktor); assert.ok(rede.ms <= 3500);
  assert.match(rede.say, /Gerücht|Verkaufen|verkauf|Tatsache/);
  warte(st, rede.ms + 8500); assert.deepEqual({ x: viktor.x, y: viktor.y }, hier, 'Vorsprung');
  warte(st, 60_000, log); assert.ok(log.talk >= 3, 'er kommt wieder');
  assert.deepEqual([st.thrown, u.thing], [0, 'wallet']);
  // Gartentor: Christian steht östlich vom Tor der Gasse (10,19), Viktor westlich. Offen ist Viktor in wenigen Sekunden da, zu braucht er viel länger.
  const zeit = zu => {
    const s = start('m10-hodl', 7, 0), c = s.units[0], v = s.enemies.find(e => e.opt.stalks), tor = s.doors.find(d => d.x === 10 && d.y === 19);
    for (const e of s.enemies) if (e !== v) { e.x = 61.5; e.y = 37.5; e.patrol = []; e.home = { x: 61, y: 37, wait: 0, dir: 0 }; }
    stelle(s, c, 11, 19); c.thing = 'wallet'; objs(s, 'w')[0].count = 1; Object.assign(v, { x: 5.5, y: 19.5 }); v.opt.start = 0;
    if (!zu) { tick(s, T, []); assert.equal(s.mission.regie.auftrag(s), 'Tor antippen: Viktor muss außen herum'); }
    if (zu) { tick(s, T, [{ type: 'door', unit: 0, door: tor.id }]); assert.equal(tor.closed, true); }
    const l = {}; spiele(s, () => [], { fertig: () => l.talk >= 1, log: l, maxMs: 60_000 });
    return s.time;
  };
  const offen = zeit(false), geschlossen = zeit(true);
  assert.ok(offen < 4000 && geschlossen > offen + 8000, `offen ${offen} ms, zu ${geschlossen} ms`);
  // Variante 2: Viktor startet am PC Sale
  const b = start('m10-hodl', 7, 1), v2 = b.enemies.find(e => e.opt.stalks), [s] = objs(b, 's');
  assert.ok(Math.hypot(v2.x - s.x, v2.y - s.y) < 13 && v2.opt.start === 12_000);
});

test('Süßes oder Saures: Trollkids starten nacheinander und laufen Ramona nach; jede Tür ist ein Speicherpunkt; Variante 2 mit vier Trollkids und zwei anderen Türen', () => {
  const st = start('m10-suesses', 7, 0), u = st.units[0], kids = st.enemies.filter(e => e.type === 'm10-trollkid');
  assert.deepEqual([kids.length, kids.map(k => k.opt.start).join(), st.objective.total, u.id], [3, '8000,30000,60000', 6, 'ramona']);
  assert.ok(ENEMY_TYPES['m10-trollkid'].speed < 3 && kids.every(k => k.state === 'stalk'));
  const p = kids.map(k => [k.x, k.y]);
  warte(st, 7900); assert.deepEqual(kids.map(k => [k.x, k.y]), p);
  warte(st, 10_000); assert.notDeepEqual([kids[0].x, kids[0].y], p[0]); assert.deepEqual([kids[1].x, kids[1].y], p[1], 'das zweite wartet noch');
  // Tür = Ziel + Speicherpunkt
  const s2 = start('m10-suesses', 7, 0), r = s2.units[0], [tuer] = objs(s2, 'f'), log = {};
  spiele(s2, () => [use(tuer)], { fertig: () => tuer.count === 1, log });
  assert.ok(s2.cp && s2.objective.done === 1 && zaehle(log, 'use').at(-1).cp);
  // einholen: festhalten mit Spruch, drei Verwarnungen = zurück zur Tür
  spiele(s2, () => [], { fertig: () => s2.thrown >= 1, log, maxMs: 200_000 });
  assert.equal(s2.thrown, 1);
  assert.ok(Math.hypot(r.x - s2.cp.x, r.y - s2.cp.y) < 0.01);
  assert.match(zaehle(log, 'thrown')[0].text, /Trollkids/);
  assert.ok(ENEMY_TYPES['m10-trollkid'].lines.talk.includes(zaehle(log, 'talk').find(e => s2.enemies[e.enemy].type === 'm10-trollkid').say));
  const b = start('m10-suesses', 7, 1);
  assert.equal(b.enemies.filter(e => e.type === 'm10-trollkid').length, 4);
  assert.deepEqual([objs(b, 'b')[0].x, objs(b, 'b')[0].y, objs(b, 'd')[0].x, objs(b, 'd')[0].y], [21, 11, 51, 15]);
  assert.deepEqual([objs(st, 'b')[0].x, objs(st, 'b')[0].y], [27, 4]);
});

test('Hexenküche: Teller-Mechanik mit Hildegard als Wache: gesehen = Nachschlag, zu viel = gescheitert, Viktor isst einen auf, Kübel fasst zwei, Spüle braucht Pause', () => {
  const st = start('m10-hexenkueche', 7, 0), u = st.units[0], hilde = st.enemies.find(e => e.type === 'hildegard'), log = {};
  const [tisch] = objs(st, 't'), [kuebel] = objs(st, 'b'), [spuele] = objs(st, 's');
  assert.deepEqual([st.units.length, st.objective.type, st.teller.total, st.mission.teller.max], [4, 'teller', 6, 12]);
  for (const e of st.enemies) { e.x = 44.5; e.y = 29.5; e.patrol = []; e.home = { x: 44, y: 29, wait: 0, dir: 0 }; e.opt.takt = null; } // erst einmal alle Wachen weg
  const trag = (ziel, unit = 0) => { const x = st.units[unit], n = ziel.count; spiele(st, () => [use(x.thing === 'suppe' ? ziel : tisch, unit)], { fertig: () => ziel.count > n || st.over, log, maxMs: 90_000 }); };
  trag(kuebel); trag(kuebel);
  assert.deepEqual([kuebel.count, st.teller.left, st.objective.done], [2, 4, 2]);
  const ev = []; tick(st, T, [use(tisch)]); spiele(st, () => [use(tisch)], { fertig: () => u.thing === 'suppe', log });
  for (let k = 0; k < 40; k++) ev.push(...tick(st, T, k ? [] : [use(kuebel)]));
  assert.ok(ev.some(e => e.type === 'fail' && e.reason === 'done'), 'in den Kübel passt kein dritter');
  trag(spuele);
  assert.ok(spuele.cdUntil - st.time > 8000, 'die Spüle braucht eine Pause');
  // Viktor isst einen Teller direkt am Tisch auf (nur einen)
  const vik = st.units.findIndex(x => x.id === 'viktor'), left = st.teller.left;
  spiele(st, () => [use(tisch, vik)], { fertig: () => st.teller.taken.viktor === 1, log });
  assert.deepEqual([st.teller.left, st.units[vik].thing], [left - 1, null]);
  assert.match(zaehle(log, 'use').at(-1).text, /Viktor isst einen Teller einfach auf/);
  // gesehen werden: Hildegard steht vor Christian → Nachschlag, das Ziel wächst
  const total = st.teller.total;
  stelle(st, u, 20, 7); Object.assign(hilde, { x: 22.5, y: 7.5, dir: Math.PI, home: { x: 22, y: 7, wait: 0, dir: Math.PI } });
  spiele(st, () => [], { fertig: () => log.talk >= 1, log, maxMs: 20_000 });
  const talk = zaehle(log, 'talk')[0];
  assert.deepEqual([st.teller.total, talk.more, st.strikes], [total + 1, 1, 0]);
  assert.ok(st.mission.lines.hildegard.nachschlag.includes(talk.say));
  // zu viel Nachschlag: der Tisch biegt sich
  const b = start('m10-hexenkueche', 7, 1), hb = b.enemies.find(e => e.type === 'hildegard'), lb = {};
  assert.deepEqual([b.teller.total, b.mission.teller.max], [8, 14]);
  for (const x of b.units) stelle(b, x, 16 + x.i, 3);
  hb.opt.takt = null;
  spiele(b, () => [], { log: lb, maxMs: 400_000 });
  assert.deepEqual([b.result, b.reason], ['fail', 'teller']);
  assert.match(zaehle(lb, 'end')[0].text, /Der Tisch biegt sich/);
});

test('Halloween-Party: fünf Rüther, acht Ziele gleichzeitig; Stefan pustet Laternen aus, das Ordnungsamt nimmt Batterien ab, der Knall lockt an', () => {
  const st = start('m10-party', 7, 0), log = {};
  assert.deepEqual([st.units.map(u => u.id).join(), st.objective.total, st.dark], ['hildegard,christian,micha,ramona,viktor', 8, true]);
  const stefan = st.enemies.find(e => e.type === 'stefan'), amt = st.enemies.find(e => e.type === 'ordnungsamt'), laternen = objs(st, 'q'), [wagen] = objs(st, 'c'), [gruen] = objs(st, 'g'), [lila] = objs(st, 'l');
  assert.deepEqual([laternen.length, objs(st, 'g').length, objs(st, 'l').length, objs(st, 'b').length], [3, 2, 2, 1]);
  for (const u of st.units) u.immuneUntil = 1e9;
  // Laterne an, Stefan kommt vorbei, Laterne aus: das Ziel zählt live
  stelle(st, st.units[2], 24, 9);
  spiele(st, () => [use(laternen[1], 2)], { fertig: () => laternen[1].count === 1, log });
  assert.equal(st.objective.done, 1);
  stelle(st, st.units[2], 3, 20);
  spiele(st, () => [], { fertig: () => laternen[1].count === 0, log, maxMs: 60_000 });
  const reset = zaehle(log, 'reset')[0];
  assert.ok(reset && st.enemies[reset.enemy] === stefan && st.objective.done === 0);
  assert.ok(st.mission.lines.stefan.reset.includes(reset.say));
  // Batterie zünden: zählt sofort, der Knall kommt 6 s später und lockt das Ordnungsamt an
  const h = st.units[0];
  stelle(st, h, 8, 28); spiele(st, () => [use(wagen)], { fertig: () => h.thing === 'batterie', log });
  stelle(st, h, 41, 5); spiele(st, () => [use(gruen)], { fertig: () => gruen.count === 1, log });
  assert.deepEqual([st.objective.done, h.thing], [1, null]);
  Object.assign(amt, { x: 44.5, y: 8.5, patrol: [], path: [], goal: null, home: { x: 44, y: 8, wait: 0, dir: 0 } }); // das Ordnungsamt steht in Hörweite
  warte(st, 6200, log);
  const bang = zaehle(log, 'bang').at(-1);
  assert.equal(bang.text, 'GRÜN!');
  assert.ok(zaehle(log, 'noise').some(e => e.kind === 'bang' && e.enemies.includes(amt.i)), 'das Ordnungsamt hört den Knall');
  // Abnehmen: mit Batterie am Ordnungsamt vorbei
  const c = st.units[1];
  stelle(st, c, 8, 28); spiele(st, () => [use(wagen, 1)], { fertig: () => c.thing === 'batterie', log });
  c.immuneUntil = 0; log.talk = 0;
  stelle(st, c, Math.floor(amt.x) + 1, Math.floor(amt.y));
  spiele(st, () => [], { fertig: () => log.talk >= 1, log, maxMs: 30_000 });
  const talk = zaehle(log, 'talk').at(-1);
  assert.deepEqual([talk.took, c.thing], ['batterie', null]);
  assert.ok(st.mission.lines.ordnungsamt.take.includes(talk.say));
  assert.equal(lila.count, 0);
});
