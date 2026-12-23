// Ostern und Frühjahrsputz, Agent A: Termine, Freischaltung und Belohnungen der beiden Events, dazu je Mission die Mechanik, um die
// sie sich dreht, mit der echten Engine auf der echten Karte, und die beiden Notausgang-Blöcke (js/jahr/kern.js, js/quest/engine.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { RUETHERS, RUETHER_BY_ID } from '../../js/data.js';
import { emptySaveV3, catchReward, questSats } from '../../js/progress.js';
import { createQuest, tick, ENEMY_TYPES } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { makeFighter } from '../../js/battle.js';
import { seededRng } from '../../js/quests.js';
import { HERDE } from '../../js/jahr/m04-ostern/a/ostern.js';

const MON = J.monat('m04-ostern'), A = MON.a, M = Object.fromEntries(A.missions.map(m => [m.id, m]));
const [OSTERN, PUTZ] = A.events;
const at = s => setClock(new Date(s));
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 50_000;
  J.setEnv({ getSave: () => s, persist: () => {}, toast: () => {}, popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7, real: true }) });
  return s;
}
const start = (id, vi = 0, team = [M[id].solo || 'ramona'], seed = 7) => createQuest({ mission: M[id], setup: { layoutId: M[id].layouts[0].id, variantId: M[id].layouts[0].variants[vi].id, mirror: false, seed }, team: team.map(r => makeFighter(RUETHER_BY_ID[r])), rng: seededRng(seed) });
const run = (st, ms, cmds = []) => { const ev = [...tick(st, 0, cmds)]; for (let t = 0; t < ms && !st.over; t += 50) ev.push(...tick(st, 50)); return ev; };
const has = (ev, type, f = () => true) => ev.some(e => e.type === type && f(e));
const objAt = (st, x, y) => st.objs.find(o => o.x === x && o.y === y);
const objs = (st, ch) => st.objs.filter(o => o.ch === ch);
const use = (unit, o) => ({ type: 'interact', unit, obj: o.id });
const place = (u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null, tile: undefined });
const post = (e, x, y, deg) => Object.assign(e, { x: x + 0.5, y: y + 0.5, dir: deg * Math.PI / 180, patrol: [], look: [], path: [], goal: null, state: 'patrol', home: { x, y, wait: 0, dir: deg * Math.PI / 180 } });
const away = st => { for (const e of st.enemies) post(e, 1, 1, 180); }; // alle Wachen in die Ecke, Blick zur Wand
const who = (st, type) => st.enemies.find(e => e.type === type);

// ---------- Termine und Freischaltung ----------
test('m04 Termine: vor Karfreitag unsichtbar, Ostern 26.3. bis 5.4. (Karfreitag, Ostersonntag, Ostermontag), Frühjahrsputz 6.4. bis 30.4. jeden Dienstag', () => {
  const save = fresh(), state = (ev, id) => J.missionState(save, MON, ev, id);
  const alle = () => [...Object.keys(OSTERN.missions).map(id => state(OSTERN, id)), ...Object.keys(PUTZ.missions).map(id => state(PUTZ, id))];
  at('2027-03-25T23:59');
  assert.deepEqual([J.eventVisible(MON, OSTERN), J.eventVisible(MON, PUTZ)], [false, false]);
  assert.ok(alle().every(s => s === 'hidden'), 'vor dem Fenster ist keine Mission zu sehen, auch nicht gesperrt');
  at('2027-03-26T00:00');
  assert.deepEqual([J.eventVisible(MON, OSTERN), J.eventVisible(MON, PUTZ)], [true, false]);
  assert.deepEqual(alle(), ['open', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden'], 'Karfreitag: nur das Eierversteck');
  assert.deepEqual(J.eventView(save, MON, OSTERN).chapters.map(c => c.missions.map(q => q.id)), [['m04-eierversteck']]);
  at('2027-03-27T23:59'); assert.equal(state(OSTERN, 'm04-fruehstueck'), 'hidden');
  at('2027-03-28T00:00'); assert.deepEqual(alle().slice(0, 3), ['open', 'open', 'hidden'], 'Ostersonntag: das Frühstück');
  at('2027-03-29T00:00'); assert.deepEqual(alle().slice(0, 3), ['open', 'open', 'open'], 'Ostermontag: das Osterfeuer (Dosenbier seit dem Fastenbrechen wieder frei)');
  at('2027-04-05T23:59'); assert.deepEqual([J.eventVisible(MON, OSTERN), alle().slice(0, 3)], [true, ['open', 'open', 'open']], 'Nachspielen bis zum Ende der Eiersuche');
  at('2027-04-06T00:00');
  assert.deepEqual([J.eventVisible(MON, OSTERN), J.eventVisible(MON, PUTZ)], [false, true]);
  assert.deepEqual(alle(), ['hidden', 'hidden', 'hidden', 'open', 'hidden', 'hidden', 'hidden'], 'Woche 1: das PS3-Lager');
  at('2027-04-13T00:00'); assert.deepEqual(alle().slice(3), ['open', 'open', 'hidden', 'hidden']);
  at('2027-04-20T00:00'); assert.deepEqual(alle().slice(3), ['open', 'open', 'open', 'hidden']);
  at('2027-04-26T23:59'); assert.equal(state(PUTZ, 'm04-keller'), 'hidden');
  at('2027-04-27T00:00'); assert.equal(state(PUTZ, 'm04-keller'), 'locked', 'das Finale ist da, aber erst nach den drei Wohnungen');
  assert.match(J.eventView(save, MON, PUTZ).chapters[3].missions[0].lock, /drei Wohnungen/);
  for (const id of ['m04-ps3lager', 'm04-mms']) save.questLog[id] = { done: true };
  assert.equal(state(PUTZ, 'm04-keller'), 'locked');
  save.questLog['m04-lueften'] = { done: true };
  assert.equal(state(PUTZ, 'm04-keller'), 'open');
  at('2027-04-30T23:59'); assert.equal(J.eventVisible(MON, PUTZ), true);
  at('2027-05-01T00:00'); assert.deepEqual([J.eventVisible(MON, PUTZ), state(PUTZ, 'm04-keller')], [false, 'hidden']);
  // die Wochentage stimmen: Ostern 2027 ist am 28.3., die Putz-Termine sind Dienstage
  assert.deepEqual(['2027-03-26', '2027-03-28', '2027-03-29'].map(d => new Date(`${d}T12:00`).getDay()), [5, 0, 1]);
  assert.deepEqual(Object.values(PUTZ.missions).map(d => new Date(`${d.from}T12:00`).getDay()), [2, 2, 2, 2]);
  assert.deepEqual(Object.values(PUTZ.missions).map(d => d.from), ['2027-04-06', '2027-04-13', '2027-04-20', '2027-04-27']);
  assert.deepEqual(PUTZ.chapters.map(c => c.missions), [['m04-ps3lager'], ['m04-mms'], ['m04-lueften'], ['m04-keller']], 'pro Woche eine Wohnung');
});

test('m04 Besetzung: Micha, Hildegard und Christian allein; sonst ein bis drei Rüther ohne die, die als Hindernis auf der Karte stehen', () => {
  const rule = id => { const r = J.teamRule({ ...OSTERN.missions, ...PUTZ.missions }[id]); return r.fixed || r.exclude; };
  assert.deepEqual(['m04-eierversteck', 'm04-fruehstueck', 'm04-mms'].map(rule), [['micha'], ['hildegard'], ['christian']]);
  assert.deepEqual(['m04-osterfeuer', 'm04-ps3lager', 'm04-lueften', 'm04-keller'].map(rule), [['hildegard'], ['micha', 'christian'], ['viktor'], ['hildegard', 'christian']]);
  for (const m of A.missions) assert.equal(m.solo || null, { ...OSTERN.missions, ...PUTZ.missions }[m.id].solo || null, `${m.id}: solo an Mission und Event gleich`);
});

// ---------- Belohnungen ----------
test('m04 Belohnungen: 4.000 je Mission, 12.000 für Osterfeuer und Keller, Trödel fürs Album, Ostern komplett = epischer Rüther, Frühjahrsputz komplett = legendärer nach Wahl', () => {
  const save = fresh(), ok = (id, score = 1) => J.finishMission(save, id, { result: 'success', score }, seededRng(3));
  const inv = () => save.jahr['m04-ostern'].inv.troedel || 0;
  at('2027-03-29T12:00');
  let s = save.sats, r = ok('m04-eierversteck', 6);
  assert.deepEqual([r.reward.sats, save.sats - s, r.first, inv(), r.gained[0].lines], [4000, 4000, true, 1, ['+1 Trödelstück']]);
  s = save.sats; r = ok('m04-eierversteck', 6);
  assert.deepEqual([save.sats - s, r.first, r.gained.length, inv()], [400, false, 0, 1], 'noch einmal: 10 %, kein zweites Trödelstück');
  r = J.finishMission(save, 'm04-fruehstueck', { result: 'fail', score: 2 });
  assert.equal(r.first, false);
  s = save.sats; ok('m04-fruehstueck', 4);
  assert.deepEqual([save.sats - s, inv()], [4000, 2]);
  const box = save.box.length;
  s = save.sats; r = ok('m04-osterfeuer', 21);
  assert.equal(save.sats - s, 12_000 + 21 * 120, 'erster Erfolg: 12.000 und 120 je brennendem Baum');
  assert.deepEqual(r.gained.map(g => [g.title, !!g.final]), [['Osterfeuer XXL', false], ['Ostern: alles geschafft', true]]);
  assert.equal(save.box.length, box + 1);
  assert.equal(save.box.at(-1).rarity, 'episch');
  assert.equal(inv(), 3);
  at('2027-04-28T12:00');
  for (const [id, n] of [['m04-ps3lager', 5], ['m04-mms', 7], ['m04-lueften', 4]]) { s = save.sats; r = ok(id, n); assert.equal(save.sats - s, 4000, id); assert.equal(J.pendingPick(save), null); }
  assert.equal(inv(), 9);
  s = save.sats; r = ok('m04-keller', 6);
  assert.deepEqual([save.sats - s, inv()], [12_000, 12]);
  assert.deepEqual(r.gained.map(g => [g.title, !!g.final]), [['Der Keller', false], ['Frühjahrsputz: alles geschafft', true]]);
  const p = J.pendingPick(save);
  assert.deepEqual([p.monat, p.pick.rarity, p.options.length], ['m04-ostern', 'legendaer', 5]);
  assert.deepEqual([J.eventView(save, MON, PUTZ).done, J.eventView(save, MON, PUTZ).final.got], [4, true]);
  // die Varianten gehören Agent B: genannt werden genau die festen Kennungen
  assert.deepEqual([OSTERN.final.reward.ruether.skin, PUTZ.final.reward.ruether.skin], ['oster', 'putz']);
});

test('Notausgang kern.js (table ohne hq): Osterfeuer XXL zahlt je brennendem Baum, die Strafe kostet 10.000; ohne table bleibt die Tabelle wie bisher', () => {
  assert.deepEqual(questSats('m04-osterfeuer'), { coin: 120, base: 1000, done: 0 });
  assert.deepEqual(questSats('m04-eierversteck'), { coin: 0, base: 400, done: 0 });
  assert.deepEqual(questSats('m04-keller'), { coin: 0, base: 1200, done: 0 });
  const save = fresh();
  at('2027-03-30T12:00');
  save.questLog['m04-osterfeuer'] = { done: true, best: 21, wins: 1 };
  const pay = score => { const s = save.sats; J.finishMission(save, 'm04-osterfeuer', { result: 'success', score }); return save.sats - s; };
  assert.deepEqual([pay(21), pay(30), pay(42)], [3520, 4600, 6040], 'je mehr brennt, desto mehr Sats');
  const s = save.sats, r = J.finishMission(save, 'm04-osterfeuer', { result: 'fail', reason: 'caught', score: 30, fine: 10_000 });
  assert.deepEqual([r.reward.sats, r.reward.fine, save.sats - s], [0, 10_000, -10_000], 'erwischt: nichts verdient, 10.000 Strafe');
  const view = J.eventView(save, MON, OSTERN).chapters[0].missions.find(q => q.id === 'm04-osterfeuer');
  assert.deepEqual([view.sats, view.again], [12_000, 1000]);
});

// ---------- Eierversteck ----------
test('Eierversteck: Ramona isst das Ei, an dem sie vorbeikommt, und findet nach einer Minute auch das abgelegene; sechs gleichzeitig beenden die Mission', () => {
  const st = start('m04-eierversteck'), eggs = objs(st, 'e');
  assert.deepEqual([eggs.length, st.objective.total, st.objective.min], [10, 10, 6]);
  const weg = objAt(st, 13, 21), buero = objAt(st, 2, 7); // am Rundweg bzw. im Büro, wo sie nie hinkommt
  for (const o of [weg, buero]) Object.assign(o, { count: 1, done: true, doneAt: 0 });
  place(st.units[0], 40, 24);
  const ev = run(st, 58_000), r1 = ev.find(e => e.type === 'reset');
  assert.equal(r1.obj, weg.id);
  assert.ok(M['m04-eierversteck'].lines.ramona.reset.includes(r1.say), r1.say);
  assert.deepEqual([weg.count, buero.count, st.objective.done], [0, 1, 1]);
  const ev2 = run(st, 40_000);
  assert.ok(has(ev2, 'reset', e => e.obj === buero.id), 'nach 60 s geht sie von selbst hin');
  assert.equal(st.objective.done, 0);
  const b = start('m04-eierversteck');
  for (const o of objs(b, 'e').slice(0, 6)) o.count = 1;
  run(b, 100);
  assert.deepEqual([b.result, b.reason], ['success', 'goal']);
});

// ---------- Hildegards Osterfrühstück ----------
test('Osterfrühstück: abholen und hinsetzen; Micha erst mit Sicherung; Stefan nimmt den Abgeholten mit zu Kieser, der sitzt dann wieder an seiner Ablenkung; um zehn ist Schluss', () => {
  const st = start('m04-fruehstueck'), u = st.units[0];
  assert.deepEqual([u.id, st.objective.total, st.timeLimit], ['hildegard', 4, 420_000]);
  away(st);
  place(u, 33, 25);
  assert.ok(has(run(st, 500, [use(0, objs(st, '2')[0])]), 'fail', e => e.reason === 'needs'), 'ohne Sicherung kommt Micha nicht');
  const laptop = objs(st, '1')[0];
  place(u, 17, 29);
  run(st, 7000, [use(0, laptop)]);
  assert.deepEqual([u.thing, laptop.count], ['christian', 1]);
  // Stefan steht im Flur und schaut Hildegard an: Christian ist weg, der Laptop wieder besetzt
  const stefan = who(st, 'stefan');
  assert.equal(stefan.opt.confiscate, true);
  place(u, 19, 17); post(stefan, 15, 17, 0);
  const talk = run(st, 4000).find(e => e.type === 'talk');
  assert.equal(talk.took, 'christian');
  assert.ok(M['m04-fruehstueck'].lines.stefan.take.includes(talk.say), talk.say);
  assert.deepEqual([u.thing, laptop.count, laptop.free], [null, 0, true]);
  // mit leeren Händen lässt Stefan sie in Ruhe
  run(st, 12_000);
  assert.equal(st.caught, 1);
  // noch einmal abholen und hinsetzen zählt
  away(st); place(u, 17, 29);
  run(st, 7000, [use(0, laptop)]);
  place(u, 20, 6);
  run(st, 3000, [use(0, objs(st, 'c')[0])]);
  assert.deepEqual([u.thing, st.objective.done], [null, 1]);
  // Viktor: wird er abgenommen, steckt er wieder in seinem Versteck (Suchen mit n: 1)
  const hit = objs(st, '3').find(o => o.content === 'hit');
  place(u, hit.x - 1, hit.y);
  run(st, 3500, [use(0, hit)]);
  assert.equal(u.thing, 'viktor');
  place(u, 19, 17); post(stefan, 15, 17, 0); stefan.calmUntil = 0; u.immuneUntil = 0;
  run(st, 4000);
  assert.deepEqual([u.thing, hit.count], [null, 0]);
  away(st); place(u, hit.x - 1, hit.y); run(st, 9000); // Stefan ist fertig mit Reden
  run(st, 3500, [use(0, hit)]);
  assert.equal(u.thing, 'viktor', 'Viktor lässt sich wieder holen');
  // die Uhr
  const t = start('m04-fruehstueck'); away(t);
  const end = run(t, 430_000).find(e => e.type === 'end');
  assert.deepEqual([end.result, end.reason, end.text], ['fail', 'time', M['m04-fruehstueck'].texts.time]);
});

// ---------- Osterfeuer XXL ----------
test('Osterfeuer XXL: sechs Brandherde zu je sieben Bäumen, das Feuer springt von selbst über, Christians Dosenbier beschleunigt es', () => {
  const st = start('m04-osterfeuer', 0, ['christian']), trees = st.objs.filter(o => o.kind === 'tree');
  assert.deepEqual([HERDE.length, trees.length, st.objective.total, st.objective.min, st.mission.finish || null], [6, 42, 42, 21, null]);
  // die Herde liegen so weit auseinander, dass kein Feuer von einem zum anderen springt
  const herd = o => HERDE.findIndex(([x, y]) => o.x >= x && o.x <= x + 5 && o.y >= y && o.y <= y + 4);
  for (const a of trees) for (const b of trees) if (herd(a) !== herd(b)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > st.mission.fire.r, 'Herde getrennt');
  away(st);
  const [hx, hy] = HERDE[2], mitte = objAt(st, hx + 3, hy + 2);
  place(st.units[0], hx + 3, hy + 3);
  const ev = run(st, 22_000, [use(0, mitte)]);
  assert.ok(has(ev, 'ignite') && has(ev, 'fireSpread'));
  assert.equal(trees.filter(o => o.done && herd(o) === 2).length, 7, 'ein Herd brennt nach einmal Zünden ganz');
  assert.equal(st.objective.done, 7, 'die anderen fünf Herde brennen nicht');
  // Dosenbier neben dem frisch gezündeten Baum: springt nach 6 s × 0,4 = 2,4 s über statt nach 6 s
  const mk = () => { const s = start('m04-osterfeuer', 0, ['christian']); away(s); place(s.units[0], HERDE[0][0] + 3, HERDE[0][1] + 3); run(s, 3200, [use(0, objAt(s, HERDE[0][0] + 3, HERDE[0][1] + 2))]); return s; };
  const mit = mk(), evB = run(mit, 4500, [{ type: 'ability', unit: 0, ability: 'beer', target: { x: HERDE[0][0] + 3.5, y: HERDE[0][1] + 3.5 } }]);
  assert.ok(has(evB, 'fireBoost') && has(evB, 'fireSpread'), 'mit Dosenbier');
  assert.equal(has(run(mk(), 4500), 'fireSpread'), false, 'ohne Dosenbier dauert es 6 s');
});

test('Osterfeuer XXL: Hildegard löscht mit dem Gartenschlauch und quatscht fest, erwischt aber nicht; Notausgang engine.js: wer löscht, löscht Baum für Baum zu Ende', () => {
  const st = start('m04-osterfeuer', 0, ['christian']), h = who(st, 'm04-schlauch'), T = ENEMY_TYPES['m04-schlauch'];
  assert.deepEqual([T.face, T.fire, T.catches || null, T.opt.talks], ['hildegard', true, null, 6000]);
  away(st);
  const [hx, hy] = HERDE[1];
  post(h, hx + 7, hy + 2, 0); h.patrol = [{ x: hx + 7, y: hy + 2, wait: 0, dir: null }];
  for (const o of st.objs.filter(q => q.kind === 'tree' && q.x >= hx && q.x <= hx + 5 && q.y >= hy && q.y <= hy + 4)) Object.assign(o, { done: true, litAt: 0, spread: true });
  place(st.units[0], 3, 35); st.units[0].immuneUntil = 1e12;
  assert.equal(st.objective.done, 0);
  const ev = run(st, 150_000), aus = ev.filter(e => e.type === 'doused');
  assert.equal(aus.length, 7, 'alle sieben nacheinander, nicht nur der zuletzt bemerkte');
  assert.ok(aus.every(e => st.enemies[e.enemy] === h));
  assert.ok(ev.some(e => e.type === 'fireSpotted' && T.lines.fire.includes(e.say)), 'ruft: Junge, das ist ein Naturschutzgebiet!');
  assert.match(T.lines.fire.join(' '), /Junge, das ist ein Naturschutzgebiet!/);
  assert.equal(st.objective.done, 0, 'das Ziel zählt live');
  // festquatschen statt erwischen
  const b = start('m04-osterfeuer', 0, ['christian']); away(b);
  post(who(b, 'm04-schlauch'), 10, 35, 180); place(b.units[0], 7, 35);
  const evb = run(b, 5000);
  assert.ok(has(evb, 'talk') && !b.over && b.fine === 0);
});

test('Osterfeuer XXL: der erste Alarm ruft die Feuerwehr, Ranger und Feuerwehr verwarnen dreimal und erwischen dann mit 10.000 Sats Strafe', () => {
  const ernst = st => { st.regie.mahnung = 3; tick(st, 50); }; // die Verwarnungen sind verbraucht
  for (const t of ['m04-ranger', 'm04-feuerwehr']) assert.deepEqual([ENEMY_TYPES[t].catches, ENEMY_TYPES[t].fine, ENEMY_TYPES[t].fire], ['caught', 10_000, true], t);
  assert.deepEqual([M['m04-osterfeuer'].fines, M['m04-osterfeuer'].reinforce, ENEMY_TYPES['m04-ranger'].whistle], [true, 'm04-feuerwehr', 1]);
  const st = start('m04-osterfeuer', 0, ['christian']), u = st.units[0], r = who(st, 'm04-ranger');
  away(st);
  post(r, 20, 35, 180); place(u, 14, 35);
  assert.ok(has(run(st, 8000), 'talk') && !st.over && st.alarm === 0, 'die erste Verwarnung: reden statt Strafe');
  assert.equal(st.regie.mahnung, 1);
  ernst(st); r.calmUntil = 0; u.immuneUntil = 0; u.held = null; post(r, 20, 35, 180); place(u, 14, 35);
  const ev = [];
  for (let t = 0; t < 8000 && !ev.some(e => e.type === 'alert'); t += 50) ev.push(...tick(st, 50));
  assert.ok(has(ev, 'alert') && has(ev, 'fullAlarm'), 'ein Alarm genügt');
  assert.equal(st.alarm, 1);
  place(u, 3, 3); u.immuneUntil = 1e12; // weg und außer Sicht: die Feuerwehr kommt trotzdem
  const ev2 = run(st, 17_000), re = ev2.find(e => e.type === 'reinforce');
  assert.ok(re && re.enemies.length === 2, 'zwei Mann Verstärkung nach 15 s');
  assert.ok(re.enemies.every(i => st.enemies[i].type === 'm04-feuerwehr'));
  // erwischt: Mission vorbei, 10.000 Sats Strafe (auch die Feuerwehr greift zu)
  for (const typ of ['m04-ranger', 'm04-feuerwehr']) {
    const c = start('m04-osterfeuer', 0, ['christian']); away(c); ernst(c);
    const e = who(c, 'm04-ranger'); e.type = typ;
    Object.assign(e, { x: 10.5, y: 35.5, state: 'alert', suspicion: 1, lastSeen: { x: 9.5, y: 35.5 } }); place(c.units[0], 9, 35);
    const end = run(c, 2000).find(x => x.type === 'end');
    assert.deepEqual([end.result, end.reason, end.fine, end.text], ['fail', 'caught', 10_000, M['m04-osterfeuer'].texts.caught], typ);
  }
});

// ---------- Das PS3-Lager ----------
test('PS3-Lager: Micha trägt jeden Turm zurück, den er in fremden Händen sieht; wer nichts trägt, hat Ruhe; fünf am Sperrmüll beenden die Mission', () => {
  const st = start('m04-ps3lager'), u = st.units[0], micha = who(st, 'micha');
  assert.deepEqual([objs(st, 't').length, st.objective.total, st.mission.padArt], [5, 5, 'jahr/m04-ostern/a/q-sperrmuell']);
  assert.ok(st.enemies.every(e => e.opt.confiscate && !e.opt.always));
  away(st);
  const turm = objAt(st, 25, 18);
  place(u, 26, 17);
  run(st, 3500, [use(0, turm)]);
  assert.deepEqual([u.thing, turm.count], ['turm', 1]);
  assert.ok(u.slowK === 1 && st.things.turm.slow < 1 && st.things.turm.clink, 'schwer und klappert');
  post(micha, 29, 17, 180);
  const talk = run(st, 4000).find(e => e.type === 'talk');
  assert.equal(talk.took, 'turm');
  assert.ok(M['m04-ps3lager'].lines.micha.take.includes(talk.say), talk.say);
  assert.deepEqual([u.thing, turm.count], [null, 0], 'der Turm steht wieder an seinem Platz');
  run(st, 12_000);
  assert.equal(st.caught, 1, 'mit leeren Händen lässt Micha einen in Ruhe');
  // abliefern
  away(st);
  for (let k = 0; k < 5; k++) { u.thing = 'turm'; place(u, 9, 14); u.tile = -1; run(st, 2500, [{ type: 'move', unit: 0, to: { x: 4.5, y: 14.5 } }]); }
  assert.deepEqual([st.brought, st.result, st.reason], [5, 'success', 'goal']);
});

// ---------- M&Ms von 2019 ----------
test('M&Ms von 2019: sieben Jahrgänge, jeder aufgegessene bringt Zeit; ohne Essen ist der Vorrat nach 110 s in der Tonne; Essen knistert', () => {
  const m = M['m04-mms'], st = start('m04-mms'), u = st.units[0];
  assert.equal(u.id, 'christian');
  const jahre = Object.entries(m.legend).filter(([, D]) => D.oven).map(([ch, D]) => [ch, D.name]);
  assert.deepEqual(jahre.map(([, n]) => n), ['Jahrgang 2019', 'Jahrgang 2020', 'Jahrgang 2021', 'Jahrgang 2022', 'Jahrgang 2023', 'Jahrgang 2024', 'Jahrgang 2025']);
  assert.deepEqual([st.objective.total, st.oven.until], [7, 110_000]);
  away(st);
  const j = objs(st, '2')[0], ramona = who(st, 'ramona');
  place(u, 14, 26); post(ramona, 16, 28, 0); // drei Kacheln weiter, mit dem Rücken zu Christian
  assert.ok(has(run(st, 1000, [use(0, j)]), 'noise', e => e.kind === 'work' && e.r === 4 && e.enemies.includes(ramona.i)), 'Knistern lockt Ramona an');
  away(st);
  run(st, 6000, [use(0, j)]);
  assert.equal(st.objective.done, 1);
  assert.ok(st.oven.until > 110_000 && st.oven.until <= 126_000, 'der leere Beutel hält Ramona auf');
  const b = start('m04-mms'); away(b);
  const end = run(b, 120_000).find(e => e.type === 'end');
  assert.deepEqual([end.result, end.reason, end.text], ['fail', 'burnt', m.texts.burnt]);
  assert.ok(b.time >= 109_000 && b.time <= 111_000);
});

// ---------- Lüften bei Viktor ----------
test('Lüften bei Viktor: ohne Gasmaske kein Fenster, jeder braucht seine eigene; Viktor macht zu; der Mief füllt die Leiste, der Wäschekorb stellt ihn ab', () => {
  const m = M['m04-lueften'], st = start('m04-lueften', 0, ['christian', 'ramona']), [a, b] = st.units, viktor = who(st, 'viktor');
  assert.deepEqual([objs(st, 'f').length, st.objective.total, viktor.opt.resets, viktor.opt.resetAfter], [4, 4, 'f', 45_000]);
  away(st);
  const f1 = objAt(st, 7, 1), kiste = objs(st, 'm')[0];
  place(a, 7, 2); place(b, 3, 20);
  assert.ok(has(run(st, 300, [use(0, f1)]), 'fail', e => e.reason === 'needs'));
  run(st, 2000, [use(1, kiste)]);
  assert.deepEqual([a.thing, b.thing], [null, 'maske'], 'die Maske hat nur, wer sie geholt hat');
  a.thing = 'maske';
  run(st, 4500, [use(0, f1)]);
  assert.deepEqual([f1.count, a.thing, st.objective.done], [1, 'maske', 1], 'die Maske bleibt auf');
  // nach 45 s geht Viktor von selbst hin und macht zu
  place(a, 40, 26); place(b, 40, 27);
  const ev = run(st, 60_000), re = ev.find(e => e.type === 'reset');
  assert.ok(re && st.enemies[re.enemy] === viktor && re.obj === f1.id);
  assert.ok(m.lines.viktor.reset.includes(re.say), re.say);
  assert.deepEqual([f1.count, st.objective.done], [0, 0]);
  // Mief: neben dem Sockenstapel stehen füllt die Leiste bis zum Abbruch
  const s2 = start('m04-lueften'); away(s2);
  const socke = objAt(s2, 20, 15);
  place(s2.units[0], 21, 15);
  const end = run(s2, 20_000).find(e => e.type === 'end');
  assert.deepEqual([end.result, end.reason, end.text], ['fail', 'meter', m.texts.meter]);
  // wegräumen stellt die Zone ab, die Leiste klingt wieder ab
  const s3 = start('m04-lueften'); away(s3);
  place(s3.units[0], 21, 15);
  run(s3, 3500, [use(0, objAt(s3, 20, 15))]);
  const voll = s3.meter;
  assert.ok(voll > 0.15 && voll < 1 && objAt(s3, 20, 15).done);
  run(s3, 5000);
  assert.ok(s3.meter < voll && !s3.over);
  assert.ok(socke.x === 20);
  // vier offene Fenster gleichzeitig beenden die Mission
  const s4 = start('m04-lueften'); for (const f of objs(s4, 'f')) f.count = 1;
  run(s4, 100);
  assert.deepEqual([s4.result, s4.reason], ['success', 'goal']);
});

// ---------- Der Keller ----------
test('Der Keller: je Lamelle ein frischer Wedel, die Heizung hält im Takt fest, Christian baut die Pyramide wieder auf, was im Leergut ist, bleibt; Hildegard hält auf, wirft aber niemanden hinaus', () => {
  const m = M['m04-keller'], st = start('m04-keller', 0, ['micha']), u = st.units[0], christian = who(st, 'christian');
  assert.deepEqual([st.objective.total, m.strikes, m.theme, christian.opt.resets, christian.opt.resetAfter], [6, undefined, 'keller', 'p', 45_000]);
  away(st);
  // Wedel: einer je Lamelle
  const schrank = objs(st, 'w')[0], lam = objs(st, 'h');
  place(u, 3, 3); run(st, 2500, [use(0, schrank)]);
  assert.equal(u.thing, 'wedel');
  place(u, 23, 4);
  let ev = [];
  for (let k = 0; k < 6 && !lam[0].count; k++) ev = ev.concat(run(st, 5000, [use(0, lam[0])])); // zwischen zwei Heißluft-Stößen
  assert.deepEqual([lam[0].count, u.thing, st.objective.done], [1, null, 1], 'der Wedel ist verbraucht');
  assert.ok(has(run(st, 300, [use(0, lam[1])]), 'fail', e => e.reason === 'needs'));
  // die Heizung bläst alle 10 s für 3 s: wer dann davorsteht, hängt fest
  place(u, 26, 5);
  const blast = run(st, 11_000);
  assert.ok(has(blast, 'zone', e => e.on) && has(blast, 'zoneHit', e => e.text === 'HEISSLUFT!'));
  // Pyramide: drei Etagen, jede Ladung ins Leergut; Christian baut sie nach 45 s wieder auf
  const pyr = objs(st, 'p')[0], leer = objs(st, 'l')[0];
  for (let k = 0; k < 3; k++) {
    u.held = null; place(u, 24, 29); run(st, 4000, [use(0, pyr)]);
    assert.equal(u.thing, 'dosen');
    assert.ok(has(run(st, 300, [use(0, pyr)]), 'fail'), 'mit vollen Händen keine zweite Ladung');
    place(u, 28, 13); run(st, 2500, [use(0, leer)]);
    assert.equal(u.thing, null);
  }
  assert.deepEqual([pyr.count, st.objective.done], [3, 4]);
  place(u, 3, 30);
  const re = run(st, 90_000).find(e => e.type === 'reset');
  assert.ok(re && st.enemies[re.enemy] === christian && m.lines.christian.reset.includes(re.say), re?.say);
  assert.deepEqual([pyr.count, st.objective.done], [0, 4], 'die Pyramide steht wieder, die Dosen im Leergut zählen trotzdem');
  // Hildegard hält auf; auch beim dritten Mal bleibt man, wo man ist, mit dem Wedel in der Hand
  const b = start('m04-keller', 0, ['micha']), v = b.units[0], hilde = who(b, 'hildegard');
  away(b);
  place(v, 3, 3); run(b, 2500, [use(0, objs(b, 'w')[0])]);
  post(hilde, 30, 14, 180);
  for (let t = 0; t < 120_000 && b.caught < 3; t += 50) { if (!v.held && !v.path.length && Math.hypot(v.x - 26.5, v.y - 14.5) > 1) tick(b, 0, [{ type: 'move', unit: 0, to: { x: 26.5, y: 14.5 } }]); tick(b, 50); }
  assert.deepEqual([b.caught, b.thrown, v.thing], [3, 0, 'wedel']);
  assert.ok(m.lines.hildegard.talk.some(l => /Handschuh/.test(l)) && /Handschuh/.test(m.texts.success));
});

// ---------- Gegnertypen, Schauplätze, Texte ----------
test('m04 Schauplätze: fünf eigene Paletten aus vorhandenen Kachelarten, jeder Kachelmaler malt ohne Fehler; draußen (layout.aussen) Rasen und Asphalt', () => {
  const ids = ['m04-pclager', 'm04-schanze', 'm04-ps3lager', 'm04-vorrat', 'm04-wohnung'];
  assert.deepEqual(Object.keys(A.themes), ids);
  const K = { px: (g, c, x, y, w = 1, h = 1) => { assert.match(c, /^#[0-9a-fA-F]{6}$/); assert.ok(x >= 0 && y >= 0 && x + w <= 16 && y + h <= 16, `Pixel außerhalb der Kachel: ${x},${y} ${w}×${h}`); g.n++; }, hash: (x, y, k = 0) => ((x * 7 + y * 13 + k * 31) % 10) / 10 };
  for (const id of ids) {
    const t = THEMES[id], g = { n: 0 };
    assert.equal(t, A.themes[id]);
    for (const k of ['bg', 'f1', 'f2', 'fd', 'w1', 'w2', 'w3', 'wl', 'v1', 'v2', 'v3', 'd1', 'd2']) assert.match(t[k], /^#[0-9a-f]{6}$/i, `${id}.${k}`);
    for (let x = 0; x < 6; x++) t.paint.deco(g, t, { layout: {} }, x, 3, K);
    assert.ok(g.n > 20, `${id}: Deko gemalt`);
    assert.ok(A.themeBg[id]);
  }
  for (const [id, mid] of [['m04-schanze', 'm04-fruehstueck'], ['m04-ps3lager', 'm04-ps3lager']]) {
    const t = THEMES[id], layout = M[mid].layouts[0], g = { n: 0 };
    assert.ok(layout.aussen?.length, `${mid}: layout.aussen`);
    const [x0, y0] = layout.aussen[0];
    assert.notEqual(t.paint.floor(g, t, { layout }, x0, y0, K), false);
    assert.notEqual(t.paint.cover(g, t, { layout }, x0, y0, K), false);
    assert.ok(g.n > 5);
    assert.equal(t.paint.floor(g, t, { layout }, 20, 20, K), false, 'drinnen malt das Thema wie sonst');
    assert.equal(t.paint.cover(g, t, { layout }, 20, 20, K), false);
  }
  assert.deepEqual(A.missions.map(m => m.theme), ['m04-pclager', 'm04-schanze', 'bruch', 'm04-ps3lager', 'm04-vorrat', 'm04-wohnung', 'keller']);
});

test('m04 Texte: Sprüche im Ton der Personen, Stefan sagt nichts über Viktors Geruch, keine Emojis, Schokohase und Putzroboter kommen nicht vor', () => {
  const alles = JSON.stringify(A, (k, v) => (typeof v === 'function' ? undefined : v));
  assert.doesNotMatch(alles, /[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/u, 'keine Emojis');
  assert.doesNotMatch(alles, /Schokohase|Putzroboter|Saugroboter/i);
  assert.doesNotMatch(alles, /TODO|Platzhalter|kommt später/i);
  for (const m of A.missions) for (const l of Object.values(m.lines?.stefan || {}).flat()) assert.doesNotMatch(l, /riech|stink|Geruch|müffel|dusch|Mief|lüft/i, `${m.id}: Stefan redet nie über Viktors Geruch`);
  for (const v of A.missions.flatMap(m => m.layouts[0].variants)) if (v.enemies.some(e => e.type === 'stefan')) assert.doesNotMatch(v.desc, /riech|stink|Geruch|müffel|Mief/i);
  assert.ok(M['m04-lueften'].lines.stefan.talk.every(l => /Kieser|Bulletproof Coffee/.test(l)));
  // die Insider der echten Personen
  assert.match(JSON.stringify(M['m04-ps3lager'].lines.micha), /Die ist noch gut!/);
  assert.match(JSON.stringify(M['m04-ps3lager'].lines.christian), /Wallet/);
  assert.match(JSON.stringify(M['m04-mms']), /2019/);
  assert.match(JSON.stringify(M['m04-mms'].texts), /plus 70 Prozent/i);
  assert.match(JSON.stringify(M['m04-lueften'].lines.viktor), /ausdiskutieren/);
  assert.match(JSON.stringify(M['m04-osterfeuer'].texts), /Naturschutzgebiet/);
  assert.match(JSON.stringify(M['m04-keller'].lines.christian), /Deutschen Bank/);
  // Aufgabe und Regeln nennen die Zahlen, die auch gelten
  const regeln = id => [M[id].hint, ...M[id].tipps.map(t => t.sagt)].join(' ');
  assert.match(regeln('m04-osterfeuer'), /nach 6 s/); assert.equal(M['m04-osterfeuer'].fire.spread, 6000);
  assert.match(M['m04-osterfeuer'].hint, /21 Bäume/); assert.match(M['m04-osterfeuer'].hint, /10\.000 Sats/);
  assert.match(regeln('m04-lueften'), /45 Sekunden/);
  assert.match(regeln('m04-eierversteck'), /einer Minute/);
});
