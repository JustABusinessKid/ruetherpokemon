// Uptober und Halloween, Agent A: Termine, Freischaltung und Belohnungen der beiden Events (js/jahr/m10-uptober/missionen.js events),
// geprüft gegen den echten Rahmen (js/jahr/kern.js) und einen echten Spielstand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import a from '../../js/jahr/m10-uptober/missionen.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, catchReward, questSats, migrate } from '../../js/progress.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';

const M = J.monat('m10-uptober'), [UP, HW] = a.events;
const at = s => setClock(new Date(s));
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 0;
  J.setEnv({ getSave: () => s, persist: () => {}, toast: () => {}, popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => null });
  return s;
}
const OK = { result: 'success', reason: 'goal', score: 1, alarmFree: false, kieser: 0, fine: 0 }, FAIL = { ...OK, result: 'fail', reason: 'wake', score: 0 };
const sicht = (save, ev) => (J.eventVisible(M, ev) ? J.eventView(save, M, ev).chapters.flatMap(c => c.missions.map(q => `${q.id.slice(4)}:${q.state}`)) : null);
const fallen = save => save.jahr?.['m10-uptober']?.inv.geisterfalle || 0;

test('m10 A Termine: zwei Events mit den festen Kennungen; jede Mission steht in genau einem, mit Termin im Fenster ihres Teils', () => {
  assert.deepEqual(a.events.map(e => [e.id, e.from, e.to]), [['m10-uptober', '2027-10-01', '2027-10-24'], ['m10-halloween', '2027-10-25', '2027-10-31']]);
  assert.deepEqual(Object.entries(UP.missions).map(([id, d]) => [id, d.from, d.sats]), [['m10-kursalarm', '2027-10-01', 4000], ['m10-seed', '2027-10-07', 4000], ['m10-steuer', '2027-10-13', 4000], ['m10-hodl', '2027-10-19', 12_000]]);
  assert.deepEqual(Object.entries(HW.missions).map(([id, d]) => [id, d.from, d.sats]), [['m10-suesses', '2027-10-25', 4000], ['m10-hexenkueche', '2027-10-27', 4000], ['m10-party', '2027-10-31', 12_000]]);
  assert.deepEqual(a.missions.map(q => q.id), [...Object.keys(UP.missions), ...Object.keys(HW.missions)]);
  // Halloween nicht früher als am 25.10., am 28.10. (Schanzenfest) keine Mission, nichts endet vor seinem Event
  for (const [id, d] of Object.entries(HW.missions)) assert.ok(d.from >= '2027-10-25', `${id} nicht vor dem 25.10.`);
  for (const ev of a.events) for (const [id, d] of Object.entries(ev.missions)) { assert.notEqual(d.from, '2027-10-28', id); assert.ok(d.from >= ev.from && d.from <= ev.to && !d.to, id); }
  // Kapitel decken alle Missionen ab
  for (const ev of a.events) assert.deepEqual(ev.chapters.flatMap(c => c.missions), Object.keys(ev.missions));
  // der Oktober vergibt keine neue Fähigkeit, die Missionen stehen in der Belohnungstabelle des Rahmens (weiterer Erfolg = 10 %)
  assert.deepEqual(a.abilities, {});
  assert.deepEqual(questSats('m10-kursalarm'), { coin: 0, base: 400, done: 0 });
  assert.deepEqual(questSats('m10-party'), { coin: 0, base: 1200, done: 0 });
  assert.equal(EXT.hq().some(q => q.id.startsWith('m10-')), false, 'keine Mission bleibt in der Haunebu-Quest-Liste');
});

test('m10 A Termine: vor dem Datum ist nichts zu sehen (auch nicht gesperrt), jede Mission erscheint an ihrem Tag, die Teile lösen sich ab', () => {
  const save = fresh();
  at('2027-09-30T23:59'); assert.deepEqual([sicht(save, UP), sicht(save, HW)], [null, null]);
  at('2027-10-01T00:00'); assert.deepEqual([sicht(save, UP), sicht(save, HW)], [['kursalarm:open'], null]);
  at('2027-10-06T23:59'); assert.deepEqual(sicht(save, UP), ['kursalarm:open']);
  at('2027-10-07T08:00'); assert.deepEqual(sicht(save, UP), ['kursalarm:open', 'seed:open']);
  at('2027-10-13T08:00'); assert.deepEqual(sicht(save, UP), ['kursalarm:open', 'seed:open', 'steuer:open']);
  at('2027-10-19T08:00'); assert.deepEqual(sicht(save, UP), ['kursalarm:open', 'seed:open', 'steuer:open', 'hodl:open']);
  at('2027-10-24T23:59'); assert.deepEqual([sicht(save, UP).length, sicht(save, HW)], [4, null], 'Halloween beginnt nicht früher');
  at('2027-10-25T00:00'); assert.deepEqual([sicht(save, UP), sicht(save, HW)], [null, ['suesses:open']], 'Uptober ist vorbei, Halloween beginnt');
  assert.equal(J.missionState(save, M, UP, 'm10-hodl'), 'hidden');
  at('2027-10-27T08:00'); assert.deepEqual(sicht(save, HW), ['suesses:open', 'hexenkueche:open']);
  at('2027-10-28T12:00'); assert.deepEqual(sicht(save, HW), ['suesses:open', 'hexenkueche:open'], 'Schanzenfest: keine Mission dazu');
  at('2027-10-30T23:59'); assert.deepEqual(sicht(save, HW), ['suesses:open', 'hexenkueche:open'], 'das Finale ist vor dem 31. nirgends zu sehen');
  at('2027-10-31T00:00'); assert.deepEqual(sicht(save, HW), ['suesses:open', 'hexenkueche:open', 'party:locked']);
  assert.equal(J.eventView(save, M, HW).chapters[1].missions[0].lock, 'Erst Süßes verteilen und die Suppe loswerden.');
  // Nachfrist des Finales (nach: 3): Vom 1. bis zum 3.11. steht von Halloween nur noch die Party, und nur für den, der sie starten kann
  at('2027-11-01T00:00'); assert.deepEqual([sicht(save, UP), sicht(save, HW)], [null, []], 'ohne Süßes und Suppe bleibt die Party zu: Die Nachfrist zeigt nichts');
  for (const id of ['m10-suesses', 'm10-hexenkueche']) save.questLog[id] = { done: true };
  for (const t of ['2027-11-01T00:00', '2027-11-03T23:59']) { at(t); assert.deepEqual([sicht(save, UP), sicht(save, HW)], [null, ['party:open']], t); }
  at('2027-11-04T00:00'); assert.deepEqual([sicht(save, UP), sicht(save, HW)], [null, null], 'nach der Nachfrist sind beide Events weg');
  setClock(null);
});

test('m10 A Termine: Besetzung je Mission passt zu den Missionsdaten', () => {
  const regel = id => J.teamRule(J.findMission(id).def);
  for (const id of ['m10-kursalarm', 'm10-seed', 'm10-hodl']) { assert.deepEqual(regel(id).fixed, ['christian'], id); assert.equal(EVENT_BY_ID[id].solo, 'christian'); }
  assert.deepEqual(regel('m10-suesses').fixed, ['ramona']); assert.equal(EVENT_BY_ID['m10-suesses'].solo, 'ramona');
  assert.deepEqual(regel('m10-steuer').fixed, ['christian', 'micha']);
  assert.deepEqual(regel('m10-hexenkueche'), { min: 1, max: 4, exclude: ['hildegard'], fixed: null, hint: 'Bis zu vier Rüther. Hildegard kocht.' });
  assert.equal(EVENT_BY_ID['m10-hexenkueche'].units, 4);
  assert.deepEqual(regel('m10-party').fixed.slice().sort(), RUETHERS.map(r => r.id).sort(), 'alle fünf Rüther');
  assert.equal(EVENT_BY_ID['m10-party'].units, 5);
  // wer als Hindernis auf der Karte steht, ist nie in der festen Besetzung
  for (const q of a.missions) { const fix = regel(q.id).fixed || []; for (const V of q.layouts[0].variants) for (const e of V.enemies) assert.ok(!fix.includes(e.type), `${q.id}: ${e.type}`); }
});

test('m10 A Belohnungen Uptober: 4.000 je Mission (HODL 12.000), danach 10 %, Scheitern zahlt nichts; Kapitel je 2 Super-Münzen; alle vier = epischer Christian (Variante rakete)', () => {
  const save = fresh();
  at('2027-10-20T10:00');
  let r = J.finishMission(save, 'm10-kursalarm', FAIL);
  assert.deepEqual([r.reward.sats, r.first, r.gained, save.sats], [0, false, [], 0]);
  r = J.finishMission(save, 'm10-kursalarm', OK);
  assert.deepEqual([r.reward.sats, r.first, r.gained, save.sats], [4000, true, [], 4000]);
  r = J.finishMission(save, 'm10-kursalarm', OK);
  assert.deepEqual([r.reward.sats, r.first, save.sats], [400, false, 4400], 'noch einmal: 10 %');
  const coins = save.items.supercoin || 0;
  r = J.finishMission(save, 'm10-seed', OK);
  assert.deepEqual([r.reward.sats, r.gained.map(g => [g.title, g.lines])], [4000, [['Kapitel geschafft: Kaufen', ['+2 Super-Münzen']]]]);
  assert.equal(save.items.supercoin, coins + 2);
  r = J.finishMission(save, 'm10-steuer', OK);
  assert.deepEqual([r.reward.sats, r.gained], [4000, []]);
  assert.equal(fallen(save), 0, 'Uptober verrät nichts von Halloween: keine Geisterfallen');
  const box = save.box.length;
  r = J.finishMission(save, 'm10-hodl', OK);
  assert.equal(r.reward.sats, 12_000);
  assert.deepEqual(r.gained.map(g => [g.title, !!g.final]), [['Kapitel geschafft: Halten', false], ['Uptober: alles geschafft', true]]);
  assert.match(r.gained[1].lines[0], /^Christian \(Episch/);
  assert.equal(save.box.length, box + 1);
  const neu = save.box.at(-1);
  assert.deepEqual([neu.id, neu.rarity], ['christian', 'episch']);
  assert.ok(neu.skin === undefined || neu.skin === 'rakete', 'mit der Variante von Agent B, sonst ohne');
  assert.equal(save.dex['christian:episch'], true);
  assert.equal(save.sats, 4400 + 4000 + 4000 + 12_000);
  assert.equal(save.items.supercoin, coins + 4);
  // nichts doppelt
  r = J.finishMission(save, 'm10-hodl', OK);
  assert.deepEqual([r.reward.sats, r.gained, save.box.length], [1200, [], box + 1]);
  const v = J.eventView(save, M, UP);
  assert.deepEqual({ done: v.done, total: v.total, got: v.final.got, chap: v.chapters.map(c => c.got) }, { done: 4, total: 4, got: true, chap: [true, true] });
  // übersteht Speichern und Laden
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(back.jahr['m10-uptober'].ev, { chap: { kaufen: true, halten: true }, fin: { 'm10-uptober': true } });
  setClock(null);
});

test('m10 A Belohnungen Halloween: Geisterfallen nur aus den drei Missionen (2 + 2 + 1 fürs Kapitel + 2), Finale erst nach beiden, alle drei = legendärer Rüther nach Wahl (Variante halloween)', () => {
  const save = fresh();
  at('2027-10-31T19:00');
  assert.equal(J.missionState(save, M, HW, 'm10-party'), 'locked');
  let r = J.finishMission(save, 'm10-suesses', OK);
  assert.deepEqual([r.reward.sats, r.gained.map(g => [g.title, g.lines])], [4000, [['Süßes oder Saures', ['+2 Geisterfallen']]]]);
  assert.equal(J.missionState(save, M, HW, 'm10-party'), 'locked', 'eine reicht nicht');
  r = J.finishMission(save, 'm10-hexenkueche', OK);
  assert.deepEqual(r.gained.map(g => [g.title, g.lines]), [['Hildegards Hexenküche', ['+2 Geisterfallen']], ['Kapitel geschafft: Spuk in Worringen', ['+1 Geisterfalle']]]);
  assert.equal(fallen(save), 5);
  assert.equal(J.apiFor(M).inv.get('geisterfalle'), 5, 'Agent B liest sie über api.inv');
  assert.equal(J.missionState(save, M, HW, 'm10-party'), 'open');
  assert.equal(J.pendingPick(save), null);
  r = J.finishMission(save, 'm10-party', OK);
  assert.equal(r.reward.sats, 12_000);
  assert.deepEqual(r.gained.map(g => [g.title, !!g.final]), [['Halloween-Party auf der Schanze', false], ['Halloween: alles geschafft', true]]);
  assert.equal(fallen(save), 7);
  assert.match(r.gained[1].lines[0], /^Ein Rüther nach Wahl \(Legendär/);
  const p = J.pendingPick(save);
  assert.deepEqual([p.monat, p.pick.rarity, p.pick.why], ['m10-uptober', 'legendaer', 'Halloween']);
  assert.ok(p.pick.skin === undefined || p.pick.skin === 'halloween');
  assert.ok(p.options.includes('viktor'));
  const inst = J.claimPick(save, 'm10-uptober', 'viktor');
  assert.deepEqual([inst.id, inst.rarity], ['viktor', 'legendaer']);
  assert.equal(J.pendingPick(save), null);
  // noch einmal spielen: nur 10 %, keine weiteren Fallen
  r = J.finishMission(save, 'm10-suesses', OK);
  assert.deepEqual([r.reward.sats, r.gained, fallen(save)], [400, [], 7]);
  assert.equal(save.sats, 4000 + 4000 + 12_000 + 400);
  // das Erspielte bleibt nach dem Fenster
  at('2027-11-05T10:00');
  assert.equal(J.eventVisible(M, HW), false);
  assert.equal(J.apiFor(M).done('m10-party'), true);
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).jahr['m10-uptober'].inv.geisterfalle, 7);
  setClock(null);
});
