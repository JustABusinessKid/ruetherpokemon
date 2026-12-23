// Hagener Summer Splash, Agent A: je Mission und Variante ein Durchlauf mit der echten Engine bis zum Erfolg, dazu je Mission ein Test
// ihrer eigenen Mechanik (wie sie scheitert, was die Hindernisse tun). Die Bots schleichen nicht: Sie arbeiten ihre Aufgabe stur ab und
// lassen sich erwischen. Das liefert eine Obergrenze für die Spieldauer und zeigt, dass die Zeitgrenzen (Ramona, Stefan, Ordnungsamt)
// auch mit Fehlern zu schaffen sind. Nur „Nicht nass werden“ braucht einen Bot, der auf den Takt der Banden wartet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monat } from '../../js/jahr/index.js';
import { createQuest, tick } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { voraus } from '../../js/jahr/m07-splash/a/bau.js';
import { spieleNachAnzeige } from '../anzeige.mjs';
import { RUTSCHZEIT } from '../../js/jahr/m07-splash/a/splash.js';

const M = Object.fromEntries(monat('m07-splash').a.missions.map(m => [m.id, m]));
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function start(id, vi = 0, team = null, seed = 7) {
  const m = M[id], l = m.layouts[0];
  team = team || (m.solo ? [m.solo] : ['christian']);
  return createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[vi].id, mirror: false, seed }, team: team.map(t => makeFighter(RUETHER_BY_ID[t])), rng: rngOf(seed), maxUnits: m.units || 3 });
}
const T = 50, idle = u => !u.busy && !u.intent && !u.path.length && !u.held;
const objs = (st, ch) => st.objs.filter(o => o.ch === ch), obj = (st, ch) => objs(st, ch)[0];
const use = (o, unit = 0) => ({ type: 'interact', unit, obj: o.id });
const move = (x, y, unit = 0) => ({ type: 'move', unit, to: { x: x + 0.5, y: y + 0.5 } });
const naechstes = (u, list) => list.slice().sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y))[0];
const setze = (st, u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, tile: y * st.w + x, path: [], goal: null, intent: null });
// Ein Schritt mit Ereignis-Zählung; on(e) darf sofort mit Befehlen antworten
function schritt(st, cmds, log, on) {
  for (const e of tick(st, T, cmds)) { log[e.type] = (log[e.type] || 0) + 1; if (e.type === 'talk' && e.took) log.took = (log.took || 0) + 1; if (e.type === 'fail') log[`fail:${e.reason}`] = (log[`fail:${e.reason}`] || 0) + 1; on?.(e); }
}
// hirn(st, u) → Befehl | null: höchstens einmal je Sekunde und Einheit, nur wenn sie gerade nichts tut
function lauf(st, hirn, { maxMs = 600_000, on } = {}) {
  const last = st.units.map(() => -1e9), log = {};
  while (!st.over && st.time < maxMs) {
    const cmds = [];
    for (const u of st.units) if (idle(u) && st.time - last[u.i] >= 1000) { const c = hirn(st, u); if (c) { cmds.push(c); last[u.i] = st.time; } }
    schritt(st, cmds, log, on);
  }
  return log;
}
const warte = (st, ms, log = {}, cmds = []) => { for (let t = 0; t < ms && !st.over; t += T) schritt(st, t ? [] : cmds, log); return log; };
const bis = (st, cmd, ok, log = {}, maxMs = 120_000) => { const end = st.time + maxMs; let last = -1e9; while (!st.over && !ok() && st.time < end) { const g = idle(st.units[0]) && st.time - last >= 1000; if (g) last = st.time; schritt(st, g ? [cmd()] : [], log); } return ok(); };
const erfolg = (st, wo) => { assert.equal(st.result, 'success', `${wo}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s`); assert.ok(st.objective.done >= st.objective.min, wo); };
const zeile = (st, log) => `${Math.round(st.time / 1000)} s (${st.caught}× erwischt${st.thrown ? `, ${st.thrown}× zurück` : ''}${log.reset ? `, ${log.reset}× zugeparkt` : ''}${log.runnerHeld ? `, Wettläufer ${log.runnerHeld}× aufgehalten` : ''})`;
const SEEDS = [[0, 7], [0, 1], [1, 7], [1, 1]];

// ---------- 1 Die Rutsche ----------
function rutscheBot(st) {
  const anker = ['a', 'b', 'c', 'd'].map(c => obj(st, c)), g = obj(st, 'g'), v = obj(st, 'v'), h = obj(st, 'h');
  const besetzt = o => st.enemies.some(e => e.opt.blocker && e.state !== 'task' && Math.hypot(e.x - o.x - 0.5, e.y - o.y - 0.5) <= 1.6);
  return lauf(st, (_, u) => {
    // Micha holt zuerst das Halteverbot und vertreibt den Dauerparker, danach hilft er bei den Heringen
    if (u.i === 1 && !h.count) return u.thing === 'schild' ? use(h, 1) : u.thing ? null : use(v, 1);
    const offen = anker.filter(o => !o.count && !besetzt(o)), o = offen[u.i % Math.max(1, offen.length)];
    return !o ? null : o.free || u.thing === 'hering' ? use(o, u.i) : use(g, u.i);
  });
}
test('m07-rutsche: Hildegard und Micha machen alle vier Abschnitte fest, in beiden Varianten', () => {
  const out = [];
  for (const [vi, seed] of [...SEEDS, [0, 2], [1, 2]]) { const st = start('m07-rutsche', vi, ['hildegard', 'micha'], seed), log = rutscheBot(st); erfolg(st, `Rutsche ${vi}/${seed}`); assert.equal(st.objective.total, 4); out.push(zeile(st, log)); }
  console.log(`  m07-rutsche: ${out.join(' / ')}`);
});
test('m07-rutsche: der Nachbar parkt einen festen Abschnitt wieder zu (kein neuer Hering nötig), der Dauerparker besetzt seinen Abschnitt, bis ein Halteverbot hängt oder die Klingel ihn weglockt', () => {
  const st = start('m07-rutsche', 0, ['hildegard', 'micha']), u = st.units[0], a = obj(st, 'a'), b = obj(st, 'b'), log = {};
  assert.equal(st.units.length, 2);
  u.immuneUntil = 1e9; st.units[1].immuneUntil = 1e9;
  assert.ok(bis(st, () => use(obj(st, 'g')), () => u.thing === 'hering', log));
  assert.ok(bis(st, () => use(a), () => a.count === 1, log));
  assert.equal(st.objective.done, 1);
  warte(st, 90_000, log);   // der Nachbar kommt auf seiner Runde zweimal vorbei
  assert.ok(log.reset >= 1 && a.count === 0 && a.free, 'zugeparkt, der Hering ist schon bezahlt');
  assert.equal(st.objective.done, 0, 'das Ziel zählt live');
  assert.ok(bis(st, () => use(a), () => a.count === 1, log), 'noch einmal Hand anlegen reicht');
  // Abschnitt 2 ist besetzt
  setze(st, u, 16, 20); u.thing = 'hering';
  warte(st, 300, log, [use(b)]);
  assert.equal(log['fail:occupied'], 1);
  // Klingel: der Dauerparker geht nachsehen, solange ist der Abschnitt frei
  const wascher = st.enemies.find(e => e.opt.blocker), klingel = objs(st, 'q').find(o => o.x === 23);
  const m = st.units[1]; setze(st, m, 22, 16);
  warte(st, 9000, log, [use(klingel, 1)]);
  assert.equal(log.bang, 1);
  assert.ok(Math.hypot(wascher.x - 18.5, wascher.y - 20.5) > 2, 'er hat seinen Platz verlassen');
  assert.ok(bis(st, () => use(b), () => b.count === 1, log, 8000), 'Abschnitt 2 ist frei');
  // Halteverbot: Schild vom Anhänger an den Laternenmast, der Dauerparker fährt weg und kommt nicht wieder
  const st2 = start('m07-rutsche', 0, ['hildegard', 'micha']), w2 = st2.enemies.find(e => e.opt.blocker), l2 = {};
  st2.units[0].immuneUntil = 1e9;
  assert.ok(bis(st2, () => use(obj(st2, 'v')), () => st2.units[0].thing === 'schild', l2));
  assert.ok(bis(st2, () => use(obj(st2, 'h')), () => obj(st2, 'h').count === 1, l2));
  warte(st2, 30_000, l2);
  assert.ok(w2.state === 'task' || w2.gone || Math.hypot(w2.x - 18.5, w2.y - 20.5) > 6, `Dauerparker ist weg (${w2.state})`);
});

// ---------- 2 Wasserpistolen-Sale ----------
function saleBot(st) {
  const kunden = ['a', 'b', 'c', 'd', 'e'].map(c => obj(st, c)), lager = objs(st, 'l');
  return lauf(st, (_, u) => { const o = kunden.find(k => !k.count); return !o ? null : u.thing === 'karton' ? use(o) : use(naechstes(u, lager)); });
}
test('m07-sale: Micha verkauft alle fünf Kartons (50 Wasserpistolen), bevor Ramona an der Kasse steht', () => {
  const out = [];
  for (const [vi, seed] of SEEDS) {
    const st = start('m07-sale', vi, null, seed), log = saleBot(st), R = st.enemies.find(e => e.type === 'm07-ramona');
    erfolg(st, `Sale ${vi}/${seed}`);
    assert.deepEqual([st.units[0].id, st.objective.total], ['micha', 5]);
    assert.ok(Math.hypot(R.x - 6.5, R.y - 3.5) > 2, 'und noch nicht an der Kasse');
    out.push(zeile(st, log));
  }
  console.log(`  m07-sale: ${out.join(' / ')}`);
});
test('m07-sale: ohne Verkauf kommt Ramona an und kauft alles (race); sind beide Durchgänge zu, braucht sie durchs Lager deutlich länger; die Durchsage lockt Leute zum Mikrofon', () => {
  const ankunft = (vi, zu) => {
    const st = start('m07-sale', vi), u = st.units[0], log = {}; u.immuneUntil = 1e9;
    if (zu) for (const d of st.doors) assert.ok(bis(st, () => ({ type: 'door', unit: 0, door: d.id }), () => d.closed, log, 30_000), 'Tür geht zu');
    let text = '';
    while (!st.over && st.time < 400_000) schritt(st, [], log, e => { if (e.type === 'end') text = e.text; });
    assert.deepEqual([st.result, st.reason], ['fail', 'race']);
    assert.match(text, /Unlimited Credits/);
    if (!zu) assert.ok(log.runnerHeld >= 1, 'Ramona ist unterwegs aufgehalten worden');
    return st.time;
  };
  for (const vi of [0, 1]) {
    const offen = ankunft(vi, false), zu = ankunft(vi, true);
    assert.ok(offen > 155_000 && offen < 195_000, `Variante ${vi}: Ramona braucht ${offen} ms`);
    assert.ok(zu > offen + 10_000, `Variante ${vi}: mit geschlossenen Türen später (${zu} statt ${offen})`);
  }
  // auch Micha muss bei geschlossenen Türen durchs Lager, kann sie aber wieder öffnen
  const st = start('m07-sale'), u = st.units[0], log = {}; u.immuneUntil = 1e9;
  assert.equal(st.doors.length, 2);
  for (const d of st.doors) assert.ok(bis(st, () => ({ type: 'door', unit: 0, door: d.id }), () => d.closed, log, 30_000));
  const e = obj(st, 'e'); u.thing = 'karton';
  warte(st, 1000, log, [use(e)]);
  assert.ok(u.path.length > 45, `der Weg führt durchs Lager (${u.path.length} Kacheln)`);
  warte(st, 500, log, [{ type: 'stop', unit: 0 }]);
  assert.ok(bis(st, () => ({ type: 'door', unit: 0, door: st.doors[0].id }), () => !st.doors[0].closed, log, 30_000));
  warte(st, 1000, log, [use(e)]);
  assert.ok(u.path.length < 30, 'nach dem Öffnen geht es direkt');
  assert.ok(bis(st, () => use(e), () => e.count === 1, log, 40_000));
  // Durchsage: wer in Hörweite ist, geht zum Mikrofon
  const d = start('m07-sale'), m = d.units[0], mik = objs(d, 'm').find(o => o.x === 2), l2 = {}; m.immuneUntil = 1e9;
  setze(d, m, 3, 7);
  warte(d, 4000, l2, [use(mik)]);
  assert.equal(l2.bang, 1);
  assert.ok(d.enemies.some(x => x.state === 'distracted'), 'jemand geht nachsehen');
});

// ---------- 3 Nicht nass werden ----------
// Route: [x, y] oder [x, y, Zeichen der Bande, Kacheln durch ihren Kreis]: Vor einer Bande wartet Viktor, bis frisch gepumpt wird.
const ROUTE = [
  [[8, 46], [8, 43], [18, 43], [24, 43, '2', 6], [34, 43], [34, 35], [34, 29, '4', 6], [37, 27], [44, 22], [44, 21], [50, 21, '7', 6], [60, 21], [60, 13], [64, 9, '9', 4], [66, 6]],
  [[5, 44], [11, 44, '0', 6], [21, 43], [21, 35], [21, 29, '2', 6], [21, 21], [29, 20], [29, 11], [44, 10], [50, 10, '7', 6], [60, 10], [64, 9], [66, 6]],
];
function nassBot(st, route) {
  const u = st.units[0], log = {}; let i = 0, last = -1e9;
  const frei = (ch, len) => { const Z = st.legend[ch].zone, ph = (st.time + (Z.offset || 0)) % (Z.a + Z.b); return ph < Z.a && Z.a - ph >= len / 2.6 * 1000 + 400; };
  while (!st.over && st.time < 600_000 && i < route.length) {
    const [x, y, ch, len] = route[i], cmds = [];
    if (Math.floor(u.x) === x && Math.floor(u.y) === y && !u.path.length) { i++; continue; }
    if (idle(u) && st.time - last >= 300 && (!ch || frei(ch, len))) { cmds.push(move(x, y)); last = st.time; }
    schritt(st, cmds, log);
  }
  warte(st, 2000, log);
  return log;
}
test('m07-nass: Viktor kommt trocken vom Bahnhof zum PC Sale, in beiden Varianten', () => {
  const out = [];
  for (const [vi, seed] of SEEDS) {
    const st = start('m07-nass', vi, null, seed), log = nassBot(st, ROUTE[vi]);
    erfolg(st, `Nass ${vi}/${seed}`);
    assert.equal(st.units[0].id, 'viktor');
    assert.ok(st.meter < 1 && log.zone > 10, 'die Banden haben die ganze Zeit im Takt gespritzt');
    out.push(`${zeile(st, log)} nass ${Math.round(st.meter * 100)} %`);
  }
  console.log(`  m07-nass: ${out.join(' / ')}`);
});
test('m07-nass: im Kreis einer Bande füllt sich die Nass-Leiste nur, solange gespritzt wird; voll = gescheitert mit eigenem Text; die Leiste trocknet', () => {
  const st = start('m07-nass'), u = st.units[0], b = obj(st, '0'), Z = st.legend['0'].zone;
  assert.deepEqual([b.x, b.y, Z.offset, st.objs.filter(o => st.legend[o.ch]?.zone?.r === 2.4).length], [8, 32, 0, 10]);
  setze(st, u, 8, 34); u.immuneUntil = 1e9;
  warte(st, Z.a - 100);
  assert.equal(st.meter, 0, 'beim Pumpen bleibt er trocken');
  warte(st, 1000);
  assert.ok(st.meter > 0.15 && st.meter < 0.3, `eine Sekunde Strahl: ${st.meter}`);
  setze(st, u, 8, 38);
  const nass = st.meter; warte(st, 10_000);
  assert.ok(st.meter < nass && st.meter > nass - 0.25, 'trocknet langsam');
  setze(st, u, 8, 34);
  let ende = null; while (!st.over) for (const e of tick(st, T, [])) if (e.type === 'end') ende = e;
  assert.deepEqual([ende.result, ende.reason], ['fail', 'meter']);
  assert.match(ende.text, /Klatschnass/);
  // der Rasensprenger im Volkspark ebenso, nur schwächer
  const p = start('m07-nass'), s = obj(p, 's'); setze(p, p.units[0], s.x + 1, s.y); p.units[0].immuneUntil = 1e9;
  warte(p, 7000);
  assert.ok(p.meter > 0.5 && p.meter < 1 && !p.over);
});
test('m07-nass: ein Treffer hält kurz auf und macht etwas nass, wirft aber nie zurück und lässt nie allein scheitern; unter dem Dach trocknet Viktor ab; der Verfolger kommt erst nach seiner Startzeit', () => {
  const st = start('m07-nass'), u = st.units[0], halt = objs(st, 'u').find(o => o.x === 14), log = {};
  const jaeger = st.enemies.filter(e => e.opt.stalks);
  assert.deepEqual(jaeger.map(e => e.opt.start), [45_000]);
  warte(st, 44_000, log);
  assert.deepEqual(jaeger.map(e => [e.x, e.y]), [[3.5, 44.5]], 'vor der Startzeit steht er');
  // Viktor bleibt auf dem Schulhof stehen, mitten auf der Runde eines Kindes
  setze(st, u, 14, 36);
  while (!st.over && st.caught < 8 && st.time < 400_000) schritt(st, [], log);
  assert.ok(st.caught === 8 && !st.over && st.thrown === 0 && !st.mission.strikes);
  assert.ok(Math.hypot(u.x - 14.5, u.y - 36.5) < 0.1, 'er steht noch, wo er stand');
  assert.ok(st.meter > 0.2 && st.meter <= 0.9, `nass ${st.meter}`);
  u.immuneUntil = 1e9;
  assert.ok(bis(st, () => use(halt), () => halt.count === 1, log, 20_000));
  assert.ok(st.meter < 0.01, 'trocken');
});
test('m07-nass: Wer an jedem Kreis wartet, solange es oben steht, bleibt fast trocken', () => {
  const m = M['m07-nass'], tu = max => st => { max.v = Math.max(max.v, st.meter); const u = st.units[0], v = voraus(st); return /warten/.test(m.regie.auftrag(st)) && Math.hypot(v.o.x + 0.5 - u.x, v.o.y + 0.5 - u.y) < 3.6 ? { type: 'stop', unit: 0 } : null; };
  for (const variante of [0, 1]) for (const seed of [1, 2, 3]) { const max = { v: 0 }, { st } = spieleNachAnzeige(m, { seed, variante, tu: tu(max) }); assert.equal(st.result, 'success'); assert.ok(max.v < 0.75 && st.time < 120_000, `${variante}/${seed}: nass ${max.v}, ${st.time} ms`); }
});

// ---------- 4 Die Bierdusche ----------
function bierBot(st, zuLange = false) {
  const u = st.units[0], x = obj(st, 'x'), quellen = ['u', 'q', 'v'].map(c => obj(st, c)), log = {}; let last = -1e9;
  while (!st.over && st.time < 600_000 && !(zuLange && log.bang)) {
    const cmds = [];
    if (idle(u) && st.time - last >= 1000) { last = st.time; cmds.push(u.thing === 'bier' ? use(x) : use(naechstes(u, quellen.filter(o => !o.done)))); }
    let weg = false;
    schritt(st, cmds, log, e => { if (e.type === 'holdReady') weg = true; });
    if (weg && !zuLange) schritt(st, [move(x.x, x.y + 2)], log);   // Druck steht: sofort weg, dann zählt es
  }
  return log;
}
test('m07-bierdusche: Christian füllt sieben Zehnerpacks (70 Dosen) in die Schaumkanone, obwohl Hildegard ihm Bier abnimmt', () => {
  const out = []; let abgenommen = 0;
  for (const [vi, seed] of SEEDS) {
    const st = start('m07-bierdusche', vi, null, seed), log = bierBot(st);
    erfolg(st, `Bierdusche ${vi}/${seed}`);
    assert.deepEqual([st.units[0].id, st.objective.total, obj(st, 'x').count, log.holdReady >= 7], ['christian', 7, 7, true]);
    abgenommen += log.took || 0;
    out.push(`${zeile(st, log)} ${log.took || 0}× Bier weg`);
  }
  assert.ok(abgenommen >= 3, 'Hildegard hat Bier abgenommen');
  console.log(`  m07-bierdusche: ${out.join(' / ')}`);
});
test('m07-bierdusche: wer an der Kanone zu lange pumpt, dem fliegt das Pack um die Ohren (zählt nicht, Bier weg, alle hören es)', () => {
  const st = start('m07-bierdusche'), u = st.units[0], x = obj(st, 'x');
  u.immuneUntil = 1e9;
  const log = bierBot(st, true);
  assert.equal(log.bang, 1);
  assert.deepEqual([x.count, u.thing, st.objective.done], [0, null, 0]);
  assert.ok(st.enemies.some(e => e.state === 'distracted'), 'jemand geht nachsehen');
  assert.equal(st.legend.x.hold.text, 'ÜBERDRUCK!');
  // Hildegard nimmt ab, was er trägt; das Pack liegt danach wieder an seiner Quelle (die ist unerschöpflich)
  const b = start('m07-bierdusche'), h = b.enemies.find(e => e.type === 'hildegard'), l = {};
  assert.ok(h.opt.confiscate && !h.opt.always, 'ohne Bier lässt sie ihn in Ruhe');
  assert.ok(bis(b, () => use(obj(b, 'u')), () => b.units[0].thing === 'bier', l));
  setze(b, b.units[0], 24, 14);   // auf der Terrasse, vor ihrer Nase
  warte(b, 8000, l);
  assert.ok(l.took >= 1 && b.units[0].thing === null, 'das Bier ist weg');
  assert.equal(b.thrown, 0);
});

// ---------- 5 Aqua-Kieser ----------
function aquaBot(st) {
  const boote = ['a', 'b', 'c', 'd'].map(c => obj(st, c)), kaesten = objs(st, 's'), brot = obj(st, 'q'), futter = obj(st, 'h');
  return lauf(st, (_, u) => {
    if (!futter.count) return u.thing === 'brot' ? use(futter) : use(brot);                       // erst den Schwan wegfüttern
    if (u.thing !== 'schluessel') { const k = kaesten.find(o => !o.open); return k ? use(k) : null; } // dann einen Schlüssel suchen
    const o = boote.find(b => !b.count); return o ? use(o) : null;
  });
}
test('m07-aqua: alle vier Tretboote sind los, bevor Stefan an der Anmeldung steht', () => {
  const out = [];
  for (const [vi, seed] of [...SEEDS, [0, 2], [1, 2]]) {
    const st = start('m07-aqua', vi, ['christian'], seed), log = aquaBot(st), S = st.enemies.find(e => e.type === 'm07-stefan');
    erfolg(st, `Aqua ${vi}/${seed}`);
    assert.equal(st.objective.total, 4);
    assert.ok(Math.hypot(S.x - 22.5, S.y - 9.5) > 1.5, 'Stefan ist noch unterwegs');
    out.push(zeile(st, log));
  }
  console.log(`  m07-aqua: ${out.join(' / ')}`);
});
test('m07-aqua: der Schwan besetzt sein Boot, bis er gefüttert ist; geworfenes Brot lenkt nur kurz ab; ohne Boote belegt Stefan sie (race)', () => {
  const st = start('m07-aqua', 0, ['christian', 'micha']), [c, m] = st.units, d = obj(st, 'd'), schwan = st.enemies.find(e => e.type === 'm07-schwan'), log = {};
  c.immuneUntil = m.immuneUntil = 1e9;
  c.thing = 'schluessel'; setze(st, c, 31, 22);
  warte(st, 300, log, [use(d)]);
  assert.equal(log['fail:occupied'], 1, 'besetzt');
  // Brot werfen: der Schwan geht hin, das Boot ist kurz frei
  m.thing = 'brot'; setze(st, m, 30, 17);
  warte(st, 3000, log, [{ type: 'throw', unit: 1, to: { x: 28.5, y: 16.5 } }]);
  assert.equal(log.throw, 1);
  assert.ok(Math.hypot(schwan.x - 31.5, schwan.y - 20.5) > 1.6, 'der Schwan ist dem Brot nach');
  assert.ok(bis(st, () => use(d), () => d.count === 1, log, 8000), 'Boot 4 ist los');
  assert.equal(c.thing, 'schluessel', 'der Schlüssel bleibt in der Hand');
  // Futterstelle: der Schwan zieht ganz ab
  const st2 = start('m07-aqua', 1), u = st2.units[0], s2 = st2.enemies.find(e => e.type === 'm07-schwan'), l2 = {};
  u.immuneUntil = 1e9; u.thing = 'brot'; setze(st2, u, 24, 16);
  warte(st2, 25_000, l2, [use(obj(st2, 'h'))]);
  assert.equal(obj(st2, 'h').count, 1);
  assert.ok(Math.hypot(s2.x - 12.5, s2.y - 20.5) > 5, 'der Schwan ist vom Steg weg');
  // niemand tut etwas: Stefan kommt an
  const st3 = start('m07-aqua', 0); let ende = null;
  while (!st3.over && st3.time < 400_000) for (const e of tick(st3, T, [])) if (e.type === 'end') ende = e;
  assert.deepEqual([ende.result, ende.reason], ['fail', 'race']);
  assert.match(ende.text, /Kollektiv/);
  assert.ok(st3.time > 165_000 && st3.time < 205_000, `Stefan braucht ${st3.time} ms`);
});

test('m07-aqua: Wer zuerst den Schlüssel hat, sitzt nicht fest: Fürs Brot hängt er zurück in seinen Kasten und ist dort wieder zu holen', () => {
  const st = start('m07-aqua'), u = st.units[0], log = {}; u.immuneUntil = 1e9;
  const s = objs(st, 's').find(o => o.content === 'hit');
  assert.ok(bis(st, () => use(s), () => u.thing === 'schluessel', log));
  assert.ok(bis(st, () => use(obj(st, 'q')), () => u.thing === 'brot', log));
  assert.equal(s.done, false, 'der Kasten ist wieder antippbar (js/quest/tippen.js)');
  assert.ok(bis(st, () => use(obj(st, 'h')), () => u.thing === null, log));
  assert.ok(bis(st, () => use(s), () => u.thing === 'schluessel', log));
});

// ---------- 6 Tretboot-Rennen ----------
function bootBot(st) {
  const bojen = objs(st, 'o');
  return lauf(st, (_, u) => { const frei = bojen.filter(o => !o.count); return frei.length ? use(naechstes(u, frei)) : null; });
}
test('m07-tretboot: alle zehn Bojen sind angefahren, bevor Stefan im Schwanenboot am Zielufer ist', () => {
  const out = [];
  for (const [vi, seed, wer] of [[0, 7, 'christian'], [0, 1, 'viktor'], [1, 7, 'hildegard'], [1, 1, 'viktor']]) {
    const st = start('m07-tretboot', vi, [wer], seed), log = bootBot(st), S = st.enemies.find(e => e.type === 'm07-stefan-boot');
    erfolg(st, `Tretboot ${vi}/${seed}`);
    assert.equal(st.objective.total, 10);
    assert.ok(Math.hypot(S.x - 64.5, S.y - 38.5) > 3, 'Stefan ist noch auf dem See');
    out.push(`${wer} ${zeile(st, log)}`);
  }
  console.log(`  m07-tretboot: ${out.join(' / ')}`);
});
test('m07-tretboot: ein Boot je Spieler, es fährt über Wasser; Algen und Fontäne halten fest; ohne Bojen gewinnt Stefan (race)', () => {
  const st = start('m07-tretboot', 0, ['christian', 'micha', 'ramona']), u = st.units[0], log = {};
  assert.equal(st.units.length, 1, 'mission.units: 1');
  assert.equal(M['m07-tretboot'].vehicle.water, true);
  u.immuneUntil = 1e9;
  warte(st, 6000, log, [move(20, 38)]);
  assert.ok(u.x > 19 && st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] === 'W', 'mitten auf dem See');
  const alge = objs(st, 'a')[0]; setze(st, u, alge.x + 1, alge.y);
  warte(st, 300, log);
  assert.ok(log.zoneHit === 1 && u.held, 'in den Algen');
  const f = objs(st, 'f')[0], Z = st.legend.f.zone; setze(st, u, f.x + 1, f.y + 1);
  warte(st, Z.a + 500, log);
  assert.ok(log.zoneHit >= 2, 'die Fontäne hat ihn erwischt');
  const st2 = start('m07-tretboot', 1); let ende = null;
  while (!st2.over && st2.time < 400_000) for (const e of tick(st2, T, [])) if (e.type === 'end') ende = e;
  assert.deepEqual([ende.result, ende.reason], ['fail', 'race']);
  assert.match(ende.text, /Treten ist auch Kieser/);
  assert.ok(st2.time > 100_000 && st2.time < 150_000, `Stefan braucht ${st2.time} ms`);
});

// ---------- 7 Der große Splash ----------
function splashBot(st) {
  const paar = [['o', 'a', 'ordner'], ['q', 'b', 'kaffee'], ['z', 'c', 'zollstock']].map(([s, t, thing]) => ({ src: obj(st, s), dst: obj(st, t), thing }));
  let knapp = Infinity;
  const log = lauf(st, (_, u) => {
    knapp = Math.min(knapp, st.oven.until - st.time);
    const hat = paar.find(p => p.thing === u.thing);
    if (hat) return hat.dst.cdUntil > st.time ? null : use(hat.dst, u.i);
    // allein reihum zu der Stelle, die als Nächste wieder Zeit hat; im Team hat jeder seine eigene
    return use((st.units.length === 1 ? paar.slice().sort((p, q) => p.dst.cdUntil - q.dst.cdUntil)[0] : paar[u.i % 3]).src, u.i);
  });
  return { log, knapp };
}
test('m07-splash: die Rüther halten das Ordnungsamt hin, bis Hildegard unten angekommen ist (allein, zu zweit, zu viert)', () => {
  const out = [];
  for (const [vi, team] of [[0, ['christian']], [0, ['viktor']], [1, ['micha']], [1, ['ramona', 'viktor']], [0, ['christian', 'micha', 'ramona', 'viktor']]]) {
    const st = start('m07-splash', vi, team), { log, knapp } = splashBot(st), H = st.enemies.find(e => e.type === 'm07-rutscherin');
    erfolg(st, `Splash ${vi}/${team}`);
    assert.equal(st.units.length, team.length);
    assert.ok(Math.abs(st.time - RUTSCHZEIT) <= 100, 'Ende genau nach der Rutschzeit');
    assert.ok(H.y >= 43.5, `Hildegard ist unten angekommen (y ${H.y})`);
    assert.ok(log.use >= 8 && knapp > 0);
    out.push(`${team.length} Rüther: ${st.caught}× erwischt, ${log.took || 0}× abgenommen, knappste Geduld ${Math.round(knapp / 1000)} s`);
  }
  console.log(`  m07-splash: ${out.join(' / ')}`);
});
test('m07-splash: ohne Lieferungen sperrt das Ordnungsamt nach 60 s ab; eine Lieferung bringt Zeit zurück, die Stelle braucht danach eine Pause; Hildegard rutscht, ohne jemanden zu sehen', () => {
  const st = start('m07-splash'); let ende = null;
  while (!st.over) for (const e of tick(st, T, [])) if (e.type === 'end') ende = e;
  assert.deepEqual([ende.result, ende.reason], ['fail', 'burnt']);
  assert.match(ende.text, /Flatterband/);
  assert.ok(st.time >= 59_900 && st.time <= 60_200);
  const b = start('m07-splash'), u = b.units[0], a = obj(b, 'a'), log = {};
  u.immuneUntil = 1e9; u.thing = 'ordner'; setze(b, u, 8, 21);
  warte(b, 30_000, log);
  const vorher = b.oven.until;
  assert.ok(bis(b, () => use(a), () => a.count === 1, log, 6000));
  assert.equal(b.oven.until, vorher + 28_000, 'plus 28 s');
  assert.ok(a.cdUntil > b.time + 15_000, 'die Sachbearbeiterin blättert jetzt erst mal');
  u.thing = 'ordner';
  warte(b, 300, log, [use(a)]);
  assert.equal(log['fail:wait'], 1);
  // fünf Rüther gibt es nicht: Hildegard rutscht selbst, höchstens vier spielen
  const v = start('m07-splash', 0, ['christian', 'micha', 'ramona', 'viktor', 'hildegard']);
  assert.equal(v.units.length, 4);
  const H = v.enemies.find(e => e.type === 'm07-rutscherin'), y0 = H.y;
  v.units.forEach(x => { x.immuneUntil = 1e9; });
  setze(v, v.units[0], 14, 8);   // direkt vor ihr auf der Plane
  warte(v, 20_000);
  assert.ok(H.y > y0 + 4 && H.y < y0 + 7 && H.state === 'patrol', 'sie rutscht gleichmäßig weiter');
  assert.equal(v.caught, 0);
});
