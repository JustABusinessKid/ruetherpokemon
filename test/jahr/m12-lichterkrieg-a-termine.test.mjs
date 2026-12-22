// Lichterkrieg, Agent A: Termine, Freischaltung und Belohnungen des Events und der Adventskalender Jahr 2, geprüft gegen den echten
// Rahmen (js/jahr/kern.js), den Kalender von 2026 (js/advent.js, js/xmas.js) und einen echten Spielstand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import a from '../../js/jahr/m12-lichterkrieg/missionen.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, catchReward, questSats } from '../../js/progress.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { DOORS, doorList, doorState, doorsDone, DOOR_SATS } from '../../js/advent.js';
import { finishDoor, GRAND } from '../../js/xmas.js';
import { season } from '../../js/season.js';

const ID = 'm12-lichterkrieg', M = J.monat(ID), EV = a.events[0];
const at = s => setClock(new Date(s));
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 0;
  J.setEnv({ getSave: () => s, persist: () => {}, toast: () => {}, popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => null });
  return s;
}
const OK = { result: 'success', reason: 'goal', score: 1, alarmFree: false, kieser: 0, fine: 0 }, FAIL = { ...OK, result: 'fail', reason: 'teller', score: 0 };
const sicht = save => (J.eventVisible(M, EV) ? J.eventView(save, M, EV).chapters.flatMap(c => c.missions.map(q => `${q.id.slice(4)}:${q.state}`)) : null);
const deko = save => save.jahr?.[ID]?.inv.deko || 0;
const SECHS = ['m12-stromkasten', 'm12-plaetzchen', 'm12-gluehwein', 'm12-geschenkeberg', 'm12-rentier', 'm12-tuev'], FINALE = 'm12-heiligabend';

test('m12 A Termine: ein Event im Fenster des Monats, sieben Missionen an den Adventssonntagen und dazwischen, Finale am 24.12.', () => {
  assert.deepEqual([M.from, M.to, a.events.length, EV.id, EV.from, EV.to], ['2027-11-28', '2028-01-06', 1, 'm12-lichterkrieg', undefined, undefined], 'Fenster des Events = Fenster des Monats (28.11. bis 6.1.)');
  assert.deepEqual(Object.entries(EV.missions).map(([id, d]) => [id, d.from, d.to, d.sats]), [
    ['m12-stromkasten', '2027-11-28', undefined, 4000], ['m12-plaetzchen', '2027-12-02', undefined, 4000], ['m12-gluehwein', '2027-12-05', undefined, 4000], ['m12-geschenkeberg', '2027-12-09', undefined, 4000],
    ['m12-rentier', '2027-12-12', undefined, 4000], ['m12-tuev', '2027-12-19', undefined, 4000], ['m12-heiligabend', '2027-12-24', undefined, 12_000]]);
  // die vier Adventssonntage 2027
  for (const d of ['2027-11-28', '2027-12-05', '2027-12-12', '2027-12-19']) { assert.equal(new Date(`${d}T12:00`).getDay(), 0, `${d} ist ein Sonntag`); assert.ok(Object.values(EV.missions).some(x => x.from === d)); }
  assert.deepEqual(EV.chapters.flatMap(c => c.missions), Object.keys(EV.missions), 'Kapitel decken alle Missionen ab, in der Reihenfolge des Plans');
  assert.deepEqual(a.abilities, {}, 'der Plan nennt keine neue Fähigkeit');
  assert.deepEqual([questSats('m12-stromkasten'), questSats(FINALE)], [{ coin: 0, base: 400, done: 0 }, { coin: 0, base: 1200, done: 0 }], 'weiterer Erfolg = 10 %');
  assert.equal(EXT.hq().some(q => q.id.startsWith('m12-')), false, 'keine Mission bleibt in der Haunebu-Quest-Liste');
  for (const id of a.kalender.doors.map(d => d.id)) { assert.equal(J.findMission(id), null, `${id} steht in keinem Event`); assert.equal(EXT.questSats[id], undefined); }
});

test('m12 A Termine: vor dem Datum ist nichts zu sehen (auch nicht gesperrt); jede Mission erscheint an ihrem Tag und bleibt bis zum 6. Januar spielbar', () => {
  const save = fresh();
  at('2027-11-27T23:59'); assert.equal(sicht(save), null, 'am Vorabend des 1. Advent ist das Event unsichtbar');
  at('2027-11-28T00:00'); assert.deepEqual(sicht(save), ['stromkasten:open']);
  at('2027-12-01T23:59'); assert.deepEqual(sicht(save), ['stromkasten:open']);
  at('2027-12-02T00:00'); assert.deepEqual(sicht(save), ['stromkasten:open', 'plaetzchen:open']);
  at('2027-12-05T09:00'); assert.deepEqual(sicht(save).length, 3);
  at('2027-12-09T09:00'); assert.deepEqual(sicht(save).length, 4);
  at('2027-12-12T09:00'); assert.deepEqual(sicht(save).length, 5);
  at('2027-12-18T23:59'); assert.deepEqual(sicht(save).length, 5);
  at('2027-12-19T00:00'); assert.deepEqual(sicht(save), ['stromkasten:open', 'plaetzchen:open', 'gluehwein:open', 'geschenkeberg:open', 'rentier:open', 'tuev:open']);
  at('2027-12-23T23:59'); assert.equal(J.missionState(save, M, EV, FINALE), 'hidden', 'das Finale ist vor Heiligabend nirgends zu sehen');
  // Finale: ab 24.12., mindestens vier Tage (24. bis 27.12.), tatsächlich bis zum Ende des Fensters am 6.1.
  for (const tag of ['2027-12-24T00:00', '2027-12-25T12:00', '2027-12-26T12:00', '2027-12-27T23:59', '2027-12-31T20:00', '2028-01-06T23:59']) { at(tag); assert.equal(J.missionState(save, M, EV, FINALE), 'locked', tag); assert.equal(sicht(save).length, 7, tag); }
  assert.equal(J.eventView(save, M, EV).chapters.at(-1).missions[0].lock, 'Erst die sechs Missionen im Advent, dann wird gegessen.');
  at('2028-01-07T00:00'); assert.equal(sicht(save), null, 'nach dem 6. Januar ist das Event weg');
  for (const id of Object.keys(EV.missions)) assert.equal(J.missionState(save, M, EV, id), 'hidden');
  setClock(null);
});

test('m12 A Termine: das Finale öffnet erst nach den sechs Missionen des Advents (jede einzelne zählt)', () => {
  const save = fresh();
  at('2027-12-24T18:00');
  for (const [k, id] of SECHS.entries()) { assert.equal(J.missionState(save, M, EV, FINALE), 'locked', `nach ${k} Missionen`); J.finishMission(save, id, OK); }
  assert.equal(J.missionState(save, M, EV, FINALE), 'open');
  assert.deepEqual(EV.missions[FINALE].needs, SECHS);
  setClock(null);
});

test('m12 A Besetzung: Micha und Christian am Stromkasten, Viktor mit den Plätzchen und am Rentier, Christian an seiner Bude, Ramona allein, zum Finale bis zu fünf', () => {
  const regel = id => J.teamRule(J.findMission(id).def);
  assert.deepEqual(regel('m12-stromkasten').fixed, ['micha', 'christian']);
  for (const [id, r] of [['m12-plaetzchen', 'viktor'], ['m12-rentier', 'viktor'], ['m12-geschenkeberg', 'ramona']]) { assert.deepEqual(regel(id).fixed, [r], id); assert.equal(EVENT_BY_ID[id].solo, r); }
  const g = regel('m12-gluehwein');
  assert.deepEqual([g.lead, g.min, g.max, g.exclude.sort()], [['christian'], 0, 2, ['christian', 'hildegard']], 'Christian gesetzt, bis zu zwei Helfer, Hildegard ist Kundin');
  assert.deepEqual(J.teamMitLead(J.findMission('m12-gluehwein').def, ['micha'], r => [r]), ['christian', 'micha']);
  assert.deepEqual([regel('m12-tuev').min, regel('m12-tuev').max, regel('m12-tuev').fixed], [1, 3, null]);
  assert.deepEqual([regel(FINALE).min, regel(FINALE).max, EVENT_BY_ID[FINALE].units], [1, 5, 5]);
  // wer als Hindernis auf der Karte steht, ist nie in der festen Besetzung
  for (const id of Object.keys(EV.missions)) { const fix = [...(regel(id).fixed || []), ...(regel(id).lead || [])]; for (const V of EVENT_BY_ID[id].layouts[0].variants) for (const e of V.enemies) assert.ok(!fix.includes(e.type), `${id}: ${e.type}`); }
});

test('m12 A Belohnungen: 4.000 je Mission, Finale 12.000, danach 10 %, Scheitern zahlt nichts; je Mission im Advent einmalig Lichter-Deko fürs Lichterduell, am Finale Super-Münzen', () => {
  const save = fresh();
  at('2027-12-24T12:00');
  let r = J.finishMission(save, 'm12-stromkasten', FAIL);
  assert.deepEqual([save.sats, r.first, deko(save)], [0, false, 0], 'gescheitert: nichts');
  r = J.finishMission(save, 'm12-stromkasten', OK);
  assert.deepEqual([save.sats, r.first, deko(save)], [4000, true, 2]);
  assert.deepEqual(r.gained.map(g => [g.title, g.lines]), [['Stromkasten', ['+2 Lichter-Deko']]]);
  r = J.finishMission(save, 'm12-stromkasten', OK);
  assert.deepEqual([save.sats, r.first, deko(save)], [4400, false, 2], 'Wiederholung: 10 %, keine zweite Deko');
  for (const id of SECHS.slice(1)) J.finishMission(save, id, OK);
  assert.deepEqual([save.sats, deko(save), J.pendingPick(save)], [4400 + 5 * 4000, 12, null]);
  assert.equal(J.finishMission(save, FINALE, FAIL).reward.sats, 0);
  const vorher = save.sats;
  r = J.finishMission(save, FINALE, OK);
  // Zusammenführung: Das Finale liegt nach der letzten Lichtwertung (23.12.), Deko ginge ins Leere. Es gibt stattdessen vier Super-Münzen.
  assert.deepEqual([save.sats - vorher, deko(save), save.items.supercoin, r.gained[0].lines], [12_000, 12, 4, ['+4 Super-Münzen']]);
  // alle sieben: legendärer Lichterketten-Rüther nach Wahl (die Variante legt Agent B an; fehlt sie noch, gibt es ihn ohne Variante)
  const skin = Object.hasOwn(EXT.skins, 'lichterkette') ? { skin: 'lichterkette' } : {};
  assert.deepEqual(r.gained.at(-1).final && J.pendingPick(save).pick, { rarity: 'legendaer', ...skin, why: 'Lichterkrieg mit den Rubberts' });
  assert.equal(save.jahr[ID].ev.fin['m12-lichterkrieg'], true);
  const n = save.box.length; J.claimPick(save, ID, 'hildegard');
  assert.deepEqual([save.box.length, save.box.at(-1).id, save.box.at(-1).rarity, save.box.at(-1).skin ?? null], [n + 1, 'hildegard', 'legendaer', skin.skin ?? null]);
  r = J.finishMission(save, FINALE, OK);
  assert.deepEqual([r.reward.sats, r.gained.length, J.pendingPick(save)], [1200, 0, null], 'kein zweites Mal');
  assert.deepEqual(a.events[0].final.reward, { ruether: { rarity: 'legendaer', skin: 'lichterkette', id: 'choice' } });
  setClock(null);
});

test('m12 A Kalender Jahr 2: bis zum 30.11. gilt nichts, ab dem 1.12. ersetzen 24 neue Türen die des Vorjahrs; das Gerüst von 2026 läuft unverändert', () => {
  const save = fresh();
  at('2027-11-30T23:59'); assert.deepEqual([J.kalender(), doorList()], [null, DOORS], 'der Monat läuft schon, der Kalender noch nicht');
  save.event = { doors: { 1: true, 24: true }, gifts: { 24: { x: 1 } }, wichtel: { g: 1 } };
  at('2027-12-01T00:00');
  const k = J.kalender();
  assert.deepEqual([k.id, k.doors.length, k.doors[0].id, k.doors[0].day, k.doors[23].id, k.doors[23].day, k.ohne], [ID, 24, 'm12-tuer-01', 1, 'm12-tuer-24', 24, ['heiligabend']]);
  assert.equal(doorList().some(d => DOORS.some(o => o.id === d.id)), false, 'keine Tür des Vorjahrs mehr');
  assert.deepEqual([J.kalenderSync(save), save.event], [true, { doors: {}, gifts: {}, wichtel: null, kal: ID }], 'Türen, Bescherung und Wichteln beginnen neu');
  assert.equal(J.kalenderSync(save), false);
  // Tür je Tag, verpasste nachspielen bis 6.1., 2.000 Sats je Tür
  const s3 = season(new Date(2027, 11, 3, 12));
  assert.deepEqual([1, 2, 3, 4].map(d => doorState(save, d, s3)), ['open', 'open', 'today', 'locked']);
  const r1 = finishDoor(save, 3, { result: 'success' }, s3);
  assert.deepEqual([r1.ok, r1.reward.sats, r1.reward.grand, save.sats, doorState(save, 3, s3)], [true, DOOR_SATS, null, 2000, 'done']);
  assert.equal(finishDoor(save, 4, { result: 'success' }, s3).reward, null, 'Tür von morgen bleibt zu');
  const jan = season(new Date(2028, 0, 6, 12));
  assert.deepEqual([jan.active, jan.doorMax, doorState(save, 24, jan)], [true, 24, 'open'], 'Nachspielen bis zum 6. Januar');
  // alle 24: der legendäre Rüther des Jahres (Variante jahr2027 von Agent B, sonst ohne Variante)
  at('2027-12-24T12:00');
  const s24 = season(new Date(2027, 11, 24, 12)), n = save.box.length;
  let grand = null;
  for (let d = 1; d <= 24; d++) if (!save.event.doors[d]) grand = finishDoor(save, d, { result: 'success' }, s24).reward.grand;
  assert.deepEqual([doorsDone(save), save.box.length, grand.rarity, grand.skin ?? null, save.sats], [24, n + 1, 'legendaer', Object.hasOwn(EXT.skins, 'jahr2027') ? 'jahr2027' : null, 24 * 2000]);
  assert.ok(RUETHERS.some(r => r.id === grand.id));
  // jede Tür ist über den Rahmen spielbar
  for (const d of doorList()) assert.equal(J.missionFor(save, d.id).id, d.id);
  // das Gerüst von 2026: season() und die großen Missionen bleiben, nur „Heiligabend bei Hildegard“ weicht dem neuen Finale
  assert.deepEqual([s24.heiligabend, s24.xmas, season(new Date(2027, 11, 21)).wichteln, season(new Date(2027, 11, 31)).silvester, season(new Date(2027, 11, 30)).moon, season(new Date(2028, 0, 2)).crash], [true, true, true, true, true, true]);
  assert.deepEqual(GRAND.map(g => g.id).filter(id => !k.ohne.includes(id)), ['stillenacht', 'moon', 'kieser-neujahr']);
  at('2028-01-06T23:59'); assert.equal(J.kalender().id, ID);
  at('2028-01-07T00:00'); assert.deepEqual([J.kalender(), doorList()], [null, DOORS], 'nach dem Fenster gilt wieder die alte Liste');
  setClock(null);
});
