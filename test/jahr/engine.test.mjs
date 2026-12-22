// Jahresplan 2027: die neuen, datengesteuerten Mechaniken der Quest-Engine (js/quest/engine.js, Abschnitt „Jahr 2027“).
// Je Mechanik eine kleine Testkarte im alten Format (map/variants direkt an der Mission), wie test/v18-engine.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick, questSummary, questSnapshot, applyQuestSnapshot, addEnemyTypes, ENEMY_TYPES, abilityTargets } from '../../js/quest/engine.js';
import { EVENT_ABILITIES } from '../../js/quest/abilities.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { seededRng } from '../../js/quests.js';

const F = id => makeFighter(RUETHER_BY_ID[id]);
function Q(map, enemies = [], { team = ['christian'], ...opts } = {}) {
  const mission = { id: 'test', name: 'Test', theme: 'haus', timeMs: null, gate: [1, 1], nofight: true,
    objective: { type: 'do', label: 'Test' }, texts: { success: 'ok', fail: 'nein' }, map, variants: [{ id: 'v', enemies }], ...opts };
  return createQuest({ mission, variant: 'v', team: team.map(x => (typeof x === 'string' ? F(x) : x)), rng: seededRng(1) });
}
function run(st, ms, cmds = []) { const ev = []; for (let t = 0; t < ms && !st.over; t += 50) ev.push(...tick(st, 50, t === 0 ? cmds : [])); return ev; }
const has = (ev, type, f = () => true) => ev.some(e => e.type === type && f(e));
const move = (unit, x, y) => ({ type: 'move', unit, to: { x: x + 0.5, y: y + 0.5 } });
const use = (unit, o) => ({ type: 'interact', unit, obj: o.id });
const objAt = (st, x, y) => st.objs.find(o => o.x === x && o.y === y);
const post = (e, x, y, deg) => Object.assign(e, { x: x + 0.5, y: y + 0.5, dir: deg * Math.PI / 180, path: [], goal: null, home: { x, y, wait: 0, dir: deg * Math.PI / 180 } });

// ---------- Feuer breitet sich aus, Brandbeschleuniger, Löschen ----------
const WALD = [
  '################',
  '#PP............#',
  '#..B.B.....B...#',
  '#..............#',
  '#..............#',
  '################',
];
test('Feuer: ein brennender Baum steckt nach spread ms die Bäume im Umkreis an, weiter entfernte nicht', () => {
  const st = Q(WALD, [], { objective: { type: 'ignite', label: 'Feuer' }, fire: { spread: 4000, r: 2.5 } });
  const ev = run(st, 12_000, [use(0, objAt(st, 3, 2))]);
  assert.ok(has(ev, 'ignite'));
  const sp = ev.find(e => e.type === 'fireSpread');
  assert.deepEqual({ obj: sp.obj, done: sp.done, total: sp.total }, { obj: objAt(st, 5, 2).id, done: 2, total: 3 });
  assert.equal(objAt(st, 11, 2).done, false, 'sechs Kacheln weiter springt nichts über');
  assert.equal(st.objective.done, 2);
  // ohne mission.fire bleibt es beim alten Verhalten: nur der angezündete Baum brennt
  const alt = Q(WALD, [], { objective: { type: 'ignite', label: 'Feuer' } });
  assert.equal(has(run(alt, 12_000, [use(0, objAt(alt, 3, 2))]), 'fireSpread'), false);
  assert.equal(alt.objective.done, 1);
});
test('Feuer: Christians Dosenbier neben einem brennenden Baum halbiert dessen Zeit (Brandbeschleuniger)', () => {
  const mk = () => Q(WALD, [], { objective: { type: 'ignite', label: 'Feuer' }, fire: { spread: 20_000, r: 2.5, boost: 0.25 } });
  const a = mk(); run(a, 4000, [use(0, objAt(a, 3, 2))]);
  const ev = run(a, 6000, [{ type: 'ability', unit: 0, ability: 'beer', target: { x: 3.5, y: 3.5 } }]);
  assert.ok(has(ev, 'fireBoost'), 'Dosenbier landet am Brandherd');
  assert.ok(has(ev, 'fireSpread'), '20 s × 0,25 = 5 s sind um');
  const b = mk();
  assert.equal(has(run(b, 10_000, [use(0, objAt(b, 3, 2))]), 'fireSpread'), false, 'ohne Dosenbier dauert es 20 s');
});
test('Feuer löschen: mit fire.douse macht ein Gegnertyp mit fire: true den Baum wieder aus, das Ziel zählt live', () => {
  const st = Q(WALD, [{ type: 'ranger', at: [8, 3], dir: 180 }], { objective: { type: 'ignite', label: 'Feuer' }, fire: { spread: 600_000, douse: true }, fines: false });
  run(st, 4000, [use(0, objAt(st, 3, 2))]);
  assert.equal(st.objective.done, 1);
  Object.assign(st.units[0], { x: 13.5, y: 4.5, path: [], goal: null, intent: null }); // aus dem Blick
  const ev = run(st, 30_000);
  assert.ok(has(ev, 'fireSpotted') && has(ev, 'doused'));
  assert.equal(objAt(st, 3, 2).done, false);
  assert.equal(st.objective.done, 0);
});

// ---------- Lichtkegel mit Batterie ----------
const HALLE = [
  '############',
  '#PP......b.#',
  '#..........#',
  '#..........#',
  '############',
];
test('Lichtkegel: Batterie läuft nur beim Gehen (move), leer = lightOut, ein Objekt mit light lädt nach', () => {
  const st = Q(HALLE, [], { light: { ms: 2000, r: 4, low: 1, move: true }, legend: { b: { name: 'Batterie', ms: 500, light: 1500, n: 2 } } });
  assert.equal(st.dark, true, 'light macht dunkel');
  run(st, 3000);
  assert.equal(st.light.left, 2000, 'wer steht, verbraucht nichts');
  const ev = run(st, 6000, [use(0, objAt(st, 9, 1))]);
  assert.ok(has(ev, 'lightOut'));
  assert.ok(has(ev, 'use', e => e.light === 1500));
  assert.deepEqual(questSummary(st).light, { left: 1500, used: 1 });
  const snap = JSON.parse(JSON.stringify(questSnapshot(st)));
  assert.deepEqual(snap.light, st.light, 'steht im Koop-Schnappschuss');
  const st2 = Q(HALLE, [], { light: { ms: 2000, r: 4 } });
  run(st2, 1000);
  assert.equal(st2.light.left, 1000, 'ohne move läuft sie immer');
});

// ---------- Zone im Takt: nass werden, Bewegungsmelder, festhalten ----------
const BAD = [
  '############',
  '#PP..s.....#',
  '#..........#',
  '#..........#',
  '############',
];
test('Zone mit meter: wer im Umkreis steht, solange sie an ist, füllt die Leiste; voll = gescheitert mit eigenem Text', () => {
  const st = Q(BAD, [], { meter: { label: 'Nass', decay: 0 }, texts: { success: 'ok', fail: 'nein', meter: 'Klatschnass.' }, legend: { s: { name: 'Rasensprenger', zone: { r: 2, a: 1000, b: 1000, meter: 0.5 }, n: 0 } } });
  Object.assign(st.units[0], { x: 4.5, y: 1.5 });
  const ev = run(st, 1900);
  assert.ok(has(ev, 'zone', e => e.on) && has(ev, 'zone', e => !e.on) === false);
  assert.ok(st.meter > 0.4 && st.meter < 0.5, `nur in der zweiten Sekunde: ${st.meter}`);
  const end = run(st, 6000).find(e => e.type === 'end');
  assert.deepEqual({ result: end.result, reason: end.reason, text: end.text }, { result: 'fail', reason: 'meter', text: 'Klatschnass.' });
  const fern = Q(BAD, [], { meter: { label: 'Nass' }, legend: { s: { name: 'Rasensprenger', zone: { r: 2, meter: 0.5 }, n: 0 } } });
  run(fern, 5000);
  assert.equal(fern.meter, 0, 'außerhalb des Umkreises bleibt man trocken');
  assert.equal(questSummary(fern).meter, 0);
});
test('Zone mit meter: die Leiste klingt ab (decay), ein benutztes Objekt schaltet seine Zone ab', () => {
  const st = Q(BAD, [], { meter: { label: 'Nass', decay: 0.1 }, legend: { s: { name: 'Hahn', ms: 500, quiet: true, zone: { r: 2, meter: 0.2 } } } });
  Object.assign(st.units[0], { x: 4.5, y: 1.5 });
  run(st, 1000);
  const nass = st.meter;
  assert.ok(nass > 0.05);
  const ev = run(st, 3000, [use(0, objAt(st, 5, 1))]);
  assert.ok(has(ev, 'zone', e => !e.on), 'abgedreht');
  assert.ok(st.meter < nass, 'trocknet wieder');
});
test('Zone als Bewegungsmelder: nur wer sich bewegt, löst aus; lockt Wachen im Umkreis an, mit Abklingzeit', () => {
  const st = Q(BAD, [{ type: 'security', at: [9, 3], dir: 0 }], { legend: { s: { name: 'Bewegungsmelder', zone: { r: 2, noise: 8, moving: true, text: 'PIEP!' }, n: 0 } } });
  Object.assign(st.units[0], { x: 4.5, y: 2.5 });
  assert.equal(has(run(st, 2000), 'zoneHit'), false, 'wer still steht, wird nicht bemerkt');
  const ev = run(st, 1500, [move(0, 3, 3)]);
  assert.equal(ev.filter(e => e.type === 'zoneHit').length, 1, 'einmal je Abklingzeit');
  assert.equal(ev.find(e => e.type === 'zoneHit').text, 'PIEP!');
  assert.notEqual(st.enemies[0].state, 'patrol', 'die Wache geht nachsehen');
});
test('Zone mit hold: hält die Einheit fest', () => {
  const st = Q(BAD, [], { legend: { s: { name: 'Kleber', zone: { r: 1.5, hold: 2000 }, n: 0 } } });
  Object.assign(st.units[0], { x: 4.5, y: 1.5 });
  run(st, 200);
  assert.equal(st.units[0].state, 'held');
  run(st, 2200);
  assert.notEqual(st.units[0].state, 'held');
});

// ---------- umgekehrte Flucht und Durchhalten ----------
const HOF = [
  '################',
  '#PP............#',
  '#..............#',
  '#..............#',
  '#..............#',
  '################',
];
test('umgekehrte Flucht: ein Gegner mit stalks läuft dem Rüther ohne Sicht nach und quatscht ihn fest, danach lässt er kurz locker', () => {
  const st = Q(HOF, [{ type: 'viktor', at: [13, 4], dir: 0, stalks: true, start: 1000, talks: 2000 }]);
  const e = st.enemies[0];
  assert.equal(e.state, 'stalk');
  run(st, 900);
  assert.equal(e.x, 13.5, 'vor start steht er');
  const ev = [];
  for (let t = 0; t < 12_000 && !ev.some(x => x.type === 'talk'); t += 50) ev.push(...tick(st, 50));
  const talk = ev.find(x => x.type === 'talk');
  assert.ok(talk && talk.unit === 0, 'er hat ihn erreicht, obwohl er in die andere Richtung schaute');
  run(st, 5500); // 2 s Gespräch, danach 4 s Ruhe
  assert.equal(st.caught, 1, 'nach dem Gespräch lässt er locker');
  run(st, 6000);
  assert.equal(st.caught, 2, 'dann ist er wieder da');
});
test('Durchhalten (survive): Erfolg, wenn die Zeit um ist; mit finish goal endet die Mission dann sofort', () => {
  const st = Q(HOF, [], { objective: { type: 'survive', ms: 3000, label: 'Durchhalten' }, finish: 'goal' });
  const ev = run(st, 5000);
  const end = ev.find(e => e.type === 'end');
  assert.deepEqual({ result: end.result, reason: end.reason }, { result: 'success', reason: 'goal' });
  assert.ok(st.time >= 3000 && st.time < 3200);
  // Jäger ohne nofight erwischt: Mission gescheitert
  const hart = Q(HOF, [{ type: 'security', at: [6, 1], dir: 180, stalks: true }], { nofight: false, objective: { type: 'survive', ms: 60_000, label: 'D' }, finish: 'goal' });
  const e2 = run(hart, 10_000).find(e => e.type === 'end');
  assert.deepEqual({ result: e2.result, reason: e2.reason }, { result: 'fail', reason: 'caught' });
  // Zeitgrenze = Ziel: ohne finish zählt das Durchhalten beim Zeitablauf als Erfolg
  const zeit = Q(HOF, [], { objective: { type: 'survive', label: 'D' }, timeMs: 2000 });
  assert.equal(run(zeit, 3000).find(e => e.type === 'end').result, 'success');
});

// ---------- Fahrzeug auf dem Wasser ----------
const SEE = [
  '##############',
  '#PPWWWWWWWWZZ#',
  '#PPWWWWWWWWZZ#',
  '##############',
];
test('Fahrzeug: mit vehicle.water fahren Rüther und Wettläufer über Wasser, schneller mit speed; ohne bleibt Wasser gesperrt', () => {
  const boot = { objective: { type: 'reach', label: 'Ans Ufer' }, finish: 'goal', vehicle: { art: 'q-auto', water: true, speed: 1.5 } };
  const st = Q(SEE, [], boot);
  const ev = run(st, 8000, [move(0, 11, 1)]);
  assert.equal(ev.find(e => e.type === 'end')?.result, 'success');
  assert.ok(st.time < 3500, `10 Kacheln mit 4,5 Kacheln/s: ${st.time}`);
  const fuss = Q(SEE, [], { objective: { type: 'reach', label: 'Ans Ufer' }, finish: 'goal' });
  const ev2 = run(fuss, 4000, [move(0, 11, 1)]);
  assert.equal(fuss.over, false);
  assert.ok(Math.floor(fuss.units[0].x) <= 2, 'ohne Boot kein Weg übers Wasser');
  assert.ok(has(ev2, 'fail') || fuss.units[0].path.length === 0);
  const rennen = Q(SEE, [{ type: 'trollkid', at: [3, 2], runner: true, to: [11, 2], start: 0 }], boot);
  assert.equal(run(rennen, 20_000).find(e => e.type === 'end')?.reason, 'race', 'der Wettläufer kommt übers Wasser ans Ziel');
});

// ---------- Gegnertypen und Fähigkeiten der Monate ----------
test('addEnemyTypes: neue Typen mit Flags, doppelte Kennungen und unvollständige Typen werfen', () => {
  const T = { name: 'Broker', sight: 6, angle: 70, speed: 2.4, hp: 60, dps: 5, sprite: 'jahr/m99-probe/q-broker', quits: true, special: true, opt: { talks: 3000 } };
  addEnemyTypes({ 'm99-broker': T });
  assert.equal(ENEMY_TYPES['m99-broker'], T);
  assert.deepEqual(T.lines, {});
  assert.doesNotThrow(() => addEnemyTypes({ 'm99-broker': T }), 'dasselbe Objekt noch einmal ist in Ordnung');
  assert.throws(() => addEnemyTypes({ 'm99-broker': { ...T } }), /gibt es schon/);
  assert.throws(() => addEnemyTypes({ pinguin: T }), /gibt es schon/);
  assert.throws(() => addEnemyTypes({ 'm99-x': { name: 'X', sight: 1 } }), /fehlt/);
  const st = Q(HOF, [{ type: 'm99-broker', at: [5, 1], dir: 180 }]);
  const ev = run(st, 8000);
  assert.ok(has(ev, 'talk', e => e.ms === 3000), 'der neue Typ sieht, quatscht fest und nutzt seine Vorgaben');
  // „Feierabend!“ wirkt auf Typen mit quits
  const r = Q(HOF, [{ type: 'm99-broker', at: [12, 4], dir: 0 }], { team: [{ ...F('ramona'), loadout: [{ id: 'mms', level: 1 }, { id: 'credits', level: 1 }, { id: 'feierabend', level: 1 }] }], nofight: false });
  assert.equal(abilityTargets(r, 0, 'feierabend').length, 1);
});
test('Event-Fähigkeit eines Monats mit as: wirkt wie ihr Vorbild, mit eigenen Werten, Namen und Spruch', () => {
  EVENT_ABILITIES['m99-buetzchen'] = { id: 'm99-buetzchen', unit: null, kind: 'event', event: true, units: ['hildegard'], as: 'argue', name: 'Bützchen', icon: 'art/ab-junge.png', say: 'Bützchen!',
    target: 'enemy', stages: [{ target: 'enemy', range: 4, ms: 5000, cd: 20_000 }, { ms: 8000 }, { second: 3 }], texts: ['a', 'b', 'c'] };
  try {
    const st = Q(HOF, [{ type: 'pinguin', at: [5, 1], dir: 0 }], { team: [{ ...F('hildegard'), loadout: [{ id: 'family', level: 1 }, { id: 'junge', level: 1 }, { id: 'm99-buetzchen', level: 2 }] }], nofight: false });
    assert.deepEqual(st.units[0].abilities.map(a => a.id), ['family', 'junge', 'm99-buetzchen']);
    assert.equal(abilityTargets(st, 0, 'm99-buetzchen').length, 1);
    const ev = run(st, 3000, [{ type: 'ability', unit: 0, ability: 'm99-buetzchen', target: { enemy: 0 } }]);
    const a = ev.find(e => e.type === 'ability');
    assert.deepEqual({ ability: a.ability, as: a.as, name: a.name, say: a.say, ms: a.ms }, { ability: 'm99-buetzchen', as: 'argue', name: 'Bützchen', say: 'Bützchen!', ms: 8000 });
    assert.equal(st.enemies[0].state, 'stunned');
    assert.ok(st.units[0].cd['m99-buetzchen'] > st.time, 'eigene Abklingzeit');
    // ein fremder Rüther darf sie nicht führen
    const c = Q(HOF, [], { team: [{ ...F('christian'), loadout: [{ id: 'plus70', level: 1 }, { id: 'beer', level: 1 }, { id: 'm99-buetzchen', level: 1 }] }] });
    assert.deepEqual(c.units[0].abilities.map(x => x.id), ['plus70', 'beer']);
  } finally { delete EVENT_ABILITIES['m99-buetzchen']; }
});
test('Schnappschuss (Koop): die neuen Zustände überstehen hin und zurück', () => {
  const st = Q(BAD, [], { meter: { label: 'Nass', decay: 0 }, light: { ms: 5000, r: 3 }, legend: { s: { name: 'S', zone: { r: 3, meter: 0.1 }, n: 0 } } });
  Object.assign(st.units[0], { x: 4.5, y: 1.5 });
  run(st, 1000);
  const gast = Q(BAD, [], { meter: { label: 'Nass', decay: 0 }, light: { ms: 5000, r: 3 }, legend: { s: { name: 'S', zone: { r: 3, meter: 0.1 }, n: 0 } } });
  applyQuestSnapshot(gast, JSON.parse(JSON.stringify(questSnapshot(st))));
  assert.equal(gast.meter, Math.round(st.meter * 1000) / 1000);
  assert.equal(gast.light.left, st.light.left);
  assert.equal(gast.objs[0].zoneOn, true);
});
