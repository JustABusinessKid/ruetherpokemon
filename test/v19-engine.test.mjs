import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick, abilitiesFor, ABILITIES, POOLS, FIXED, EVENT_ABILITIES, abilityDef, canUse, eventPool, params, ENEMY_TYPES } from '../js/quest/engine.js';
import { makeFighter } from '../js/battle.js';
import { RUETHERS, RUETHER_BY_ID, QUEST_UNITS } from '../js/data.js';
import { seededRng } from '../js/quests.js';
import { THEMES } from '../js/quest/draw.js';

// v19 (Silvester, Neujahr): Böller als Event-Fähigkeit, Blindgänger, besetzte Geräte, Sprüche je Mission, neue Typen und Themen.
const F = (id, loadout) => ({ ...(id === 'moshe' ? makeFighter(QUEST_UNITS.moshe, { uid: 'm', id: 'moshe', rarity: 'normal', level: 3 }) : makeFighter(RUETHER_BY_ID[id])), ...(loadout ? { loadout } : null) });
const BOOM = lvl => [{ id: 'boeller', level: lvl }];
function Q(map, enemies = [], { team = [F('christian', BOOM(1))], ...opts } = {}) {
  const mission = {
    id: 'test', name: 'Test', theme: 'parkplatz', timeMs: null, gate: [1, 1], nofight: true,
    objective: { type: 'do', label: 'Test' }, texts: { success: 'ok', fail: 'nein' }, map, variants: [{ id: 'v', enemies }], ...opts,
  };
  return createQuest({ mission, variant: 'v', team, rng: seededRng(1) });
}
const run = (st, ms, cmds = []) => { const ev = tick(st, 0, cmds); for (let t = 0; t < ms && !st.over; t += 50) ev.push(...tick(st, 50)); return ev; };
const has = (ev, type, f = () => true) => ev.some(e => e.type === type && f(e));
const find = (ev, type, f = () => true) => ev.find(e => e.type === type && f(e));
const place = (o, x, y) => Object.assign(o, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null, tile: undefined });
const post = (e, x, y, deg) => Object.assign(e, { x: x + 0.5, y: y + 0.5, dir: deg * Math.PI / 180, path: [], goal: null, home: { x, y, wait: 0, dir: deg * Math.PI / 180 } });
const objAt = (st, x, y) => st.objs.find(o => o.x === x && o.y === y && !o.gone);
const boeller = (x, y) => ({ type: 'ability', unit: 0, ability: 'boeller', target: { x: x + 0.5, y: y + 0.5 } });

const HALL = [
  '##########################',
  '#PP......................#',
  '#........................#',
  '#........................#',
  '#........................#',
  '#........................#',
  '##########################',
];
const withObj = (...put) => { const r = HALL.map(l => l.split('')); for (const [x, y, c] of put) r[y][x] = c; return r.map(l => l.join('')); };

// ---------- Böller: Daten und Schnittstelle für die Oberfläche ----------
test('v19 Böller: Event-Fähigkeit außerhalb von ABILITIES und POOLS (Zahlen und Preise bleiben), für die fünf Rüther, nicht für Moshe', () => {
  assert.equal(Object.keys(ABILITIES).length, 30);
  assert.equal(ABILITIES.boeller, undefined);
  for (const r of RUETHERS) { assert.equal(POOLS[r.id].length, 3); assert.equal(FIXED[r.id].length, 2); assert.ok(!POOLS[r.id].includes('boeller')); }
  const b = EVENT_ABILITIES.boeller;
  assert.deepEqual(abilityDef('boeller'), b);
  assert.equal(abilityDef('beer'), ABILITIES.beer);
  assert.equal(abilityDef('nix'), null);
  assert.equal(b.event, true);
  assert.equal(b.icon, 'art/ab-boeller.png');
  assert.equal(b.mission, 'moon');
  assert.equal(b.stages.length, 3); assert.equal(b.texts.length, 3);
  for (const t of b.texts) assert.ok(t.length > 5 && !/\p{Extended_Pictographic}/u.test(t));
  assert.deepEqual([...b.units].sort(), RUETHERS.map(r => r.id).sort());
  for (const r of RUETHERS) assert.ok(canUse('boeller', r.id));
  assert.equal(canUse('boeller', 'moshe'), false);
  assert.ok(canUse('beer', 'christian') && !canUse('beer', 'micha') && !canUse('nix', 'micha'));
  // Stufen: mehr Reichweite, kürzere Abklingzeit, Stufe 3 benommen
  const [p1, p2, p3] = [1, 2, 3].map(l => params('boeller', l));
  assert.ok(p1.r >= 10 && p1.cd >= 40_000 && p1.fuse > 0 && p1.target === 'point');
  assert.ok(p2.range > p1.range && p2.r > p1.r && p2.cd < p1.cd);
  assert.ok(!p2.daze && p3.daze > 0 && p3.dazeR > 0);
  // Pool für die Oberfläche: ohne Besitz wie POOLS, mit Besitz hängt der Böller hinten dran (Liste oder Set)
  assert.deepEqual(eventPool('micha'), POOLS.micha);
  assert.deepEqual(eventPool('micha', ['boeller']), [...POOLS.micha, 'boeller']);
  assert.deepEqual(eventPool('micha', new Set(['boeller'])), [...POOLS.micha, 'boeller']);
  assert.deepEqual(eventPool('moshe', ['boeller']), POOLS.moshe);
  assert.deepEqual(eventPool('micha', ['quatsch', 'beer']), POOLS.micha);
});

test('v19 Böller: im Loadout jedes Rüthers erlaubt, bei Moshe fällt er heraus; abilitiesFor liefert Name, Icon und Stufentext', () => {
  for (const r of RUETHERS) {
    const st = Q(HALL, [], { team: [F(r.id, [...FIXED[r.id].map(id => ({ id, level: 1 })), { id: 'boeller', level: 2 }])] });
    assert.deepEqual(st.units[0].abilities.map(a => a.id), [...FIXED[r.id], 'boeller']);
    const ab = abilitiesFor(st.units[0]).find(a => a.id === 'boeller');
    assert.equal(ab.name, 'Böller'); assert.equal(ab.level, 2); assert.equal(ab.range, 8); assert.equal(ab.text, EVENT_ABILITIES.boeller.texts[1]);
  }
  const m = Q(HALL, [], { team: [F('moshe', [{ id: 'buch', level: 1 }, { id: 'boeller', level: 1 }])] });
  assert.deepEqual(m.units[0].abilities.map(a => a.id), ['buch']);
});

// ---------- Böller: Wirkung ----------
test('v19 Böller: Lunte, dann Knall; ALLE Wachen in Hörweite laufen hin (auch abgelenkte und alarmierte), außerhalb keiner; lange Abklingzeit', () => {
  const st = Q(HALL, [{ type: 'pinguin', at: [12, 4], dir: 0 }, { type: 'detektiv', at: [14, 2], dir: 0 }, { type: 'pinguin', at: [24, 5], dir: 0 }, { type: 'ordnungsamt', at: [10, 5], dir: 0 }], { nofight: false, reinforce: 'pinguin' });
  const [a, b, far, c] = st.enemies;
  Object.assign(a, { state: 'alert', suspicion: 1, lastSeen: { x: 20, y: 4 } }); // jagt gerade
  Object.assign(b, { state: 'distracted', reason: 'noise', target: { x: 20.5, y: 2.5 }, path: [] });
  st.units[0].immuneUntil = 1e9;
  place(st.units[0], 3, 3);
  let ev = run(st, 0, [boeller(8, 3)]);
  const cast = find(ev, 'ability');
  assert.equal(cast.item, 'boeller');
  assert.equal(cast.fuse, 1500);
  const fuse = st.effects.find(f => f.kind === 'fuse');
  assert.ok(fuse && fuse.until === st.time + cast.ms + 1500 && fuse.land === st.time + cast.ms);
  ev = run(st, cast.ms + 1400);
  assert.ok(!has(ev, 'boom'), 'Lunte brennt noch');
  assert.equal(a.state, 'alert');
  ev = run(st, 200);
  const boom = find(ev, 'boom');
  assert.deepEqual(boom.enemies.sort(), [0, 1, 3]);
  assert.deepEqual(boom.dazed, []);
  for (const e of [a, b, c]) { assert.equal(e.state, 'distracted'); assert.deepEqual(e.target, { x: 8.5, y: 3.5 }); }
  assert.equal(far.state, 'patrol', 'außer Hörweite');
  assert.ok(st.alarm > 0.13 && st.alarm <= 0.15, 'riskant: Alarm steigt');
  assert.ok(!st.effects.some(f => f.kind === 'fuse'));
  // sie kommen an und suchen 8 s
  run(st, 4000);
  assert.ok(Math.hypot(a.x - 8.5, a.y - 3.5) < 2.2);
  run(st, 5000);
  assert.equal(a.state, 'distracted');
  run(st, 4500);
  assert.notEqual(a.state, 'distracted');
  assert.equal(find(tick(st, 0, [boeller(8, 3)]), 'fail').reason, 'cd');
  assert.ok(st.units[0].cd.boeller - st.time > 25_000);
});

test('v19 Böller: lockt in nofight-Missionen genauso (kein Alarm); Stufe 2 trägt weiter; Stufe 3 macht Wachen am Knallpunkt benommen', () => {
  const foes = [{ type: 'kunde', at: [9, 3], dir: 0 }, { type: 'security', at: [20, 3], dir: 0 }, { type: 'hildegard', at: [14, 1], dir: 0 }];
  const mk = lvl => { const st = Q(HALL, foes, { team: [F('ramona', BOOM(lvl))] }); st.units[0].immuneUntil = 1e9; place(st.units[0], 3, 3); return st; };
  let st = mk(1), ev = run(st, 3500, [boeller(8, 3)]);
  assert.deepEqual(find(ev, 'boom').enemies, [0, 2], '10 Kacheln: der Security bei 20 hört es nicht');
  assert.equal(st.alarm, 0);
  st = mk(2); ev = run(st, 3500, [boeller(8, 3)]);
  assert.deepEqual(find(ev, 'boom').enemies, [0, 1, 2], '13 Kacheln');
  st = mk(3); ev = run(st, 3500, [boeller(8, 3)]);
  const boom = find(ev, 'boom');
  assert.deepEqual(boom.dazed, [0]);
  assert.deepEqual(boom.enemies, [1, 2]);
  assert.equal(st.enemies[0].state, 'stunned');
  assert.equal(st.enemies[0].reason, 'boeller');
  run(st, 4200);
  assert.notEqual(st.enemies[0].state, 'stunned', '4 s benommen');
  // nur auf begehbaren Boden, und der Rüther läuft erst in Wurfweite
  const q = mk(1);
  assert.equal(find(tick(q, 0, [boeller(8, 0)]), 'fail').reason, 'target');
  ev = run(q, 8000, [boeller(20, 3)]);
  assert.ok(has(ev, 'boom') && q.units[0].x > 12, 'läuft bis auf 6 Kacheln heran');
});

test('v19 Böller: weckt Schlafende (Weck-Leiste), stört Dösende und Aufgaben, lässt Fliehende und Wettläufer in Ruhe', () => {
  const st = Q(HALL, [{ type: 'tante', at: [10, 3], dir: 0, sleeps: true }, { type: 'trollkid', at: [9, 5], to: [9, 5] }, { type: 'pinguin', at: [11, 1], dir: 0 }], { wake: { step: 0.3 } });
  st.units[0].immuneUntil = 1e9; place(st.units[0], 3, 3);
  st.enemies[1].opt.start = 1e9;
  const ev = run(st, 3500, [boeller(8, 3)]);
  assert.deepEqual(find(ev, 'boom').enemies, [2]);
  assert.ok(has(ev, 'creak') && st.wake > 0.2);
  assert.equal(st.enemies[0].state, 'sleep');
  assert.equal(st.enemies[1].state, 'run');
});

// ---------- Blindgänger ----------
test('v19 Blindgänger: tragbare Sache mit throw: werfen lockt die Wachen im kleinen Umkreis kurz an die Stelle, danach ist sie weg', () => {
  const map = withObj([4, 0, 'r']);
  const legend = { r: { art: 'q-boeller-alt', name: 'Ramonas Restposten', gives: 'blindgaenger', ms: 200, quiet: true } };
  const things = { blindgaenger: { art: 'q-boeller-alt', label: 'Böller von 2019', throw: { range: 5, r: 4, ms: 3000, text: 'Pfffft …' } }, kiste: { art: 'q-kiste' } };
  const st = Q(map, [{ type: 'security', at: [12, 3], dir: 0 }, { type: 'security', at: [20, 3], dir: 0 }], { legend, things });
  st.units[0].immuneUntil = 1e9;
  assert.equal(find(tick(st, 0, [{ type: 'throw', unit: 0, to: { x: 10.5, y: 3.5 } }]), 'fail').reason, 'noThrow');
  place(st.units[0], 4, 1);
  run(st, 300, [{ type: 'interact', unit: 0, obj: objAt(st, 4, 0).id }]);
  assert.equal(st.units[0].thing, 'blindgaenger');
  assert.equal(find(tick(st, 0, [{ type: 'throw', unit: 0, to: { x: 10.5, y: 0.5 } }]), 'fail').reason, 'target');
  let ev = run(st, 4000, [{ type: 'throw', unit: 0, to: { x: 10.5, y: 3.5 } }]);
  const th = find(ev, 'throw');
  assert.equal(th.thing, 'blindgaenger'); assert.equal(th.text, 'Pfffft …');
  assert.ok(Math.hypot(th.x - 10.5, th.y - 3.5) <= 5.01, 'erst in Wurfweite gelaufen');
  assert.equal(st.units[0].thing, null);
  const n = find(ev, 'noise', e => e.kind === 'fizz');
  assert.deepEqual(n.enemies, [0]);
  assert.equal(n.r, 4);
  const g = st.enemies[0];
  assert.equal(g.state, 'distracted');
  // kurz: 3 s nach der Ankunft ist er wieder ruhig (ein Bierdosen-Scheppern hielte 6 s)
  ev = run(st, 4500);
  assert.equal(g.state, 'patrol');
  assert.equal(st.enemies[1].state, 'patrol');
  // gleich das nächste holen geht (Quelle unerschöpflich)
  place(st.units[0], 4, 1);
  run(st, 300, [{ type: 'interact', unit: 0, obj: objAt(st, 4, 0).id }]);
  assert.equal(st.units[0].thing, 'blindgaenger');
  // Sachen ohne throw fliegen nicht
  st.units[0].thing = 'kiste';
  assert.equal(find(tick(st, 0, [{ type: 'throw', unit: 0, to: { x: 6.5, y: 3.5 } }]), 'fail').reason, 'noThrow');
});

// ---------- Besetztes Gerät ----------
test('v19 Besetztes Gerät: ein blocker am Objekt sperrt es; weglocken (Blindgänger, Böller) macht es frei, clears räumt ihn ganz ab', () => {
  const map = withObj([12, 0, 'p'], [20, 0, 'g']);
  const legend = { p: { art: 'q-beinpresse', name: 'Beinpresse', goal: true, ms: 1500 }, g: { art: 'q-tresen', name: 'Klingel am Empfang', ms: 200, clears: true, clearSay: 'Gratis Probetraining? Ich komme!' } };
  const mk = () => { const st = Q(map, [{ type: 'hildegard', at: [12, 1], dir: 90, blocker: true, talks: 2000 }], { legend, team: [F('micha', BOOM(1))] }); st.units[0].immuneUntil = 1e9; return st; };
  let st = mk();
  const press = objAt(st, 12, 0);
  place(st.units[0], 11, 1);
  let f = find(tick(st, 0, [{ type: 'interact', unit: 0, obj: press.id }]), 'fail');
  assert.equal(f.reason, 'occupied');
  assert.match(f.text, /Besetzt/);
  // Böller weit weg: sie geht nachsehen, das Gerät ist frei
  place(st.units[0], 6, 3);
  run(st, 5500, [{ ...boeller(3, 4), unit: 0 }]);
  assert.ok(Math.hypot(st.enemies[0].x - 12.5, st.enemies[0].y - 1.5) > 3);
  place(st.units[0], 13, 1);
  let ev = run(st, 1700, [{ type: 'interact', unit: 0, obj: press.id }]);
  assert.ok(has(ev, 'use', e => e.count === 1), 'trainiert, solange sie weg ist');
  // sie kommt zurück auf ihren Platz
  run(st, 20_000);
  assert.ok(Math.hypot(st.enemies[0].x - 12.5, st.enemies[0].y - 1.5) < 0.6);
  // Auslöser: clears räumt die Besetzerin dauerhaft ab
  st = mk();
  place(st.units[0], 20, 1);
  ev = run(st, 400, [{ type: 'interact', unit: 0, obj: objAt(st, 20, 0).id }]);
  assert.ok(has(ev, 'task', e => e.kind === 'leave' && e.say === 'Gratis Probetraining? Ich komme!'));
  for (let t = 0; t < 40_000 && !st.enemies[0].gone; t += 50) tick(st, 50);
  assert.ok(st.enemies[0].gone);
  place(st.units[0], 11, 1);
  ev = run(st, 1700, [{ type: 'interact', unit: 0, obj: objAt(st, 12, 0).id }]);
  assert.ok(has(ev, 'use'));
});

test('v19 Training: Stehenbleiben an drei verschiedenen Geräten zählt einzeln; wer dabei erwischt wird, fängt das Gerät neu an', () => {
  const map = withObj([5, 0, 'a'], [10, 0, 'b'], [15, 0, 'c']);
  const dev = (art, name) => ({ art, name, goal: true, ms: 4000, quiet: true });
  const legend = { a: dev('q-beinpresse', 'Beinpresse'), b: dev('q-brustpresse', 'Brustpresse'), c: dev('q-rueckenstrecker', 'Rückenstrecker') };
  const st = Q(map, [{ type: 'bernd', at: [20, 4], dir: 180 }], { legend });
  assert.equal(st.objective.total, 3);
  post(st.enemies[0], 24, 5, 0);
  for (const [k, x] of [[0, 5], [1, 10]]) {
    place(st.units[0], x, 1);
    run(st, 4200, [{ type: 'interact', unit: 0, obj: objAt(st, x, 0).id }]);
    assert.equal(st.objective.done, k + 1);
  }
  // Stefan kommt vorbei: Beratungsgespräch, das Training am dritten Gerät bricht ab
  place(st.units[0], 15, 1);
  run(st, 1500, [{ type: 'interact', unit: 0, obj: objAt(st, 15, 0).id }]);
  post(st.enemies[0], 19, 1, 180);
  const ev = run(st, 4000);
  const talk = find(ev, 'talk');
  assert.ok(talk && ENEMY_TYPES.bernd.lines.talk.includes(talk.say));
  assert.match(talk.say, /Kieser|Coffee/);
  assert.equal(st.objective.done, 2);
  assert.equal(objAt(st, 15, 0).count, 0);
  assert.equal(st.kieser, 0, 'nofight: kein Kieser-Training');
});

// ---------- Sprüche je Mission und je Gegner ----------
test('v19 Sprüche: mission.lines[typ] und lines am Gegner überschreiben den Typ, je Spruchart einzeln', () => {
  const lines = { hildegard: { talk: ['Denkt an eure Finger!'], take: ['Böller? Die sammel ich ein.'] }, bernd: { talk: ['Probetraining? Erst mal ein Bulletproof Coffee.'] } };
  const things = { boeller: { art: 'q-boeller' } };
  const mk = extra => { const st = Q(HALL, [{ type: 'hildegard', at: [6, 1], dir: 180, confiscate: true, always: true, talks: 500, ...extra }], { lines, things }); return st; };
  const talk = st => { let ev = []; for (let t = 0; t < 8000 && !st.units[0].held; t += 50) ev.push(...tick(st, 50)); return find(ev, 'talk'); };
  let st = mk();
  st.units[0].thing = 'boeller';
  assert.equal(talk(st).say, 'Böller? Die sammel ich ein.');
  st = mk({ confiscate: false, always: false });
  assert.equal(talk(st).say, 'Denkt an eure Finger!');
  // am Gegner: geht vor der Mission; nicht überschriebene Arten kommen weiter vom Typ
  st = mk({ confiscate: false, always: false, lines: { talk: ['An der Beinpresse wird nicht gedrängelt.'] } });
  let ev = [];
  for (let t = 0; t < 8000 && !st.units[0].held; t += 50) ev.push(...tick(st, 50));
  assert.equal(find(ev, 'talk').say, 'An der Beinpresse wird nicht gedrängelt.');
  assert.ok(ENEMY_TYPES.hildegard.lines.sus.includes(find(ev, 'suspicious').say));
  // ohne lines an der Mission: wie bisher
  const old = Q(HALL, [{ type: 'hildegard', at: [6, 1], dir: 180, talks: 500 }]);
  assert.ok(ENEMY_TYPES.hildegard.lines.talk.includes(talk(old).say));
});

// ---------- Typen und Themen ----------
test('v19 Typen: Ordnungsamt kontrolliert jeden und nimmt Ware ab, der Kunde hält Vordrängler auf; Themen parkplatz und kieser', () => {
  const O = ENEMY_TYPES.ordnungsamt, K = ENEMY_TYPES.kunde;
  assert.equal(O.sprite, 'q-ordnungsamt'); assert.equal(K.sprite, 'q-kunde');
  assert.ok(O.opt.confiscate && O.opt.always && O.opt.talks > 0 && O.lines.take.length && O.lines.help.length);
  assert.ok(K.opt.talks > 0 && K.lines.talk.some(l => /anstellen/.test(l)));
  const st = Q(HALL, [{ type: 'ordnungsamt', at: [6, 1], dir: 180 }], { things: { rakete: { art: 'q-rakete', label: 'Rakete' } } });
  let ev = [];
  for (let t = 0; t < 8000 && !st.units[0].held; t += 50) ev.push(...tick(st, 50));
  assert.equal(find(ev, 'talk').took, null, 'kontrolliert auch Leerhände');
  Object.assign(st.units[0], { held: null, immuneUntil: 0, thing: 'rakete' }); Object.assign(st.enemies[0], { state: 'patrol', calmUntil: 0 });
  ev = [];
  for (let t = 0; t < 8000 && !st.units[0].held; t += 50) ev.push(...tick(st, 50));
  assert.equal(find(ev, 'talk').took, 'rakete');
  assert.ok(O.lines.take.includes(find(ev, 'talk').say));
  for (const t of ['parkplatz', 'kieser']) { assert.ok(THEMES[t], t); assert.ok(THEMES[t].floor && THEMES[t].wall && THEMES[t].cover); }
  assert.equal(THEMES.kieser.mirror, undefined, 'kein Spiegel');
});

test('v19 Ziel hinter dem Container: Bolzenschneider (key) öffnet die verschlossene Tür, die Rakete kommt per bring zur Plattform', () => {
  const map = [
    '################',
    '#PP.......#...r#',
    '#.........L....#',
    '#..b......#....#',
    '################',
  ];
  const legend = { b: { art: 'q-bolzenschneider', name: 'Werkzeugkiste', gives: 'bolzenschneider', n: 1, ms: 300 }, r: { art: 'q-rakete', name: 'Die größte Rakete', gives: 'rakete', n: 1, ms: 500 } };
  const things = { bolzenschneider: { art: 'q-bolzenschneider', label: 'Bolzenschneider' }, rakete: { art: 'q-rakete', label: 'Rakete', slow: 0.6 } };
  const st = Q(map, [], { legend, things, key: 'bolzenschneider', objective: { type: 'bring', thing: 'rakete', label: 'Rakete holen' }, finish: 'goal' });
  const door = st.doors[0];
  place(st.units[0], 9, 2);
  assert.equal(find(tick(st, 0, [{ type: 'door', unit: 0, door: door.id }]), 'fail').reason, 'locked');
  place(st.units[0], 3, 2);
  run(st, 400, [{ type: 'interact', unit: 0, obj: objAt(st, 3, 3).id }]);
  run(st, 4000, [{ type: 'door', unit: 0, door: door.id }]);
  assert.equal(door.locked, false);
  assert.equal(st.units[0].thing, null);
  run(st, 5000, [{ type: 'interact', unit: 0, obj: objAt(st, 14, 1).id }]);
  assert.equal(st.units[0].thing, 'rakete');
  const ev = run(st, 12_000, [{ type: 'move', unit: 0, to: { x: 1.5, y: 1.5 } }]);
  assert.equal(find(ev, 'end').result, 'success');
});
