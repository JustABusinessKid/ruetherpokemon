// Rüther GO × Wall Street, Agent A: Kapitel, Termine, Freischaltung und Belohnungen des Events „New York“, die beiden Notausgang-Blöcke
// (team.lead in js/jahr/kern.js, only in js/quest/engine.js) und die Eigenheiten der acht Missionen, je mit der echten Engine und den
// echten Missionsdaten (Figuren werden dafür an Ort und Stelle gesetzt, wie in test/kraemer-missions.test.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS, RUETHER_BY_ID } from '../../js/data.js';
import { emptySaveV3, catchReward } from '../../js/progress.js';
import { createQuest, tick, questSummary, visibleCone, ENEMY_TYPES } from '../../js/quest/engine.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { makeFighter } from '../../js/battle.js';

const MONAT = J.monat('m01-wallstreet'), A = MONAT.a, EV = A.events[0], M = Object.fromEntries(A.missions.map(m => [m.id, m]));
const at = s => setClock(new Date(s));
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const F = id => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level: 5 });
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  J.setEnv({ getSave: () => s, persist: () => {}, toast: () => {}, popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => null });
  return s;
}
const start = (id, layoutId, variantId, team, seed = 7) => createQuest({ mission: M[id], setup: { layoutId, variantId, mirror: false, seed }, team: team.map(F), rng: rngOf(seed) });
const run = (st, ms, cmds = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += 50) ev.push(...tick(st, 50, t === 0 ? cmds : [])); return ev; };
const has = (ev, type, f = () => true) => ev.some(e => e.type === type && f(e));
const obj = (st, ch, k = 0) => st.objs.filter(o => o.ch === ch)[k];
// Einheit bzw. Gegner fest hinstellen; safe = für Wachen unsichtbar (wie in der Ruhe nach einem Gespräch)
const put = (u, x, y, safe = false) => Object.assign(u, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null, held: null, immuneUntil: safe ? 1e9 : 0 });
const post = (e, x, y, deg) => Object.assign(e, { x: x + 0.5, y: y + 0.5, dir: deg * Math.PI / 180, path: [], goal: null, patrol: [], look: [], wp: 0, state: e.base || 'patrol', home: { x, y, wait: 0, dir: deg * Math.PI / 180 } });
const use = (st, u, o) => ({ type: 'interact', unit: u.i, obj: o.id });
const ok = { result: 'success', score: 1, alarmFree: false };

// ---------- Event: Kapitel, Besetzung, Termine, Belohnungen ----------
test('New York: ein Event mit vier Kapiteln zu je zwei Missionen, acht Missionen mit den festen Kennungen, Besetzung laut Plan', () => {
  assert.equal(A.events.length, 1);
  assert.deepEqual({ id: EV.id, title: EV.title, face: EV.face }, { id: 'm01-newyork', title: 'New York', face: 'viktor' });
  assert.deepEqual(EV.chapters.map(c => [c.title, c.missions]), [
    ['Anreise', ['m01-dach', 'm01-fifth']], ['Hotel und Times Square', ['m01-meeting', 'm01-wallet']],
    ['Börsenparkett', ['m01-kontrolle', 'm01-essen']], ['Die Glocke', ['m01-schichtplan', 'm01-glocke']]]);
  for (const c of EV.chapters) assert.deepEqual(c.reward, { ruether: { rarity: 'episch', skin: 'wallstreet', id: 'random' } }, `${c.id}: Wall-Street-Rüther in Episch`);
  assert.deepEqual(Object.keys(EV.missions), A.missions.map(m => m.id));
  for (const id of ['m01-kontrolle', 'm01-meeting', 'm01-wallet', 'm01-fifth', 'm01-essen', 'm01-glocke']) assert.ok(EV.missions[id] && EVENT_BY_ID[id], `feste Kennung ${id}`);
  assert.deepEqual(A.missions.map(m => m.name), ['Landeplatz Dach', 'Fifth Avenue', 'Vice President, wieder', 'Hardware-Wallet für den Hedgefonds', 'Sicherheitskontrolle', 'Um sechs wird gegessen', 'Der Schichtplan', 'Die Glocke']);
  assert.deepEqual(Object.fromEntries(Object.entries(EV.missions).map(([id, d]) => [id, d.sats])), { 'm01-dach': 4000, 'm01-fifth': 4000, 'm01-meeting': 4000, 'm01-wallet': 4000, 'm01-kontrolle': 4000, 'm01-essen': 4000, 'm01-schichtplan': 4000, 'm01-glocke': 12_000 });
  // Besetzung: bis 3 | Ramona solo | Christian + 1 | Micha + 1 | Viktor solo | Hildegard + 1 | bis 3 | Viktor + 2
  const rule = id => J.teamRule(EV.missions[id]);
  assert.deepEqual([rule('m01-dach').min, rule('m01-dach').max, rule('m01-dach').fixed], [1, 3, null]);
  assert.deepEqual([rule('m01-fifth').fixed, M['m01-fifth'].solo], [['ramona'], 'ramona']);
  assert.deepEqual([rule('m01-kontrolle').fixed, M['m01-kontrolle'].solo], [['viktor'], 'viktor']);
  assert.deepEqual([rule('m01-schichtplan').min, rule('m01-schichtplan').max], [1, 3]);
  for (const [id, lead, more] of [['m01-meeting', 'christian', 1], ['m01-wallet', 'micha', 1], ['m01-essen', 'hildegard', 1], ['m01-glocke', 'viktor', 2]]) {
    const r = rule(id);
    assert.deepEqual([r.lead, r.min, r.max, r.fixed], [[lead], 0, more, null], `${id}: ${lead} ist gesetzt, dazu höchstens ${more}`);
    assert.ok(r.exclude.includes(lead) && r.hint, `${id}: der Gesetzte steht nicht in der Team-Wahl, der Hinweis sagt es`);
  }
  assert.deepEqual(rule('m01-essen').exclude.sort(), ['christian', 'hildegard', 'micha', 'viktor'], 'Um sechs: Micha, Viktor und Christian werden eingesammelt, als Hilfe bleibt Ramona');
  // wer in jeder Variante als Hindernis auf der Karte steht, fliegt in der App aus der Team-Wahl (js/app.js pickEventTeam): hier der Beleg, dass es so ist
  const immer = id => RUETHERS.map(r => r.id).filter(r => M[id].layouts.flatMap(l => l.variants).every(v => v.enemies.some(e => e.type === r)));
  assert.deepEqual([immer('m01-dach'), immer('m01-meeting'), immer('m01-wallet'), immer('m01-glocke'), immer('m01-schichtplan')], [['hildegard'], ['viktor'], ['ramona'], ['hildegard'], []]);
});

test('Termine: vor dem 7.1. ist nichts zu sehen, je Woche ein Kapitel (7., 14., 21., 28.1.), Verpasstes bleibt bis 31.1. spielbar, danach ist das Event weg', () => {
  const save = fresh(), sicht = () => EV.chapters.map(c => c.missions.filter(id => J.missionState(save, MONAT, EV, id) !== 'hidden').length).join('');
  at('2027-01-06T23:59');
  assert.equal(J.eventVisible(MONAT, EV), false);
  assert.equal(sicht(), '0000');
  assert.deepEqual(J.eventView(save, MONAT, EV).chapters, []);
  for (const [tag, soll] of [['2027-01-07T00:00', '2000'], ['2027-01-13T23:59', '2000'], ['2027-01-14T00:00', '2200'], ['2027-01-20T23:59', '2200'], ['2027-01-21T00:00', '2220'], ['2027-01-27T23:59', '2220'], ['2027-01-28T00:00', '2222'], ['2027-01-31T23:59', '2222']]) {
    at(tag);
    assert.equal(J.eventVisible(MONAT, EV), true, tag);
    assert.equal(sicht(), soll, tag);
  }
  // am 31.1. ist jede Mission noch offen (nachspielen), nur das Finale wartet auf den Schichtplan
  assert.deepEqual(Object.keys(EV.missions).map(id => J.missionState(save, MONAT, EV, id)), ['open', 'open', 'open', 'open', 'open', 'open', 'open', 'locked']);
  const v = J.eventView(save, MONAT, EV);
  assert.deepEqual(v.chapters.map(c => c.title), ['Anreise', 'Hotel und Times Square', 'Börsenparkett', 'Die Glocke']);
  assert.ok(v.chapters[3].missions[1].lock.includes('Schichtplan'));
  at('2027-02-01T00:00');
  assert.equal(J.eventVisible(MONAT, EV), false);
  assert.equal(sicht(), '0000');
  setClock(null);
});

test('Belohnungen: 4.000 Sats je Mission und 12.000 für das Finale (einmalig, danach 10 %), je Kapitel ein Wall-Street-Rüther in Episch, das Finale erst nach dem Schichtplan', () => {
  const save = fresh(), box = () => save.box.length;
  at('2027-01-30T12:00');
  let sats = save.sats, n = box();
  let r = J.finishMission(save, 'm01-dach', { result: 'fail', score: 0 });
  assert.deepEqual([r.reward.sats, r.first, save.sats - sats], [0, false, 0], 'gescheitert zahlt nichts');
  r = J.finishMission(save, 'm01-dach', ok);
  assert.deepEqual([r.reward.sats, r.first, save.sats - sats, r.gained.length, box() - n], [4000, true, 4000, 0, 0], 'erste Mission: 4.000, das Kapitel fehlt noch');
  r = J.finishMission(save, 'm01-dach', ok);
  assert.deepEqual([r.reward.sats, r.first, save.sats - sats], [400, false, 4400], 'Wiederholung: 10 %');
  r = J.finishMission(save, 'm01-fifth', ok);
  assert.deepEqual(r.gained.map(g => g.title), ['Kapitel geschafft: Anreise']);
  assert.equal(box() - n, 1, 'Kapitel 1 geschafft: ein Rüther dazu');
  const neu = save.box.at(-1);
  assert.equal(neu.rarity, 'episch');
  assert.equal(neu.skin || null, EXT.skins.wallstreet ? 'wallstreet' : null, 'Variante wallstreet, sobald Agent B sie angelegt hat; ohne sie bricht nichts');
  r = J.finishMission(save, 'm01-fifth', ok);
  assert.equal(box() - n, 1, 'kein zweiter Kapitel-Rüther');
  // die übrigen Kapitel
  for (const [a, b] of [['m01-meeting', 'm01-wallet'], ['m01-kontrolle', 'm01-essen']]) { J.finishMission(save, a, ok); assert.equal(J.finishMission(save, b, ok).gained.length, 1); }
  assert.equal(box() - n, 3);
  assert.equal(J.missionState(save, MONAT, EV, 'm01-glocke'), 'locked');
  J.finishMission(save, 'm01-schichtplan', ok);
  assert.equal(J.missionState(save, MONAT, EV, 'm01-glocke'), 'open', 'nach dem Schichtplan ist das Finale frei');
  sats = save.sats;
  r = J.finishMission(save, 'm01-glocke', ok);
  assert.deepEqual([r.reward.sats, save.sats - sats], [12_000, 12_000], 'Finale: 12.000');
  assert.deepEqual(r.gained.map(g => [g.title, !!g.final]), [['Kapitel geschafft: Die Glocke', false], ['New York: alles geschafft', true]]);
  assert.equal(box() - n, 4, 'vier Kapitel, vier Rüther');
  assert.equal(J.finishMission(save, 'm01-glocke', ok).reward.sats, 1200);
  const v = J.eventView(save, MONAT, EV);
  assert.deepEqual({ done: v.done, total: v.total, chap: v.chapters.map(c => c.got), fin: v.final.got }, { done: 8, total: 8, chap: [true, true, true, true], fin: true });
  // nach dem Fenster bleibt das Erspielte, auch für Agent B (Erfolg „Die Glocke“: c.done('m01-glocke'))
  at('2027-02-03T12:00');
  assert.equal(save.questLog['m01-glocke'].done, true);
  setClock(null);
});

// ---------- Notausgang 1: team.lead (js/jahr/kern.js teamRule, js/app.js onStart) ----------
test('team.lead: gesetzte Rüther zählen zum Team, stehen aber nicht zur Wahl; ohne lead bleibt die Regel Wort für Wort die alte', () => {
  assert.deepEqual(J.teamRule({ team: { min: 1, max: 2, exclude: ['viktor'] } }), { min: 1, max: 2, exclude: ['viktor'], fixed: null, hint: '' });
  assert.deepEqual(J.teamRule({}), { min: 1, max: 3, exclude: [], fixed: null, hint: '' });
  assert.deepEqual(J.teamRule({ team: { lead: ['christian'], min: 1, max: 2 } }), { min: 0, max: 1, exclude: ['christian'], fixed: null, hint: '', lead: ['christian'] });
  assert.deepEqual(J.teamRule({ team: { lead: ['viktor'], min: 2, max: 3, exclude: ['hildegard'], hint: 'x' } }), { min: 1, max: 2, exclude: ['viktor', 'hildegard'], fixed: null, hint: 'x', lead: ['viktor'] });
  assert.deepEqual(J.teamRule({ team: { lead: ['hildegard'], max: 2, only: ['hildegard', 'ramona'] } }).exclude.sort(), ['christian', 'hildegard', 'micha', 'viktor']);
  // unbekannte Namen fallen heraus, solo und fixed gehen vor
  assert.equal(J.teamRule({ team: { lead: ['niemand'] } }).lead, undefined);
  assert.deepEqual(J.teamRule({ solo: 'ramona', team: { lead: ['christian'] } }).fixed, ['ramona']);
  assert.deepEqual(J.teamRule({ team: { fixed: ['micha', 'ramona'], lead: ['christian'] } }).fixed, ['micha', 'ramona']);
});

// ---------- Notausgang 2: only (js/quest/engine.js checkUse) ----------
test('Die Glocke läutet nur Viktor (only): jeder andere bekommt die Meldung, Viktor läutet; Objekte ohne only benutzt weiter jeder', () => {
  const st = start('m01-glocke', 'boerse', 'eroeffnung', ['viktor', 'christian']), [viktor, christian] = st.units, bell = obj(st, 'b'), pult = obj(st, 'r');
  assert.equal(st.legend.b.only, 'viktor');
  put(christian, bell.x, bell.y + 1, true); put(viktor, bell.x + 1, bell.y + 1, true);
  let ev = run(st, 1000, [use(st, christian, bell)]);
  assert.ok(has(ev, 'fail', e => e.reason === 'only' && e.unit === christian.i && /Viktor/.test(e.text)), 'Christian darf nicht');
  assert.equal(christian.busy, null);
  ev = run(st, 6000, [use(st, viktor, bell)]);
  assert.ok(has(ev, 'use', e => e.ch === 'b' && e.unit === viktor.i && e.text === 'BIMM! BIMM! BIMM!'));
  assert.equal(bell.count, 1);
  assert.equal(st.objective.done, 1, 'eins von drei Zielen');
  // das Regiepult hat kein only: Christian startet die Übertragung und bekommt den Balkonschlüssel
  put(christian, pult.x - 1, pult.y, true);
  run(st, 5000, [use(st, christian, pult)]);
  assert.deepEqual([pult.count, christian.thing, st.objective.done], [1, 'schluessel', 2]);
});

// ---------- Eigenheiten der Missionen ----------
test('Landeplatz Dach: Hildegard kommt nach 30 s und läuft dem Rüther nach; nach dem zweiten Gespräch hat sie genug und lässt alle in Ruhe, niemand wird zurückgeworfen', () => {
  const st = start('m01-dach', 'ost', 'essen', ['christian']), u = st.units[0], h = st.enemies.find(e => e.type === 'hildegard');
  for (const e of st.enemies) if (e !== h) post(e, 36, 22, 0); // die Security steht derweil im Technikraum
  const h0 = { x: h.x, y: h.y };
  run(st, 29_000);
  assert.deepEqual([h.x, h.y, st.caught], [h0.x, h0.y, 0], 'vor ihrer Zeit rührt sie sich nicht');
  put(u, 20, 20);
  const ev = run(st, 180_000);
  const talks = ev.filter(e => e.type === 'talk' && e.enemy === h.i);
  assert.equal(talks.length, 2, 'genau zweimal, dann ist Ruhe');
  assert.ok(/Essen|gegessen|Suppe|Hunger/.test(talks[0].say), 'Hildegard ruft zum Essen');
  assert.ok(talks.every(e => e.ms <= 3500), 'kurz');
  assert.ok(has(ev, 'regie', e => /Hildegard hat aufgegeben/.test(e.msg)), 'und das steht auch da');
  assert.equal(st.thrown, 0);
  assert.equal(M['m01-dach'].padArt, 'q-saucer', 'auf der Plattform steht die Haunebu');
});

test('Fifth Avenue: Christian beachtet Ramona erst mit Tüte; dann sperrt er die Karte: Tüte zurück in den Laden, 400 Sats weg (summary.cost)', () => {
  const st = start('m01-fifth', 'avenue', 'nachmittag', ['ramona']), u = st.units[0], c = st.enemies.find(e => e.type === 'christian'), shop = obj(st, 'j');
  assert.deepEqual([c.opt.confiscate, c.opt.cost, !!c.opt.always], [true, 400, false]);
  for (const e of st.enemies) if (e !== c) post(e, 40, 20, 0);
  post(c, 20, 12, 0); put(u, 23, 12);
  let ev = run(st, 8000);
  assert.equal(has(ev, 'talk'), false, 'ohne Tüte schaut er durch sie hindurch');
  assert.equal(questSummary(st).cost, undefined, 'ohne Kartensperre steht nichts im Ergebnis');
  Object.assign(u, { thing: 'tuete', thingFrom: shop.id }); shop.count = 1; shop.done = true;
  ev = run(st, 8000);
  const talk = ev.find(e => e.type === 'talk');
  assert.deepEqual([talk.enemy, talk.took, talk.cost], [c.i, 'tuete', 400]);
  assert.ok(M['m01-fifth'].lines.christian.take.includes(talk.say) && M['m01-fifth'].lines.christian.take[0].startsWith('Das Konto ist für Bitcoin'));
  assert.deepEqual([u.thing, shop.count, shop.free, st.cost], [null, 0, true, 400], 'die Tüte steht wieder im Laden und ist schon bezahlt');
  // Buchung: 4.000 minus 400; Agent B erkennt „ohne Kartensperre“ an summary.cost
  const save = fresh(), sum = { ...questSummary(st), result: 'success', score: 5 };
  at('2027-01-08T12:00');
  assert.equal(sum.cost, 400);
  const before = save.sats;
  J.finishMission(save, 'm01-fifth', sum);
  assert.equal(save.sats - before, 3600);
  setClock(null);
  // nur Christian kostet Sats: Detektive halten nur auf
  assert.ok(M['m01-fifth'].layouts.flatMap(l => l.variants).flatMap(v => v.enemies).every(e => (e.type === 'christian') === !!e.cost));
});

test('Fifth Avenue: fünf Tüten aus sechs Läden, je Laden eine; die fünfte auf der Plattform beendet die Mission', () => {
  const st = start('m01-fifth', 'kaufhaus', 'nachmittag', ['ramona']), u = st.units[0], pad = st.pads[0];
  for (const e of st.enemies) post(e, 37, 2, 0);
  assert.equal('jhsmpe'.split('').filter(ch => obj(st, ch) && st.legend[ch].gives === 'tuete' && st.legend[ch].n === 1).length, 6);
  for (const ch of 'jhsmp') {
    const o = obj(st, ch);
    put(u, o.x + (o.x > 20 ? -1 : 1) * (o.x === 18 || o.x === 38 ? -1 : 0), o.y + (o.y < 5 ? 1 : o.y > 20 ? -1 : 0), true);
    if (Math.hypot(u.x - o.x - 0.5, u.y - o.y - 0.5) > 1.2) put(u, o.x - 1, o.y, true);
    run(st, 4500, [use(st, u, o)]);
    assert.equal(u.thing, 'tuete', `Laden ${ch}`);
    assert.ok(has(run(st, 200, [use(st, u, o)]), 'fail'), 'kein Laden gibt eine zweite her');
    put(u, pad.x, pad.y, true);
    run(st, 300);
  }
  assert.deepEqual([st.brought, st.result, st.reason], [5, 'success', 'goal']);
});

test('Vice President, wieder: Viktor läuft dem Nächsten nach und diskutiert, nach dem zweiten Mal wartet er vor der Tür; getauschte Folien bleiben getauscht; wenn alle auf die Leinwand schauen, sieht keiner zur Seite', () => {
  const st = start('m01-meeting', 'etage', 'neun', ['christian', 'micha']), [christian, micha] = st.units, v = st.enemies.find(e => e.type === 'viktor');
  assert.deepEqual([v.opt.stalks, v.opt.start, M['m01-meeting'].timeMs], [true, 30_000, 300_000]);
  // Takt: 12 s aufmerksam, 8 s schauen die vier am Tisch zur Leinwand (Kegel aus)
  const bank = st.enemies.filter(e => e.type === 'm01-banker');
  assert.equal(bank.length, 4);
  run(st, 5000);
  assert.ok(bank.every(e => !e.away && visibleCone(st, e.i).length > 0));
  run(st, 9000);
  assert.ok(bank.every(e => e.away && visibleCone(st, e.i).length === 0), 'bei 14 s schauen alle auf die Leinwand');
  // Viktor: Micha stellt sich ihm in den Weg und diskutiert, Christian bleibt frei
  put(christian, 39, 23, true); put(micha, 10, 22);
  const ev = run(st, 40_000);
  const talk = ev.find(e => e.type === 'talk' && e.enemy === v.i);
  assert.ok(talk && talk.unit === micha.i && M['m01-meeting'].lines.viktor.talk.includes(talk.say), 'Viktor will mit ins Meeting');
  assert.equal(has(ev, 'talk', e => e.unit === christian.i), false);
  put(micha, 10, 22);
  const ev1 = run(st, 90_000);
  assert.equal(ev.concat(ev1).filter(e => e.type === 'talk' && e.enemy === v.i).length, 2);
  assert.ok(has(ev.concat(ev1), 'regie', e => /Viktor wartet/.test(e.msg)));
  // Handouts getauscht: Der Assistent kommt auf seiner Runde vorbei und lässt sie liegen
  const b = start('m01-meeting', 'etage', 'neun', ['christian']), c = obj(b, 'c');
  put(b.units[0], 39, 7, true);
  Object.assign(c, { count: 1, done: true, doneAt: 0 });
  const ev2 = run(b, 60_000);
  assert.equal(has(ev2, 'reset'), false);
  assert.deepEqual([c.count, b.objective.done], [1, 1]);
});

test('Hardware-Wallet: Ramona nimmt Kartons ab („Feierabend!“) bzw. trägt den vom Handelstisch zurück; die Zugangskarte öffnet die Seitentür zum Serverraum', () => {
  const st = start('m01-wallet', 'turm', 'feierabend', ['micha']), u = st.units[0], r = st.enemies.find(e => e.type === 'ramona'), src = obj(st, 'q');
  for (const e of st.enemies) if (e !== r) post(e, 2, 2, 180);
  post(r, 13, 20, 0); put(u, 16, 20);
  assert.equal(has(run(st, 6000), 'talk'), false, 'ohne Karton lässt sie Micha in Ruhe');
  Object.assign(u, { thing: 'karton', thingFrom: src.id }); src.count = 1;
  const talk = run(st, 6000).find(e => e.type === 'talk');
  assert.deepEqual([talk.enemy, talk.took], [r.i, 'karton']);
  assert.ok(/Feierabend|raus|fünf/.test(talk.say));
  assert.equal(u.thing, null);
  // Variante Überstunden: was auf dem Handelstisch steht, trägt sie auf ihrer Runde zurück
  const b = start('m01-wallet', 'turm', 'ueberstunden', ['micha']), z = obj(b, 'z');
  put(b.units[0], 3, 21, true);
  Object.assign(z, { count: 1, done: true, doneAt: 0 });
  const ev = run(b, 70_000);
  assert.ok(has(ev, 'reset', e => e.obj === z.id && M['m01-wallet'].lines.ramona.reset.includes(e.say)));
  assert.equal(z.count, 0);
  assert.ok(M['m01-wallet'].layouts.every(l => l.variants.find(v => v.id === 'ueberstunden').enemies.find(e => e.type === 'ramona').resets === 'z'));
  // Schlüssel: die Zugangskarte schließt die Tür L auf
  const c = start('m01-wallet', 'turm', 'feierabend', ['micha']), d = c.doors.find(x => x.locked), m = c.units[0];
  put(m, d.x - 1, d.y, true);
  assert.ok(has(run(c, 500, [{ type: 'door', unit: 0, door: d.id }]), 'fail', e => e.reason === 'locked'));
  m.thing = 'zugang';
  run(c, 500, [{ type: 'door', unit: 0, door: d.id }]);
  assert.deepEqual([d.locked, m.thing], [false, null]);
});

test('Sicherheitskontrolle: Der Spürhund riecht rundum, auch nach hinten; im Nebel eines Deo-Spenders (Deckung) riecht er Viktor nicht; die Dose mit Leckerli lockt ihn weg; je Schleuse höchstens ein Hund', () => {
  const T = ENEMY_TYPES['m01-spuerhund'];
  assert.deepEqual([T.angle, T.sight, T.bark], [360, 5, true]);
  const mk = () => { const st = start('m01-kontrolle', 'besucher', 'morgen', ['viktor']); for (const e of st.enemies.slice(1)) post(e, 43, 18, 0); return st; };
  // offen stehen, drei Kacheln hinter dem Hund (er schaut nach Osten, Viktor steht westlich)
  let st = mk(), dog = st.enemies[0], u = st.units[0];
  post(dog, 12, 6, 0); put(u, 9, 6);
  let ev = run(st, 6000);
  assert.ok(has(ev, 'talk', e => e.enemy === dog.i && e.unit === 0), 'von hinten gerochen');
  assert.equal(st.caught, 1);
  // gleiche Entfernung, aber im Deo-Nebel (Kachel ~ bei 9,5)
  st = mk(); dog = st.enemies[0]; u = st.units[0];
  assert.equal(M['m01-kontrolle'].layouts[0].map[5][9], '~');
  post(dog, 12, 6, 0); put(u, 9, 5);
  ev = run(st, 8000);
  assert.equal(has(ev, 'talk') || has(ev, 'suspicious'), false, 'im Nebel ist Viktor für den Hund nicht da');
  // Dose schütteln: drei Sekunden später läuft der Hund hin
  st = mk(); dog = st.enemies[0]; u = st.units[0];
  post(dog, 13, 15, 0); const dose = obj(st, 'l', 1); put(u, dose.x + 1, dose.y, true);
  ev = run(st, 6000, [use(st, u, dose)]);
  assert.ok(has(ev, 'bang') && has(ev, 'noise', e => e.kind === 'bang' && e.enemies.includes(dog.i)), 'das Klappern lockt den Hund');
  assert.equal(u.thing, null, 'die Hände bleiben frei für Wanne und Ausweis');
  for (const v of M['m01-kontrolle'].layouts.flatMap(l => l.variants)) assert.equal(v.enemies.filter(e => e.type === 'm01-spuerhund').length, 3, v.id);
  // drei Kontrollpunkte; der dritte beendet die Mission
  st = mk(); u = st.units[0];
  for (const e of st.enemies) post(e, 43, 18, 0);
  put(u, 11, 10, true); run(st, 4000, [use(st, u, obj(st, 'a'))]);
  assert.equal(st.objective.done, 1);
  u.thing = 'wanne'; put(u, 30, 11, true); run(st, 4000, [use(st, u, obj(st, 'x'))]);
  u.thing = 'ausweis'; put(u, 37, 10, true); run(st, 4000, [use(st, u, obj(st, 'e'))]);
  assert.deepEqual([st.objective.done, st.result], [3, 'success']);
});

test('Um sechs wird gegessen: Wer mit einem Jungen an der Hand erwischt wird, verliert ihn; der steht wieder an seinem Ort und lässt sich neu holen. Christian steckt in genau einer der vier Telefonecken', () => {
  const st = start('m01-essen', 'parkett', 'handel', ['hildegard', 'ramona']), u = st.units[0], m = obj(st, 'm'), sitz = obj(st, '1');
  const taker = st.enemies.find(e => e.opt.confiscate);
  for (const e of st.enemies) if (e !== taker) post(e, 40, 14, 0);
  post(taker, 35, 10, 0);
  put(u, m.x - 1, m.y, true);
  run(st, 3500, [use(st, u, m)]);
  assert.deepEqual([u.thing, m.count], ['micha', 1]);
  put(u, 38, 10); // dem Broker vor die Füße
  const talk = run(st, 6000).find(e => e.type === 'talk');
  assert.deepEqual([talk.enemy, talk.took], [taker.i, 'micha']);
  assert.ok(M['m01-essen'].lines['m01-broker'].take.includes(talk.say));
  assert.deepEqual([u.thing, m.count], [null, 0], 'Micha steht wieder am Terminal');
  put(u, m.x - 1, m.y, true);
  run(st, 3500, [use(st, u, m)]);
  assert.equal(u.thing, 'micha');
  put(u, sitz.x + 1, sitz.y, true);
  run(st, 3000, [use(st, u, sitz)]);
  assert.deepEqual([st.objective.done, st.objective.total, u.thing], [1, 3, null]);
  // Christian: vier Telefonecken, ein Treffer, eine Falle; er telefoniert unterwegs weiter (clink)
  const ecken = st.objs.filter(o => o.ch === 'c');
  assert.deepEqual([ecken.length, ecken.filter(o => o.content === 'hit').length, ecken.filter(o => o.content === 'trap').length], [4, 1, 1]);
  assert.ok(M['m01-essen'].things.christian.clink.ms > 0);
  assert.deepEqual([M['m01-essen'].timeMs, M['m01-essen'].layouts.map(l => l.id)], [360_000, ['parkett', 'hotel']], 'sechs Minuten bis sechs; eine Karte Parkett, eine Hotel');
  // Punkt sechs
  const b = start('m01-essen', 'hotel', 'handel', ['hildegard']);
  put(b.units[0], 2, 2, true);
  for (let t = 0; t < 361_000 && !b.over; t += 250) tick(b, 250);
  assert.deepEqual([b.result, b.reason], ['fail', 'time']);
});

test('Der Schichtplan: im Takt der Sprechchöre schauen die Wachen am Haupteingang nicht hin; das Megafon lockt sie ins Camp; Stefan redet über das Camp, nie über Viktors Geruch', () => {
  const st = start('m01-schichtplan', 'haupt', 'vormittag', ['christian']), u = st.units[0], [w1, w2] = st.enemies;
  assert.deepEqual([M['m01-schichtplan'].takt.a, M['m01-schichtplan'].takt.b, M['m01-schichtplan'].takt.label], [14_000, 7000, 'Sprechchor im Camp']);
  put(u, 3, 25, true);
  run(st, 10_000);
  assert.ok(!w1.away && !w2.away && visibleCone(st, w1.i).length > 0);
  run(st, 6000);
  assert.ok(w1.away && w2.away && visibleCone(st, w1.i).length === 0 && visibleCone(st, w2.i).length === 0, 'Sprechchor: beide Kegel sind aus');
  // Megafon: Knall nach 3 s, alle in Hörweite laufen ins Camp
  run(st, 6000); // Sprechchor vorbei
  const f = obj(st, 'f');
  put(u, f.x, f.y + 1, true);
  const ev = run(st, 6000, [use(st, u, f)]);
  const bang = ev.find(e => e.type === 'noise' && e.kind === 'bang');
  assert.ok(has(ev, 'bang', e => e.text === 'WIR SIND DIE 99 PROZENT!') && bang.enemies.includes(w1.i) && bang.enemies.includes(w2.i), 'beide Wachen kommen ins Camp');
  assert.equal(st.objective.done, 0, 'das Megafon zählt nicht zum Ziel');
  // Stefan steht in jeder Variante von Kapitel 4 vor dem Eingang, mit eigenen Sprüchen
  for (const id of ['m01-schichtplan', 'm01-glocke']) {
    assert.ok(M[id].layouts.flatMap(l => l.variants).every(v => v.enemies.some(e => e.type === 'stefan') && v.enemies.some(e => e.type === 'm01-demonstrant')), `${id}: Camp in jeder Variante`);
    const alle = Object.values(M[id].lines.stefan).flat().join(' ');
    assert.ok(/Kieser/.test(alle) && /Bulletproof Coffee/.test(alle));
    assert.equal(/riech|stink|Geruch|dusch|Deo|Mief/i.test(alle), false, 'Stefan sagt nichts über Viktors Geruch');
  }
  // beide Ziele: Schichtplan (hinter der verschlossenen Seitentür oder durch die Umkleide) und Kamera mit Zange
  const s = obj(st, 's'), c = obj(st, 'c');
  put(u, s.x + 1, s.y, true); run(st, 4500, [use(st, u, s)]);
  put(u, c.x, c.y + 1, true);
  assert.ok(has(run(st, 300, [use(st, u, c)]), 'fail', e => e.reason === 'needs'), 'ohne Zange geht die Kamera nicht ab');
  u.thing = 'zange'; run(st, 4500, [use(st, u, c)]);
  assert.deepEqual([st.objective.done, st.result], [2, 'success']);
});

test('Die Glocke: der Wolf vom Parkett hält höchstens dreieinhalb Sekunden fest und kostet 500 Sats, höchstens zweimal; Hildegard kommt nach 90 s; der Balkon ist verschlossen, bis jemand den Schlüssel vom Regiepult holt', () => {
  const st = start('m01-glocke', 'boerse', 'eroeffnung', ['viktor', 'christian', 'micha']), [viktor, christian] = st.units;
  const wolf = st.enemies.find(e => e.type === 'm01-wolf'), h = st.enemies.find(e => e.type === 'hildegard');
  assert.deepEqual([ENEMY_TYPES['m01-wolf'].special, wolf.opt.talks, wolf.opt.cost, h.opt.stalks, h.opt.start], [true, 3500, 500, true, 90_000]);
  assert.ok(M['m01-glocke'].layouts.flatMap(l => l.variants).every(v => v.enemies.filter(e => e.type === 'm01-wolf').length === 1 && v.enemies.find(e => e.type === 'm01-wolf').patrol.length >= 4), 'der Wolf patrouilliert in jeder Variante');
  for (const e of st.enemies) if (e !== wolf) post(e, 52, 31, 0);
  for (const x of st.units) put(x, 3, 29, true);
  post(wolf, 17, 8, 0); put(christian, 20, 8);
  const talk = run(st, 5000).find(e => e.type === 'talk');
  assert.deepEqual([talk.enemy, talk.ms, talk.cost, st.cost], [wolf.i, 3500, 500, 500]);
  assert.ok(M['m01-glocke'].tipps.some(t => /500 Sats/.test(t.sagt)), 'und das wird vorher gesagt');
  for (let k = 0; k < 6; k++) { post(wolf, 17, 8, 0); put(christian, 20, 8); run(st, 12_000); }
  assert.equal(st.cost, 1000, 'nach dem zweiten Mal legt er auf');
  // Balkon: Tür L, Schlüssel = Sache vom Regiepult
  const d = st.doors.find(x => x.locked), pult = obj(st, 'r'), kanone = obj(st, 'n'), stapel = obj(st, 'z'), bell = obj(st, 'b');
  assert.equal(st.doors.filter(x => x.locked).length, 1);
  put(viktor, pult.x - 1, pult.y, true); run(st, 4500, [use(st, viktor, pult)]);
  assert.equal(viktor.thing, 'schluessel');
  put(viktor, d.x, d.y + 1, true); run(st, 500, [{ type: 'door', unit: 0, door: d.id }]);
  assert.equal(d.locked, false);
  // Konfettikanone mit Aktienzertifikaten laden, dann läutet Viktor: Erfolg
  put(viktor, stapel.x + 1, stapel.y, true); run(st, 3000, [use(st, viktor, stapel)]);
  put(viktor, kanone.x, kanone.y + 1, true); run(st, 4000, [use(st, viktor, kanone)]);
  put(viktor, bell.x, bell.y + 1, true);
  const ev = run(st, 6000, [use(st, viktor, bell)]);
  assert.deepEqual([st.objective.done, st.objective.total, st.result], [3, 3, 'success']);
  assert.ok(ev.find(e => e.type === 'end').text.startsWith('BIMM. BIMM. BIMM. Viktor läutet die Glocke'));
});
