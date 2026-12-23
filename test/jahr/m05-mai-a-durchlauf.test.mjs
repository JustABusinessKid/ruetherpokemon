// Mai 2027, Agent A: Karten-Prüfung aller Varianten und je Mission und Variante ein Durchlauf mit der echten Engine bis zum Erfolg.
// Der Bot schleicht nicht: Er arbeitet die Ziele stur ab, lässt sich festquatschen, kontrollieren und zurückwerfen. Das beweist,
// dass jede Mission lösbar bleibt, egal wie oft man festgequatscht wird (abgenommene Sachen liegen wieder an der Quelle), und liefert eine Obergrenze für die Spieldauer. Dazu je Mechanik ein Test, der ihre Wirkung zeigt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import '../../js/jahr/index.js';
import a from '../../js/jahr/m05-mai/missionen.js';
import { createQuest, tick, ENEMY_TYPES } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { THEMES } from '../../js/quest/draw.js';
import { spieleNachAnzeige } from '../anzeige.mjs';

const M = Object.fromEntries(a.missions.map(m => [m.id, m]));
const EV = a.events[0];
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Besetzung wie im Event: solo, feste Besetzung oder (freie Wahl) ein Rüther, der nicht als Hindernis auf der Karte steht
const teamOf = id => { const d = EV.missions[id]; return d.solo ? [d.solo] : d.team?.fixed || ['micha', 'christian', 'viktor'].slice(0, d.team?.min || 1); };
export function start(id, vi = 0, seed = 7, team = teamOf(id)) {
  const m = M[id], l = m.layouts[0];
  return createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[vi].id, mirror: false, seed }, team: team.map(r => makeFighter(RUETHER_BY_ID[r])), rng: rngOf(seed), maxUnits: m.units || 3 });
}
const T = 50, idle = u => !u.busy && !u.intent && !u.path.length && !u.held;
const objs = (st, ch) => st.objs.filter(o => o.ch === ch);
const run = (st, ms, log = {}, cmds = []) => { for (let t = 0; t < ms && !st.over; t += T) { for (const e of tick(st, T, t ? [] : cmds)) log[e.type] = (log[e.type] || 0) + 1; } return log; };

// ---------- der Bot ----------
// Quelle einer Sache: das Objekt, das sie hergibt. Braucht die Quelle selbst etwas, holt der Bot das zuerst (Kette).
function source(st, u, thing) {
  const ch = Object.keys(st.legend).find(c => st.legend[c].gives === thing), D = st.legend[ch];
  if (D.needs && u.thing !== D.needs && !objs(st, ch).some(o => o.free)) return source(st, u, D.needs);
  if (D.kind === 'search') return objs(st, ch).find(o => !o.open || (o.content === 'hit' && !o.count));
  return objs(st, ch).find(o => o.count < (D.n ?? Infinity)) || objs(st, ch)[0];
}
// Nächstes Objekt für Einheit 0: das erste nicht erfüllte Ziel der Liste [[Zeichen, wie oft, welches]], sonst null
function want(st, goals) {
  const u = st.units[0];
  for (const [ch, n = 1, k = null] of goals) {
    const D = st.legend[ch], list = k == null ? objs(st, ch) : [objs(st, ch)[k]];
    const o = list.find(x => x.count < n);
    if (!o) continue;
    if (D.needs && !o.free && u.thing !== D.needs) return source(st, u, D.needs);
    return o;
  }
  return null;
}
// Ziele abarbeiten, bis die Mission endet. extra(st) darf eigene Befehle liefern (Tragen zur Plattform, alle ins Ziel, anrufen).
function play(id, vi, seed, goals, extra = null, maxMs = 1_500_000) {
  const st = start(id, vi, seed), u = st.units[0], log = {};
  let last = -1e9;
  while (!st.over && st.time < maxMs) {
    const cmds = [];
    if (st.time - last >= 1000) {
      const own = extra ? extra(st) : null;
      if (own) { cmds.push(...own); if (own.length) last = st.time; }
      else if (idle(u)) { const o = want(st, goals); if (o) { cmds.push({ type: 'interact', unit: 0, obj: o.id }); last = st.time; } }
    }
    for (const e of tick(st, T, cmds)) log[e.type] = (log[e.type] || 0) + 1;
    st.peak = Math.max(st.peak || 0, st.wake, st.meter);
  }
  return { st, log };
}
// Maibaum: Säge holen, sägen, den Baum zur Plattform tragen. Gesägt und getragen wird nur, wenn die Weck-Leiste abgeklungen ist;
// wird sie unterwegs zu voll, bleibt der Bot stehen (das einzige, was er an Vorsicht kennt).
function maibaumBot(st) {
  const u = st.units[0];
  if (u.held || u.busy) return [];
  if (u.thing !== 'maibaum') {
    if (!idle(u)) return [];
    const o = source(st, u, 'maibaum');
    return st.legend[o.ch].noise && st.wake > 0.15 ? [] : [{ type: 'interact', unit: 0, obj: o.id }];
  }
  if (u.path.length) return st.wake > 0.55 ? [{ type: 'stop', unit: 0 }] : [];
  return st.wake < 0.2 ? [{ type: 'move', unit: 0, to: { x: st.pads[4].x + 0.5, y: st.pads[4].y + 0.5 } }] : [];
}
// Kundgebung: alle Einheiten ins Foyer (Zielbereich Z), jede auf ein eigenes Feld
const insFoyer = st => st.units.filter(v => idle(v) && st.tiles[Math.floor(v.y) * st.w + Math.floor(v.x)] !== 'Z').map(v => ({ type: 'move', unit: v.i, to: { x: st.zone[20 + v.i * 3].x + 0.5, y: st.zone[20 + v.i * 3].y + 0.5 } }));
// Herrentag: Micha und Viktor waschen sich die Hände und setzen sich auf ihren eigenen Stuhl (jeder nur für sich); Christian (Einheit 0) macht den Rest
function herrentagBot(st) {
  const Z = st.regie, cmds = [];
  for (const u of st.units.slice(1)) {
    if (!idle(u) || Z.sitzt.has(u.i)) continue;
    const o = !Z.sauber.has(u.i) ? objs(st, 'h')[0] : objs(st, 's')[u.i];
    cmds.push({ type: 'interact', unit: u.i, obj: o.id });
  }
  const a = anrufen(st);
  if (a) return cmds.concat(a);
  const c = st.units[0];
  if (cmds.length && idle(c)) { const o = want(st, [['v'], ['g']]) || objs(st, Z.sauber.has(0) ? 's' : 'h')[0]; if (!Z.sitzt.has(0)) cmds.push({ type: 'interact', unit: 0, obj: o.id }); }
  if (!cmds.length && idle(c) && !want(st, [['v'], ['g']]) && !Z.sitzt.has(0)) cmds.push({ type: 'interact', unit: 0, obj: objs(st, Z.sauber.has(0) ? 's' : 'h')[0].id });
  return cmds.length ? cmds : null;
}
// Herrentag: wird die Uhr knapp, erst an einer Telefonzelle anrufen (bringt Zeit zurück)
function anrufen(st) {
  const u = st.units[0], t = objs(st, 't').filter(o => !o.count).sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y))[0];
  return t && idle(u) && st.oven.until - st.time < 120_000 ? [{ type: 'interact', unit: 0, obj: t.id }] : null;
}
const ROUTES = {
  'm05-maibaum': { goals: [], extra: maibaumBot },
  'm05-kundgebung': { goals: [], extra: insFoyer },
  'm05-muttertag': { goals: [['o'], ['v'], ['q'], ['b'], ['a'], ['c'], ['e']] },
  'm05-panne': { goals: [['a'], ['r']] },
  'm05-rennen': { goals: [['s', 1, 0], ['s', 1, 1], ['s', 1, 2], ['z']] },
  'm05-leergut': { goals: [['a', 3], ['j']] },
  'm05-herrentag': { goals: [['v'], ['g']], extra: herrentagBot },
};

test('Mai A: sieben Missionen mit Schauplatz, Texten, allen Bildern und der Besetzung laut Plan', () => {
  assert.deepEqual(a.missions.map(m => m.id).sort(), ['m05-herrentag', 'm05-kundgebung', 'm05-leergut', 'm05-maibaum', 'm05-muttertag', 'm05-panne', 'm05-rennen']);
  assert.deepEqual(Object.keys(ROUTES).sort(), Object.keys(EV.missions).sort());
  for (const m of a.missions) {
    assert.ok(THEMES[m.theme] && m.theme.startsWith('m05-'), `${m.id}: Schauplatz`);
    assert.ok(m.nofight && m.finish === 'goal' && m.mirror === false, `${m.id}: Vorgaben der Event-Missionen`);
    assert.ok(m.intro.length > 80 && m.hint.length > 80 && m.texts.success.length > 80 && m.texts.fail, `${m.id}: Texte`);
    for (const D of Object.values(m.legend)) { assert.ok(existsSync(`art/${D.art}.png`), `${m.id}: art/${D.art}.png`); if (D.needs) assert.ok(m.things[D.needs], `${m.id}: ${D.needs}`); if (D.gives) assert.ok(m.things[D.gives], `${m.id}: ${D.gives}`); }
    for (const x of [m.padArt, m.vehicle?.art, m.objective.art].filter(Boolean)) assert.ok(existsSync(`art/${x}.png`), `${m.id}: art/${x}.png`);
    assert.equal(m.layouts.length, 1);
    assert.ok(m.layouts[0].variants.length >= 2, `${m.id}: mindestens zwei Varianten`);
    for (const V of m.layouts[0].variants) { assert.ok(V.name && V.desc.length > 60, `${m.id}/${V.id}: Beschreibung`); for (const e of V.enemies) { const E = ENEMY_TYPES[e.type]; assert.ok(existsSync(E.face ? `sprites/${E.face}.png` : `art/${E.sprite}.png`), `${e.type}: Bild`); } }
    // je Mission eine Ablenkung (lockt per Knall an) und zwei Fundstücke mit Spruch, die nicht zum Ziel zählen
    const L = Object.values(m.legend);
    assert.equal(L.filter(D => D.fuse && !D.goal).length, 1, `${m.id}: Ablenkung`);
    assert.equal(L.filter(D => !D.goal && !D.gives && !D.fuse && !D.kind && !D.zone && !D.oven && D.say).length, 2, `${m.id}: Fundstücke`);
    // Sprüche: Stefan redet nie über Viktors Geruch, keine Emojis
    const text = JSON.stringify([m.intro, m.hint, m.texts, m.lines, m.legend, m.layouts[0].variants.map(V => [V.name, V.desc])]);
    assert.doesNotMatch(JSON.stringify(m.lines?.stefan || ''), /riech|Geruch|stink|dusch|Deo|Seife/i, `${m.id}: Stefan`);
    assert.doesNotMatch(text, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, `${m.id}: Emoji`);
  }
  // Besetzung laut Plan: Panne = Micha, Leergut = Christian, Muttertag = alle außer Hildegard, Herrentag = die Herren
  assert.deepEqual([M['m05-panne'].solo, M['m05-leergut'].solo, EV.missions['m05-panne'].solo, EV.missions['m05-leergut'].solo], ['micha', 'christian', 'micha', 'christian']);
  assert.deepEqual(EV.missions['m05-muttertag'].team.fixed, ['christian', 'micha', 'ramona', 'viktor']);
  assert.equal(M['m05-muttertag'].units, 4);
  assert.deepEqual(EV.missions['m05-herrentag'].team.fixed, ['christian', 'micha', 'viktor']);
  // Wer als Hindernis mit echtem Gesicht auf jeder Variante steht, ist nicht ins Team wählbar
  for (const [id, d] of Object.entries(EV.missions)) {
    const faces = M[id].layouts[0].variants.map(V => new Set(V.enemies.map(e => ENEMY_TYPES[e.type].face).filter(Boolean)));
    const immer = [...faces[0]].filter(f => faces.every(s => s.has(f)));
    const waehlbar = d.solo ? [d.solo] : d.team.fixed || Object.keys(RUETHER_BY_ID).filter(r => !(d.team.exclude || []).includes(r));
    assert.deepEqual(immer.filter(f => waehlbar.includes(f)), [], `${id}: ${immer} steht auf der Karte und ist wählbar`);
  }
});

test('Mai A: Karten sind dicht, Türen führen durch, alle Objekte, Standorte, Routen und Ziele sind vom Start erreichbar', () => {
  for (const m of a.missions) for (const V of m.layouts[0].variants) {
    const L = m.layouts[0], rows = L.map.map(r => r.split('')), h = rows.length, w = rows[0].length, at = (x, y) => rows[y]?.[x], leg = m.legend, wo = `${m.id}/${V.id}`;
    for (const [x, y, ch] of V.patch || []) rows[y][x] = ch;
    const walk = (x, y) => { const c = at(x, y); return c != null && !'#WT'.includes(c) && !leg[c]; };
    assert.ok(rows.every(r => r.length === w && r[0] === '#' && r[w - 1] === '#') && rows[0].every(c => c === '#') && rows[h - 1].every(c => c === '#'), `${wo}: Rand`);
    const pads = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y);
      assert.ok('#.DLPWT~Zk'.includes(c) || leg[c], `${wo}: Zeichen ${c} bei ${x},${y}`);
      if (c === 'P') pads.push([x, y]);
      if (c === 'D' || c === 'L') assert.ok((walk(x, y - 1) && walk(x, y + 1)) || (walk(x - 1, y) && walk(x + 1, y)), `${wo}: Tür ${x},${y}`);
    }
    assert.equal(pads.length, 9, `${wo}: Plattform`);
    const seen = new Set([pads[0].join()]), q = [pads[0]];
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && walk(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
    assert.ok(seen.has(L.gate.join()), `${wo}: gate`);
    for (const ch of Object.keys(leg)) assert.ok(rows.some(r => r.includes(ch)), `${wo}: ${ch} fehlt auf der Karte`);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (leg[at(x, y)]) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)), `${wo}: ${at(x, y)} ${x},${y} unerreichbar`);
      if (at(x, y) === 'Z') assert.ok(seen.has(`${x},${y}`), `${wo}: Zielbereich ${x},${y} unerreichbar`);
    }
    for (const e of V.enemies) for (const p of [e.at, ...(e.patrol || []), ...(e.to ? [e.to] : [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${wo}: ${e.type} ${p[0]},${p[1]}`);
    // der Start liegt in keinem Sichtkegel: 3 s nach dem Start ist niemand festgequatscht
    for (const seed of [1, 7]) {
      const st = start(m.id, m.layouts[0].variants.indexOf(V), seed, m.solo ? [m.solo] : EV.missions[m.id].team.fixed || ['christian', 'micha', 'viktor'].filter(r => !(EV.missions[m.id].team.exclude || []).includes(r)));
      const log = run(st, 3000);
      assert.ok(!log.talk && !st.over, `${wo}: am Start erwischt`);
    }
  }
  // Größen: das Finale ist die größte Karte, die Solo-Karten und das Rennen sind groß, nichts ist kleiner als eine große Mission der Anleitung
  const size = id => `${M[id].layouts[0].map[0].length}x${M[id].layouts[0].map.length}`;
  assert.deepEqual(Object.keys(ROUTES).map(size), ['46x30', '64x28', '40x26', '48x30', '66x24', '44x28', '72x40']);
});

for (const id of Object.keys(ROUTES)) {
  test(`${id}: der Bot schafft jede Variante mit jedem Seed, auch wenn er sich erwischen lässt`, () => {
    const out = [], bad = [];
    for (const [seed, vi] of [[7, 0], [1, 0], [2, 0], [7, 1], [1, 1], [2, 1]]) {
      const { st, log } = play(id, vi, seed, ROUTES[id].goals, ROUTES[id].extra);
      if (st.result !== 'success' || st.objective.done !== st.objective.total) bad.push(`Variante ${vi} Seed ${seed}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s (${st.objective.done}/${st.objective.total}, trägt ${st.units[0].thing}, ${JSON.stringify(log)})`);
      out.push(`${Math.round(st.time / 1000)} s (${st.caught}× erwischt${st.thrown ? `, ${st.thrown}× zurück` : ''}${st.peak ? `, Leiste bis ${Math.round(st.peak * 100)} %` : ''})`);
    }
    console.log(`  ${id}: ${out.join(' / ')}`);
    assert.deepEqual(bad, [], id);
  });
}

// ---------- Verständlich ohne Vorwissen ----------
// Wer nur tut, was Schrittzeile und Spur sagen, kommt ans Ziel: je Variante, Besetzung und Seed, in vernünftiger Zeit und ohne Dauergespräch.
// Grenzen je Mission: [Sekunden, wie oft erwischt] (alle Einheiten zusammen)
const GRENZEN = { 'm05-maibaum': [90, 5], 'm05-kundgebung': [75, 9], 'm05-muttertag': [120, 6], 'm05-panne': [200, 9], 'm05-rennen': [50, 5], 'm05-leergut': [230, 9], 'm05-herrentag': [120, 12] };
for (const m of a.missions) test(`${m.id}: nach der Anzeige zu schaffen, in jeder Variante`, () => {
  const d = EV.missions[m.id], [sek, fang] = GRENZEN[m.id], out = [];
  const teams = d.solo || d.team.fixed ? [teamOf(m.id)] : [['christian', 'micha', 'viktor'], ['christian', 'micha', 'viktor'].slice(0, d.team.min)];
  for (const team of teams) for (const [variante, V] of m.layouts[0].variants.entries()) for (const seed of [1, 2, 3, 4, 5]) {
    const { st, auftraege } = spieleNachAnzeige(m, { seed, variante, team }), wo = `${m.id}/${V.id}, Seed ${seed}, zu ${team.length}`;
    assert.equal(st.units.length, team.length, `${wo}: alle spielen mit`);
    assert.equal(st.result, 'success', `${wo}: ${st.reason} nach ${st.time / 1000} s, zuletzt „${auftraege.at(-1)}“`);
    assert.ok(st.time <= sek * 1000 && st.caught <= fang, `${wo}: ${st.time / 1000} s, ${st.caught}× erwischt`);
    for (const t of auftraege) assert.ok(t.length <= 42, `${wo}: zu lang „${t}“`);
    out.push(`${Math.round(st.time / 1000)}/${st.caught}`);
  }
  console.log(`  ${m.id} (s/erwischt): ${out.join(' ')}`);
});
test('Mai A: kurze Briefings, der Rest kommt als Tipp im Spiel', () => {
  for (const m of a.missions) {
    assert.ok(m.intro.length <= 220 && m.hint.length <= 190, `${m.id}: ${m.intro.length}/${m.hint.length}`);
    assert.ok(m.tipps.length >= 4 && new Set(m.tipps.map(t => t.id)).size === m.tipps.length, m.id);
    for (const t of m.tipps) assert.ok(t.sagt.length <= 130, `${m.id}/${t.id}: ${t.sagt.length}`);
    for (const t of m.tipps) for (const v of [].concat(t.variante || [])) assert.ok(m.layouts[0].variants.some(V => V.id === v), `${m.id}/${t.id}`);
  }
});

// ---------- je Mission: die Mechanik zeigt Wirkung ----------
// Einheit versetzen (Tests stellen sie direkt an den Ort des Geschehens); frei = Wachen lassen sie in Ruhe
const put = (st, x, y, i = 0, frei = true) => { const u = st.units[i]; Object.assign(u, { x: x + 0.5, y: y + 0.5, path: [], intent: null, busy: null, held: null, immuneUntil: frei ? 1e9 : 0 }); return u; };
// Objekt benutzen, bis ok() stimmt; zählt die Ereignisse
function use(st, o, ok, log = {}, maxMs = 60_000, i = 0) {
  const end = st.time + maxMs; let last = -1e9;
  while (!st.over && !ok() && st.time < end) {
    const give = idle(st.units[i]) && st.time - last >= 1000;
    if (give) last = st.time;
    for (const e of tick(st, T, give ? [{ type: 'interact', unit: i, obj: o.id }] : [])) { log[e.type] = (log[e.type] || 0) + 1; if (e.type === 'fail') log.why = e.reason; if (e.type === 'talk') log.took = e.took || log.took; }
  }
  return log;
}

test('m05-maibaum: Kronkorken, Sägen und Klappern füllen die Weck-Leiste, voll ist die Maiwache wach; die Alarmanlage lockt die Streife', () => {
  // Kronkorken: jeder Tritt füllt die Leiste, beim siebten ist Schluss
  const a1 = start('m05-maibaum'), u = put(a1, 18, 10);
  let steps = 0;
  for (const x of [20, 21, 22, 21, 20, 21, 22, 21, 20]) { if (a1.over) break; u.x = x + 0.5; steps++; tick(a1, T, []); }
  assert.deepEqual([a1.result, a1.reason, steps], ['fail', 'wake', 7]);
  assert.match(a1.mission.texts.wake, /Maiwache ist wach/);
  // Sägen dauert 4 s und ist in Hörweite der Schlafenden: Die Leiste steigt deutlich, läuft aber nicht über
  const b = start('m05-maibaum'), v = put(b, 23, 14);
  v.thing = 'saege';
  const log = use(b, objs(b, 'm')[0], () => v.thing === 'maibaum');
  assert.equal(v.thing, 'maibaum');
  assert.ok(b.time >= 4000 && b.time < 5500 && log.creak >= 2 && b.wake > 0.25 && b.wake < 0.7, `Leiste ${b.wake} nach ${b.time} ms, ${log.creak} Mal geweckt`);
  // der Baum macht langsam (0,55) und klappert: nach 1,4 s am Stück hört es die Maiwache
  const w0 = b.wake, x0 = v.x;
  const lg = run(b, 2000, {}, [{ type: 'move', unit: 0, to: { x: 23.5, y: 22.5 } }]);
  assert.ok(lg.creak >= 1 && b.wake > w0 - 0.07, 'Klappern weckt');
  assert.ok(Math.hypot(v.x - x0, v.y - 14.5) < 3 * 0.55 * 2 + 0.2, 'mit Baum langsam');
  // ohne Säge geht es nicht
  const c = start('m05-maibaum'); put(c, 23, 14);
  assert.equal(use(c, objs(c, 'm')[0], () => false, {}, 1500).why, 'needs');
  // Alarmanlage: Knall nach 3 s, die wache Streife in Hörweite läuft zum Auto; die Schlafenden bleiben liegen (die Leiste bleibt leer)
  const d = start('m05-maibaum'), car = objs(d, 'a')[0], wache = d.enemies[3];
  put(d, 40, 26);
  const l2 = use(d, car, () => car.count === 1);
  Object.assign(wache, { x: 38.5, y: 22.5, path: [] });
  run(d, 3300, l2);
  assert.equal(l2.bang, 1);
  assert.deepEqual([wache.state, wache.reason], ['distracted', 'noise'], 'die Streife kommt nicht');
  assert.equal(d.legend.a.fuse.r, 14);
  assert.equal(d.wake, 0);
  assert.equal(d.objective.done, 0);
  // Variante 2: Stefan klebt Plakate, Hildegard sucht ihren Jungen; in Variante 1 sitzt Viktor am Weg zum Schuppen
  const e = start('m05-maibaum', 1);
  assert.deepEqual(e.enemies.map(x => x.type).sort(), ['hildegard', 'm05-junggeselle', 'm05-junggeselle', 'm05-junggeselle', 'm05-junggeselle', 'stefan']);
  assert.ok(start('m05-maibaum', 0).enemies.some(x => x.type === 'viktor'), 'Variante 1: Viktor hält Wache');
  assert.equal(e.enemies.filter(x => x.state === 'sleep').length, 3);
});

test('m05-kundgebung: das Megafon hält im Takt fest, bei der Parole schaut die Menge weg, und alle müssen ins Foyer', () => {
  // Megafon: 9 s aus, 6 s an. Wer näher als 4 Kacheln steht, steht stramm
  const a1 = start('m05-kundgebung'), u = put(a1, 51, 9);
  let log = run(a1, 8900);
  assert.ok(!u.held && !log.zoneHit, 'Megafon ist in den ersten 9 s aus');
  log = run(a1, 400, log);
  assert.ok(u.held && log.zoneHit === 1, 'Megafon hält fest');
  assert.equal(a1.legend.g.zone.text, 'ARBEIT IST TRAINING!');
  const fern = start('m05-kundgebung'), f = put(fern, 44, 8);
  run(fern, 12_000);
  assert.ok(!f.held, 'weiter als 4 Kacheln weg passiert nichts');
  // Takt: bei der Parole (Sekunde 9 bis 15) sehen die Demonstranten nichts, danach wieder alles
  const b = start('m05-kundgebung'), demo = b.enemies[1];
  run(b, 9200);
  const v = put(b, 12, 12, 0, false);
  log = run(b, 5000);
  assert.ok(demo.away && !log.talk, 'während der Parole schaut die Menge zur Bühne');
  log = run(b, 6000, log);
  assert.ok(log.talk >= 1 && v, 'nach der Parole wird man festgequatscht');
  // Ziel: einer im Foyer reicht nicht
  const c = start('m05-kundgebung');
  assert.equal(c.units.length, 2);
  put(c, 56, 10, 0); tick(c, T, []);
  assert.equal(c.over, false);
  put(c, 57, 12, 1); tick(c, T, []);
  assert.deepEqual([c.result, c.reason], ['success', 'goal']);
  // drei Eingänge führen ins Foyer
  assert.equal(c.doors.length, 3);
});

test('m05-muttertag: vier Rüther, Dielen wecken Hildegard, und was sie abnimmt, liegt wieder an seiner Quelle', () => {
  const a1 = start('m05-muttertag'), u = put(a1, 19, 12);
  assert.deepEqual(a1.units.map(x => x.id), ['christian', 'micha', 'ramona', 'viktor']);
  assert.equal(a1.objective.total, 7);
  let steps = 0;
  for (const x of [20, 21, 22, 21, 20, 21]) { if (a1.over) break; u.x = x + 0.5; u.y = 11.5; steps++; tick(a1, T, []); }
  assert.deepEqual([a1.result, a1.reason, steps], ['fail', 'wake', 5]);
  assert.match(a1.mission.texts.wake, /Junge, komm mal her/);
  // Variante 2: Hildegard ist wach und räumt weg, was man trägt. Das Duschgel steht wieder im Schrank, die PS3 liegt wieder in ihrer Kiste
  const b = start('m05-muttertag', 1), v = put(b, 30, 2), hilde = b.enemies[0];
  use(b, objs(b, 'g')[0], () => v.thing === 'duschgel');
  assert.equal(v.thing, 'duschgel');
  put(b, 35, 4, 0, false); Object.assign(hilde, { x: 36.5, y: 4.5, dir: Math.PI, path: [] });
  const log = run(b, 3000);
  assert.ok(log.talk >= 1 && v.thing === null, 'Hildegard nimmt das Duschgel ab');
  put(b, 30, 2);
  use(b, objs(b, 'g')[0], () => v.thing === 'duschgel');
  assert.equal(v.thing, 'duschgel', 'neu geholt');
  const c = start('m05-muttertag', 1), w = put(c, 22, 2), kiste = objs(c, 'x').find(o => o.content === 'hit'), h2 = c.enemies[0];
  use(c, kiste, () => w.thing === 'ps3');
  put(c, 35, 4, 0, false); Object.assign(h2, { x: 36.5, y: 4.5, dir: Math.PI, path: [] });
  run(c, 3000);
  assert.equal(w.thing, null);
  put(c, 22, 2);
  use(c, kiste, () => w.thing === 'ps3');
  assert.equal(w.thing, 'ps3', 'die PS3 liegt wieder in der Kiste');
  // jedes Geschenk gehört an seinen Platz: die PS3 passt nicht in die Vase
  put(c, 30, 21);
  assert.equal(use(c, objs(c, 'v')[0], () => false, {}, 1500).why, 'needs');
});

test('m05-panne: was das Ordnungsamt abnimmt, liegt wieder an der Quelle; Festquatschen kostet nur Zeit, niemand wirft Micha zurück', () => {
  const st = start('m05-panne', 1), u = put(st, 9, 7), amt = st.enemies[0], kiste = objs(st, 'x').find(o => o.content === 'hit'), bank = objs(st, 'w')[0];
  assert.equal(amt.type, 'ordnungsamt');
  put(st, kiste.x, kiste.y + 1);
  use(st, kiste, () => u.thing === 'ps3');
  assert.deepEqual(['hit', 'trap'].map(c => objs(st, 'x').filter(o => o.content === c).length).concat(objs(st, 'x').length), [1, 1, 4], 'vier Kisten: eine PS3, höchstens eine Falle');
  put(st, 43, 10);
  use(st, bank, () => u.thing === 'teile');
  assert.equal(u.thing, 'teile');
  // Kontrolle: Teile weg, die Werkbank gibt sie ohne neue PS3 wieder her
  put(st, 20, 10, 0, false); Object.assign(amt, { x: 18.5, y: 10.5, dir: 0, path: [], state: 'patrol' });
  const log = run(st, 3000);
  assert.ok(log.talk >= 1 && u.thing === null && bank.free, 'abgenommen');
  put(st, 43, 10);
  use(st, bank, () => u.thing === 'teile');
  assert.equal(u.thing, 'teile');
  // beide Reparaturen
  put(st, 6, 13); use(st, objs(st, 'a')[0], () => st.objective.done === 1);
  put(st, 33, 23); use(st, objs(st, 'c')[0], () => u.thing === 'controller');
  put(st, 6, 17); use(st, objs(st, 'r')[0], () => st.over);
  assert.deepEqual([st.result, st.objective.done], ['success', 2]);
  // Reden kostet nur Zeit: auch nach vielen Gesprächen steht Micha nicht wieder am Wagen
  const b = start('m05-panne'), v = b.units[0], l2 = {};
  for (let k = 0; k < 400; k++) { if (!v.held && k % 20 === 0) put(b, 10, 6, 0, false); for (const e of tick(b, T * 10, [])) l2[e.type] = (l2[e.type] || 0) + 1; }
  assert.ok(l2.talk >= 4 && !b.thrown && !b.over, `${l2.talk} Gespräche, ${b.thrown} Mal zurück`);
});

test('m05-rennen: Bollerwagen als Fahrzeug, drei Stempel und die Ziellinie; trödelt man, gewinnt der Junggesellenverein', () => {
  const zeiten = [];
  for (const vi of [0, 1]) {
    const st = start('m05-rennen', vi), wagen = st.enemies[0];
    assert.equal(wagen.type, 'm05-rennwagen');
    assert.equal(st.objective.total, 4);
    const log = run(st, 120_000);
    assert.deepEqual([st.result, st.reason], ['fail', 'race']);
    assert.ok(st.time > 45_000 && st.time < 80_000, `Variante ${vi}: der Verein braucht ${st.time} ms`);
    assert.match(st.mission.texts.race, /Junggesellenverein/);
    zeiten.push(`${Math.round(st.time / 1000)} s${log.runnerHeld ? `, ${log.runnerHeld}× aufgehalten` : ''}`);
  }
  console.log(`  m05-rennen: der Wagen der Junggesellen ist nach ${zeiten.join(' / ')} im Ziel`);
  // Fahrzeug: 1,3-faches Tempo (3 Kacheln/s zu Fuß)
  const a1 = start('m05-rennen'), u = put(a1, 8, 20);
  run(a1, 2000, {}, [{ type: 'move', unit: 0, to: { x: 30.5, y: 20.5 } }]);
  assert.ok(Math.abs(u.x - 8.5 - 3 * 1.3 * 2) < 0.3, `nach 2 s bei ${u.x}`);
  assert.equal(a1.mission.vehicle.art, 'jahr/m05-mai/a/q-bollerwagen');
  // Stempel und Ziel in beliebiger Reihenfolge; das Ziel allein reicht nicht
  const b = start('m05-rennen');
  put(b, 61, 11); use(b, objs(b, 'z')[0], () => b.objective.done === 1);
  assert.equal(b.over, false);
  for (const [i, [x, y]] of [[19, 2], [33, 20], [47, 11]].entries()) { put(b, x, y); use(b, objs(b, 's')[i], () => b.objective.done === i + 2); }
  assert.deepEqual([b.result, b.objective.done], ['success', 4]);
  // Zeitraum fürs Quest-Rennen zu zweit: ab Pfingstsonntag bis Monatsende
  assert.deepEqual(M['m05-rennen'].race, { from: EV.missions['m05-rennen'].from, to: '2027-05-31' });
});

test('m05-leergut: drei Säcke in den Automaten, die vierzigste Dose nimmt er nicht; der Sack klappert; kurz vor Ladenschluss läuft die Zeit', () => {
  const st = start('m05-leergut'), u = put(st, 41, 4), auto = objs(st, 'a')[0];
  assert.equal(st.objective.total, 4);
  assert.equal(use(st, auto, () => false, {}, 1500).why, 'needs', 'ohne Sack nimmt der Automat nichts');
  for (let k = 1; k <= 3; k++) {
    put(st, 6, 25); use(st, objs(st, 'b')[0], () => u.thing === 'sack');
    put(st, 41, 4); use(st, auto, () => auto.count === k);
  }
  assert.deepEqual([auto.count, st.objective.done, st.over], [3, 3, false]);
  put(st, 6, 25); use(st, objs(st, 'b')[0], () => u.thing === 'sack');
  put(st, 41, 4);
  assert.equal(use(st, auto, () => false, {}, 1500).why, 'done', 'der Automat nimmt genau 39');
  // Dose 40: rechte Klappe lehnt ab, Kasse 1 zahlt aus
  const b = start('m05-leergut'), v = put(b, 7, 25);
  use(b, objs(b, 'v')[0], () => v.thing === 'dose40');
  put(b, 19, 24);
  assert.equal(use(b, objs(b, 'j')[0], () => false, {}, 1500).why, 'needs', 'die Kasse will erst die Ablehnung vom Automaten');
  put(b, 41, 8); use(b, objs(b, 'x')[0], () => v.thing === 'beule');
  assert.equal(b.legend.x.done, '„Gebinde nicht erkannt.“');
  put(b, 19, 24); use(b, objs(b, 'j')[0], () => b.objective.done === 1);
  assert.equal(b.objective.done, 1);
  // der Sack klappert: nach 1,5 s am Stück gibt es Lärm, und er macht langsam
  const c = start('m05-leergut'), w = put(c, 6, 25);
  use(c, objs(c, 'b')[0], () => w.thing === 'sack');
  put(c, 2, 18); w.thing = 'sack';
  const log = run(c, 4000, {}, [{ type: 'move', unit: 0, to: { x: 28.5, y: 18.5 } }]);
  assert.ok(log.noise >= 2, 'klappert');
  assert.ok(w.x - 2.5 < 3 * 0.9 * 4 + 0.2 && w.x - 2.5 > 7, `mit Sack langsam: ${w.x}`);
  // Variante 2: acht Minuten, dann ist Ladenschluss
  const d = start('m05-leergut', 1);
  assert.equal(d.timeLimit, 480_000);
  put(d, 3, 24);
  run(d, 481_000);
  assert.deepEqual([d.result, d.reason], ['fail', 'time']);
  assert.equal(start('m05-leergut', 0).timeLimit, null);
});

test('m05-herrentag: die Uhr läuft bis sechs, ein Anruf bringt Zeit; Megafon am Vordertor bzw. am Gartentor; acht Ziele für drei Herren', () => {
  const st = start('m05-herrentag');
  assert.deepEqual(st.units.map(u => u.id), ['christian', 'micha', 'viktor']);
  assert.deepEqual([st.objective.total, st.oven.ms, st.mission.strikes], [8, 360_000, undefined]);
  for (const u of st.units) u.immuneUntil = 1e9;
  run(st, 361_000);
  assert.deepEqual([st.result, st.reason], ['fail', 'burnt']);
  assert.match(st.mission.texts.burnt, /Sechs Uhr/);
  // Anruf: 40 s zurück (nie mehr als eine volle Uhr), jede Telefonzelle einmal
  const b = start('m05-herrentag'), u = put(b, 23, 11), tel = objs(b, 't');
  run(b, 100_000);
  const bis0 = b.oven.until;
  use(b, tel[0], () => tel[0].count === 1);
  assert.equal(b.oven.until, bis0 + 40_000);
  assert.equal(use(b, tel[0], () => false, {}, 1500).why, 'done');
  // Variante 2: Gewitter (alle sehen schlechter), kürzere Uhr, Stefan und das Megafon stehen am Gartentor hinten
  const c = start('m05-herrentag', 1);
  assert.deepEqual([c.oven.ms, c.mission.sight], [300_000, 0.75]);
  assert.deepEqual([objs(st, 'q')[0].x, objs(st, 'q')[0].y, objs(c, 'q')[0].x, objs(c, 'q')[0].y], [51, 9, 51, 29]);
  const v = put(c, 53, 28);
  const log = run(c, 8600);
  assert.ok(v.held && log.zoneHit >= 1, 'Megafon am Gartentor hält fest');
  // die Kette: Bollerwagen in die Garage, Blumen in die Vase, dreimal Hände waschen, drei Stühle
  const d = start('m05-herrentag'), w = put(d, 5, 19);
  d.enemies.length = 0; // nur die Kette, ohne Wachen
  use(d, objs(d, 'w')[0], () => w.thing === 'wagen');
  put(d, 62, 32); use(d, objs(d, 'g')[0], () => d.objective.done === 1);
  put(d, 27, 24); use(d, objs(d, 'f')[0], () => w.thing === 'blumen');
  put(d, 62, 22); use(d, objs(d, 'v')[0], () => d.objective.done === 2);
  // jeder wäscht seine eigenen Hände, einmal, und sitzt erst danach, auf genau einem Stuhl
  const hahn = objs(d, 'h')[0], stuhl = objs(d, 's');
  put(d, 60, 17); assert.equal(use(d, stuhl[0], () => false, {}, 1500).why, 'needs', 'ungewaschen setzt sich keiner');
  for (const i of [0, 1, 2]) { put(d, 68, 14, i); use(d, hahn, () => hahn.count === i + 1, {}, 60_000, i); }
  assert.equal(use(d, hahn, () => false, {}, 1500).why, 'needs', 'zweimal waschen gilt nicht');
  assert.equal(d.objective.done, 5);
  for (const [i, s] of stuhl.entries()) { put(d, s.x, s.y - 1, i); use(d, s, () => d.objective.done === 6 + i, {}, 60_000, i); }
  assert.deepEqual([d.result, d.reason, d.objective.done], ['success', 'goal', 8]);
});

// ---------- Schauplätze und Gegnertypen ----------
test('Mai A: vier Schauplätze mit eigenen Kachelmalern (malen innerhalb der Kachel, nur wo sie zuständig sind), acht Gegnertypen', async () => {
  const { hash } = await import('../../js/quest/draw.js');
  assert.deepEqual(Object.keys(a.themes), ['m05-dorf', 'm05-rhein', 'm05-markt', 'm05-haus']);
  assert.deepEqual(Object.keys(a.themeBg), ['m05-dorf', 'm05-rhein']);
  // Ersatz-Leinwand: zählt die Kunst-Pixel und prüft, dass nichts über die 16×16-Kachel hinausmalt
  let n = 0;
  const K = { hash, P: 2, TILE: 32, px(g, c, x, y, w = 1, h = 1) { assert.ok(/^#[0-9a-f]{6}$/i.test(c) && x >= 0 && y >= 0 && x + w <= 16 && y + h <= 16, `px ${c} ${x},${y} ${w}×${h}`); n++; } };
  const st = { w: 12, h: 12, tiles: Array(144).fill('.'), layout: { outdoor: [[0, 0, 5, 11]] } };
  st.tiles[5 * 12 + 3] = 'k';
  const mal = (thema, art, x, y) => { n = 0; const r = a.themes[thema].paint[art](null, THEMES[thema], st, x, y, K); return [r !== false, n > 0]; };
  for (let x = 0; x < 12; x++) for (let y = 0; y < 12; y++) {
    assert.deepEqual(mal('m05-dorf', 'cover', x, y), [true, true]);
    assert.deepEqual(mal('m05-dorf', 'floor', x, y), x === 3 && y === 5 ? [true, true] : [false, false], 'Kronkorken nur auf k');
    assert.deepEqual(mal('m05-rhein', 'cover', x, y), [true, true]);
    assert.deepEqual(mal('m05-markt', 'cover', x, y), [true, true]);
    for (const art of ['floor', 'wall', 'cover']) assert.deepEqual(mal('m05-haus', art, x, y), x <= 5 ? [true, true] : [false, false], `Garten nur in layout.outdoor (${art})`);
  }
  // der Garten der Muttertags-Karte ist als draußen gemeldet
  assert.deepEqual(M['m05-muttertag'].layouts[0].outdoor, [[0, 0, 8, 25]]);
  // Gegnertypen: gezeichnete Statisten mit eigenem Bild und Sprüchen; die Rüther stehen mit echtem Gesicht (face) auf den Karten
  assert.deepEqual(Object.keys(a.enemies).sort(), ['m05-demonstrant', 'm05-junggeselle', 'm05-kassiererin', 'm05-marktleiter', 'm05-radler', 'm05-rennwagen', 'm05-troedler', 'm05-vorsitz']);
  for (const [id, E] of Object.entries(a.enemies)) {
    assert.ok(E.sprite.startsWith('jahr/m05-mai/a/q-') && !E.face, id);
    if (id !== 'm05-rennwagen') assert.ok(E.opt.talks >= 2500 && E.lines.sus.length && E.lines.talk.length >= 3 && E.lines.calm.length, `${id}: Sprüche`);
  }
  const benutzt = new Set(a.missions.flatMap(m => m.layouts[0].variants.flatMap(V => V.enemies.map(e => e.type))));
  for (const id of Object.keys(a.enemies)) assert.ok(benutzt.has(id), `${id} steht auf keiner Karte`);
  // jede Mission hat einen Rüther mit echtem Gesicht als Hindernis (über beide Varianten gesehen)
  for (const m of a.missions) assert.ok(m.layouts[0].variants.some(V => V.enemies.some(e => ENEMY_TYPES[e.type].face)), `${m.id}: kein Rüther als Hindernis`);
});
