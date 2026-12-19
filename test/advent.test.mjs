import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DOORS, doorState, doorsDone, completeDoor, DOOR_SATS } from '../js/advent.js';
import { season } from '../js/season.js';
import { emptySaveV3, migrate } from '../js/progress.js';
import { RUETHER_BY_ID } from '../js/data.js';

const on = d => season(new Date(`2026-12-${String(d).padStart(2, '0')}T12:00`));

test('24 Türen, eindeutige ids, jeder Schauplatz dreimal (Lager zweimal, Tür 20 seit v25 Viktors Schule) und nie zweimal hintereinander', () => {
  assert.equal(DOORS.length, 24);
  assert.equal(new Set(DOORS.map(d => d.id)).size, 24);
  const n = {};
  DOORS.forEach((d, i) => { n[d.theme] = (n[d.theme] || 0) + 1; assert.notEqual(d.theme, DOORS[i - 1]?.theme, d.title); });
  assert.deepEqual(n, { markt: 3, keller: 3, pcsale: 3, bruch: 3, mosel: 3, lager: 2, haus: 3, bank: 3, schule: 1 });
  assert.ok(DOORS.every(d => d.ruether === null || RUETHER_BY_ID[d.ruether]));
  assert.deepEqual(DOORS.filter(d => d.solo).map(d => d.theme), ['bank', 'bank', 'bank']);
});

test('Zustand: verschlossen, heute, verpasst, geschafft', () => {
  const s = emptySaveV3();
  assert.equal(doorState(s, 11, on(10)), 'locked');
  assert.equal(doorState(s, 10, on(10)), 'today');
  assert.equal(doorState(s, 3, on(10)), 'open');
  s.event.doors[3] = true;
  assert.equal(doorState(s, 3, on(10)), 'done');
  assert.equal(doorState(s, 24, season(new Date('2027-01-05T12:00'))), 'open');
});

test('Belohnung nur einmal, nie für verschlossene Türen, Super-Münzen an 6, 12, 18', () => {
  const s = emptySaveV3();
  assert.equal(completeDoor(s, 11, on(10)), null);
  assert.equal(completeDoor(s, 25, on(24)), null);
  const r = completeDoor(s, 6, on(10));
  assert.deepEqual([r.sats, r.coins, r.grand], [DOOR_SATS, 3, null]);
  assert.equal(completeDoor(s, 6, on(10)), null);
  assert.deepEqual([s.sats, s.items.supercoin, doorsDone(s)], [DOOR_SATS, 3, 1]);
  assert.equal(completeDoor(s, 5, on(10)).coins, 0);
});

test('alle 24: ein Festlicher Rüther in Legendär, genau einmal', () => {
  const s = emptySaveV3();
  let grand = null;
  for (let d = 1; d <= 24; d++) { const r = completeDoor(s, d, on(24), () => 0.99); if (r.grand) { assert.equal(d, 24); grand = r.grand; } }
  assert.deepEqual([grand.rarity, grand.skin, s.box.length], ['legendaer', 'fest', 1]);
  assert.ok(RUETHER_BY_ID[grand.id] && s.dex[`${grand.id}:legendaer`]);
  assert.equal(s.sats, 24 * DOOR_SATS);
});

test('Spielstand-Prüfung: Türen überleben Laden, Unsinn fliegt raus, alte Stände bekommen das Feld', () => {
  const s = emptySaveV3();
  s.event.doors = { 3: true, 25: true, 0: true, abc: true, '07': true };
  s.box.push({ uid: 'r1', id: 'christian', rarity: 'legendaer', level: 1, skin: 'fest' });
  const m = migrate(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(m.event.doors, { 3: true });
  assert.equal(m.box[0].skin, 'fest');
  const old = emptySaveV3(); delete old.event; old.stats = { catches: 4 };
  const o = migrate(old);
  assert.deepEqual(o.event, { gifts: {}, wichtel: null, doors: {} });
  assert.deepEqual([o.stats.catches, o.stats.satsEarned, o.stats.days], [4, 0, 0]);
});
