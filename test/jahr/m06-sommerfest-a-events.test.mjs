// Sommerfest auf der Schanze, Agent A: Termine, Freischaltung, Besetzung und Belohnungen der sechs Missionen über den echten Rahmen
// (js/jahr/kern.js), die Event-Fähigkeit „Dunstglocke“ und der Notausgang-Block der Engine („Mücken meiden Viktor“, stalkStep).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import a from '../../js/jahr/m06-sommerfest/missionen.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS, RUETHER_BY_ID } from '../../js/data.js';
import { emptySaveV3, catchReward, visiblePool, abilityLevel, equipAbility, loadoutFor, questSats, migrate } from '../../js/progress.js';
import { createQuest, tick, abilityTargets, abilitiesFor } from '../../js/quest/engine.js';
import { EVENT_ABILITIES, params } from '../../js/quest/abilities.js';
import { makeFighter } from '../../js/battle.js';
import { seededRng } from '../../js/quests.js';

const MONAT = J.monat('m06-sommerfest'), EV = a.events[0];
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 0;
  J.setEnv({ getSave: () => s, persist: () => {}, toast: () => {}, online: null });
  return s;
}
const ok = { result: 'success', score: 1, alarmFree: true };
const sichtbar = save => J.eventView(save, MONAT, EV).chapters.flatMap(c => c.missions.map(q => q.id));

test('Termine laut Plan: 1.6., 8.6., 15.6., 22.6., 26.6., 30.6.; vor dem Termin ist eine Mission nirgends zu sehen, nach dem 30.6. bleibt nur die Nachfrist des Finales, am 4.7. alles weg', () => {
  const save = fresh();
  assert.deepEqual(Object.entries(EV.missions).map(([id, d]) => [id, d.from]), [['m06-woche1', '2027-06-01'], ['m06-woche2', '2027-06-08'], ['m06-woche3', '2027-06-15'],
    ['m06-woche4', '2027-06-22'], ['m06-gewitter', '2027-06-26'], ['m06-finale', '2027-06-30']]);
  assert.deepEqual(a.missions.map(m => m.name), ['Grillkohle', 'Das Planschbecken', 'Die Rubberts kommen', 'Mückenabwehr', 'Gewitter', 'Das Sommerfest']);
  at('2027-05-31T23:59');
  assert.equal(J.eventVisible(MONAT, EV), false);
  assert.ok(Object.keys(EV.missions).every(id => J.missionState(save, MONAT, EV, id) === 'hidden'));
  for (const [tag, n] of [['2027-06-01T00:00', 1], ['2027-06-07T23:59', 1], ['2027-06-08T00:00', 2], ['2027-06-15T12:00', 3], ['2027-06-22T12:00', 4], ['2027-06-25T23:59', 4], ['2027-06-26T00:00', 5], ['2027-06-29T23:59', 5], ['2027-06-30T00:00', 6], ['2027-06-30T23:59', 6]]) {
    at(tag);
    assert.deepEqual(sichtbar(save), Object.keys(EV.missions).slice(0, n), tag);
    assert.ok(sichtbar(save).every(id => J.missionState(save, MONAT, EV, id) === 'open'), 'nichts ist gesperrt: Was da ist, ist spielbar');
  }
  // das Finale hängt an keiner anderen Mission (wer eine Woche verpasst hat, feiert trotzdem), die Wochen bleiben bis zum 30.6. nachspielbar
  assert.ok(Object.values(EV.missions).every(d => !d.needs && !d.to && !d.hq));
  // Nachfrist des Finales (nach: 3): Vom 1. bis zum 3.7. steht nur noch das Sommerfest da
  for (const t of ['2027-07-01T00:00', '2027-07-03T23:59']) { at(t); assert.deepEqual([J.eventVisible(MONAT, EV), sichtbar(save)], [true, ['m06-finale']], t); }
  at('2027-07-04T00:00');
  assert.equal(J.eventVisible(MONAT, EV), false);
  assert.equal(J.missionState(save, MONAT, EV, 'm06-finale'), 'hidden');
  setClock(null);
});

test('Kapitel, Besetzung und Belohnungstabellen: zwei Kapitel, Christian und Micha allein, Viktor mit Hildegard und Ramona, das Finale zu fünft', () => {
  assert.deepEqual(EV.chapters.map(c => [c.id, c.title, c.missions]), [['vorbereitung', 'Die Vorbereitung', ['m06-woche1', 'm06-woche2', 'm06-woche3', 'm06-woche4']], ['fest', 'Das Fest', ['m06-gewitter', 'm06-finale']]]);
  const R = id => J.teamRule(EV.missions[id]);
  assert.deepEqual([R('m06-woche1').fixed, R('m06-woche2').fixed], [['christian'], ['micha']]);
  assert.deepEqual({ min: R('m06-woche3').min, max: R('m06-woche3').max, exclude: R('m06-woche3').exclude, fixed: R('m06-woche3').fixed }, { min: 1, max: 3, exclude: [], fixed: null });
  assert.deepEqual(R('m06-woche4').fixed, ['viktor', 'hildegard', 'ramona']);
  assert.deepEqual({ min: R('m06-gewitter').min, max: R('m06-gewitter').max, exclude: R('m06-gewitter').exclude }, { min: 2, max: 3, exclude: ['ramona', 'hildegard'] });
  assert.deepEqual(R('m06-finale').fixed, ['christian', 'hildegard', 'micha', 'viktor', 'ramona']);
  for (const m of a.missions) { assert.equal(J.findMission(m.id).ev, EV); assert.equal(m.solo || null, EV.missions[m.id].solo || null, `${m.id}: solo an Mission und Event gleich`); }
  // wer auf der Karte steht, ist in keiner festen Besetzung: Rüther als Hindernis nie doppelt
  for (const m of a.missions) { const fix = R(m.id).fixed || [], ex = R(m.id).exclude; for (const v of m.layouts[0].variants) for (const e of v.enemies) if (RUETHER_BY_ID[e.type]) assert.ok(!fix.includes(e.type) && (fix.length || ex.includes(e.type) || m.id === 'm06-woche3'), `${m.id}: ${e.type}`); }
  assert.deepEqual(Object.keys(EV.missions).map(id => [questSats(id).base, EV.missions[id].sats]), [[400, 4000], [400, 4000], [400, 4000], [400, 4000], [600, 6000], [1200, 12_000]]);
});

test('Belohnungen: Wochen 4.000 Sats mit Bauplänen und Materialkisten, Gewitter 6.000, Finale 12.000; Kapitel- und Abschlussbelohnung genau einmal', () => {
  const save = fresh();
  at('2027-06-30T12:00');
  const inv = () => ({ ...save.jahr?.['m06-sommerfest']?.inv });
  // scheitern zahlt nichts und schaltet nichts frei
  let r = J.finishMission(save, 'm06-woche1', { result: 'fail', score: 0 });
  assert.deepEqual([r.reward.sats, r.first, r.gained, inv()], [0, false, [], {}]);
  // Woche 1: 4.000 beim ersten Mal, danach 400; die Baupläne für Grill und Pavillon, zwei Materialkisten
  r = J.finishMission(save, 'm06-woche1', ok, rng(3));
  assert.deepEqual([r.reward.sats, r.first, save.sats], [4000, true, 4000]);
  assert.deepEqual(r.gained, [{ title: 'Grillkohle', lines: ['+2 Baupläne: Grill und Pavillon', '+2 Materialkisten'] }]);
  assert.deepEqual(inv(), { bauplan: 2, material: 2 });
  r = J.finishMission(save, 'm06-woche1', ok);
  assert.deepEqual([r.reward.sats, r.gained, inv()], [400, [], { bauplan: 2, material: 2 }], 'nochmal spielen: nur 400, keine Baupläne mehr');
  assert.deepEqual(J.finishMission(save, 'm06-woche2', ok).gained[0].lines, ['+2 Baupläne: Planschbecken und DJ-Pult', '+2 Materialkisten']);
  assert.deepEqual(J.finishMission(save, 'm06-woche3', ok).gained[0].lines, ['+1 Bauplan: Bierwagen', '+2 Materialkisten']);
  assert.deepEqual(inv(), { bauplan: 5, material: 6 });
  // Woche 4: dazu die Fähigkeit „Dunstglocke“ für Viktor, und das Kapitel „Die Vorbereitung“ ist geschafft: ein epischer Rüther
  assert.equal(visiblePool(save, 'viktor').includes('m06-dunst'), false);
  const box = save.box.length;
  r = J.finishMission(save, 'm06-woche4', ok, rng(5));
  assert.deepEqual(r.gained.map(g => g.title), ['Mückenabwehr', 'Kapitel geschafft: Die Vorbereitung']);
  assert.deepEqual(r.gained[0].lines, ['+1 Bauplan: Lichterkette', '+2 Materialkisten', 'Neue Fähigkeit: Dunstglocke']);
  assert.deepEqual(inv(), { bauplan: 6, material: 8 }, 'sechs Baupläne für die sechs Stücke des Schanzen-Ausbaus');
  assert.deepEqual([visiblePool(save, 'viktor').includes('m06-dunst'), visiblePool(save, 'hildegard').includes('m06-dunst'), abilityLevel(save, 'viktor', 'm06-dunst')], [true, false, 1]);
  assert.equal(save.box.length, box + 1);
  assert.equal(save.box.at(-1).rarity, 'episch');
  assert.ok([undefined, 'sommerfest'].includes(save.box.at(-1).skin), 'Variante „sommerfest“, sobald Agent B sie angelegt hat (sonst ohne)');
  // Gewitter: 6.000 und drei Materialkisten, kein Bauplan
  const s0 = save.sats;
  r = J.finishMission(save, 'm06-gewitter', ok);
  assert.deepEqual([save.sats - s0, r.gained], [6000, [{ title: 'Gewitter', lines: ['+3 Materialkisten'] }]]);
  assert.deepEqual(inv(), { bauplan: 6, material: 11 });
  assert.equal(J.pendingPick(save), null);
  // Finale: 12.000, Kapitel „Das Fest“ (6.000 Sats, 3 Super-Münzen), Abschluss: legendärer Rüther nach Wahl
  const s1 = save.sats, coins = save.items.supercoin || 0;
  r = J.finishMission(save, 'm06-finale', ok);
  assert.equal(save.sats - s1, 12_000 + 6000);
  assert.equal((save.items.supercoin || 0) - coins, 3);
  assert.deepEqual(r.gained.map(g => [g.title, !!g.final]), [['Kapitel geschafft: Das Fest', false], ['Sommerfest auf der Schanze: alles geschafft', true]]);
  const p = J.pendingPick(save);
  assert.deepEqual([p.monat, p.pick.rarity, p.options.length], ['m06-sommerfest', 'legendaer', 5]);
  assert.equal(J.claimPick(save, 'm06-sommerfest', 'viktor').rarity, 'legendaer');
  const v = J.eventView(save, MONAT, EV);
  assert.deepEqual({ done: v.done, total: v.total, chap: v.chapters.map(c => c.got), fin: v.final.got }, { done: 6, total: 6, chap: [true, true], fin: true });
  // alles einmalig, und es übersteht Speichern und Laden
  r = J.finishMission(save, 'm06-finale', ok);
  assert.deepEqual([r.reward.sats, r.gained], [1200, []]);
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(back.jahr['m06-sommerfest'].inv, { bauplan: 6, material: 11 });
  assert.deepEqual(back.jahr['m06-sommerfest'].ab, { 'm06-dunst': true });
  assert.equal(equipAbility(back, 'viktor', 'm06-dunst').ok, true);
  assert.deepEqual(loadoutFor(back, 'viktor')[2], { id: 'm06-dunst', level: 1 });
  setClock(null);
});

// ---------- Event-Fähigkeit „Dunstglocke“ (as: 'gas') ----------
const F = id => makeFighter(RUETHER_BY_ID[id]);
function Q(map, enemies, team, opts = {}) {
  const mission = { id: 'test', name: 'Test', theme: 'haus', timeMs: null, gate: [1, 1], nofight: true, objective: { type: 'do', label: 'Test' }, texts: { success: 'ok', fail: 'nein' }, map, variants: [{ id: 'v', enemies }], ...opts };
  return createQuest({ mission, variant: 'v', team, rng: seededRng(1) });
}
const run = (st, ms, cmds = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += 50) ev.push(...tick(st, 50, t === 0 ? cmds : [])); return ev; };
const WIESE = ['##################', '#PP..............#', '#................#', '#................#', '#................#', '#................#', '#................#', '#................#', '##################'];

test('Dunstglocke: Viktors Geruch als Fähigkeit fürs Team. Wirkt wie die Giftgas-Wand, aber als Glocke 5×5 (Stufe 3: 7×7) um einen Punkt bei ihm', () => {
  const A = EVENT_ABILITIES['m06-dunst'];
  assert.deepEqual({ as: A.as, units: A.units, name: A.name, icon: A.icon, jahr: A.jahr, target: A.target }, { as: 'gas', units: ['viktor'], name: 'Dunstglocke', icon: 'art/jahr/m06-sommerfest/a/ab-dunst.png', jahr: 'm06-sommerfest', target: 'point' });
  assert.deepEqual([params('m06-dunst', 1), params('m06-dunst', 3)].map(p => [p.w, p.h, p.ms, p.cd, p.range, p.target]), [[5, 5, 12_000, 30_000, 2, 'point'], [7, 7, 16_000, 25_000, 2, 'point']]);
  assert.equal(A.texts.length, 3);
  const viktor = lv => ({ ...F('viktor'), loadout: [{ id: 'gas', level: 1 }, { id: 'argue', level: 1 }, { id: 'm06-dunst', level: lv }] });
  const st = Q(WIESE, [{ type: 'pinguin', at: [9, 4], dir: 180 }, { type: 'pinguin', at: [15, 6], dir: 180 }], [viktor(1), F('hildegard')]);
  assert.deepEqual(abilitiesFor(st.units[0]).map(x => x.id), ['gas', 'argue', 'm06-dunst']);
  Object.assign(st.units[0], { x: 6.5, y: 4.5 }); Object.assign(st.units[1], { x: 7.5, y: 5.5 });
  const ev = run(st, 1500, [{ type: 'ability', unit: 0, ability: 'm06-dunst', target: { x: 7.5, y: 4.5 } }]);
  const c = ev.find(e => e.type === 'ability');
  assert.deepEqual({ ability: c.ability, as: c.as, name: c.name, ms: c.ms, n: c.tiles.length }, { ability: 'm06-dunst', as: 'gas', name: 'Dunstglocke', ms: 12_000, n: 25 });
  assert.ok(c.tiles.some(t => t.x === 7 && t.y === 5) && c.tiles.some(t => t.x === 9 && t.y === 4), 'Hildegard steht unter der Glocke, der Pinguin am Rand auch');
  assert.equal(st.enemies[0].state, 'stunned', 'wer in der Glocke steht, hustet');
  assert.equal(st.enemies[0].reason, 'gas');
  run(st, 6000);
  assert.equal(st.caught, 0, 'unter der Glocke sieht niemand das Team');
  assert.ok(st.units[0].cd['m06-dunst'] > st.time);
  // Stufe 3: 7×7
  const st3 = Q(WIESE, [], [viktor(3)]);
  Object.assign(st3.units[0], { x: 8.5, y: 4.5 });
  assert.equal(run(st3, 500, [{ type: 'ability', unit: 0, ability: 'm06-dunst', target: { x: 8.5, y: 4.5 } }]).find(e => e.type === 'ability').tiles.length, 49);
  // nur Viktor führt sie
  const h = Q(WIESE, [], [{ ...F('hildegard'), loadout: [{ id: 'family', level: 1 }, { id: 'junge', level: 1 }, { id: 'm06-dunst', level: 1 }] }]);
  assert.deepEqual(h.units[0].abilities.map(x => x.id), ['family', 'junge']);
});

// ---------- Notausgang in js/quest/engine.js (stalkStep): Jäger mit avoids ----------
test('Engine: ein Jäger mit avoids { unit, r } lässt jeden im Umkreis dieses Rüthers in Ruhe, weicht selbst zurück und jagt alle anderen weiter', () => {
  const muecke = (x, y) => ({ type: 'm06-muecke', at: [x, y], dir: 0 });
  // Hildegard steht zwei Kacheln neben Viktor: 20 Sekunden lang kein Stich, die Mücke bleibt draußen
  const st = Q(WIESE, [muecke(15, 4)], [F('viktor'), F('hildegard')]);
  Object.assign(st.units[0], { x: 5.5, y: 4.5 }); Object.assign(st.units[1], { x: 7.5, y: 4.5 });
  let ev = run(st, 20_000);
  assert.equal(ev.some(e => e.type === 'talk'), false);
  assert.ok(Math.hypot(st.enemies[0].x - 5.5, st.enemies[0].y - 4.5) >= 3.4);
  // Hildegard geht weg: Jetzt ist sie dran
  ev = run(st, 12_000, [{ type: 'move', unit: 1, to: { x: 14.5, y: 6.5 } }]);
  const talk = ev.find(e => e.type === 'talk');
  assert.ok(talk && talk.unit === 1, 'außerhalb des Umkreises wird gestochen');
  // eine Mücke, die im Umkreis startet, weicht heraus statt zu stechen
  const nah = Q(WIESE, [muecke(6, 5)], [F('viktor')]);
  Object.assign(nah.units[0], { x: 5.5, y: 4.5 });
  ev = run(nah, 6000);
  assert.equal(ev.some(e => e.type === 'talk'), false, 'an Viktor selbst geht sie nie');
  assert.ok(Math.hypot(nah.enemies[0].x - 5.5, nah.enemies[0].y - 4.5) >= 3.4, 'sie ist aus dem Umkreis gewichen');
  // ohne Viktor im Team gibt es keinen Schutz; und ein Jäger ohne avoids verhält sich wie vorher
  const ohne = Q(WIESE, [muecke(15, 4)], [F('hildegard'), F('ramona')]);
  assert.ok(run(ohne, 12_000).some(e => e.type === 'talk'));
  const alt = Q(WIESE, [{ type: 'viktor', at: [15, 4], dir: 0, stalks: true, talks: 2000 }], [F('christian')]);
  assert.ok(run(alt, 12_000).some(e => e.type === 'talk' && e.unit === 0));
  // der Block ist markiert und nennt keinen Monat im Code
  const src = readFileSync(new URL('../../js/quest/engine.js', import.meta.url), 'utf8');
  const block = src.slice(src.indexOf('// >>> jahr:m06-sommerfest-a'), src.indexOf('// <<<', src.indexOf('// >>> jahr:m06-sommerfest-a')));
  assert.ok(block.includes('e.opt.avoids') && block.length < 2000);
  assert.equal(/m06|muecke|viktor/.test(block.replace(/\/\/[^\n]*/g, '')), false, 'allgemein und datengesteuert');
});
