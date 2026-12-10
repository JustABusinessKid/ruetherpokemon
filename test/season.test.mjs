import { test } from 'node:test';
import assert from 'node:assert/strict';
import { season } from '../js/season.js';

const at = (s) => season(new Date(s)); // ohne Z: lokale Zeit, wie im Spiel

test('außerhalb des Events ist alles aus', () => {
  for (const s of ['2026-11-30T23:59', '2027-01-07T00:00', '2027-06-15T12:00']) {
    const x = at(s);
    assert.equal(x.active, false, s);
    assert.equal(x.look, 'normal', s);
    assert.equal(x.doorMax, 0, s);
    assert.ok(!x.festive && !x.xmas && !x.fireworks && !x.vows && !x.wichteln && !x.wrapped && !x.blei && !x.moon, s);
  }
});

test('Advent: Tür n geht am n. Dezember auf, alle bleiben bis 6.1. offen', () => {
  assert.deepEqual([at('2026-12-01T00:00').doorMax, at('2026-12-10T15:00').doorMax, at('2026-12-24T08:00').doorMax], [1, 10, 24]);
  assert.equal(at('2026-12-10T15:00').today, 10);
  assert.equal(at('2026-12-28T10:00').doorMax, 24);
  assert.equal(at('2026-12-28T10:00').today, 0);
  assert.equal(at('2027-01-06T23:59').doorMax, 24);
});

test('Looks wechseln am 24. und am 30.', () => {
  assert.equal(at('2026-12-23T23:59').look, 'advent');
  assert.equal(at('2026-12-24T00:00').look, 'fest');
  assert.equal(at('2026-12-29T23:59').look, 'fest');
  assert.equal(at('2026-12-30T00:00').look, 'silvester');
  assert.equal(at('2027-01-06T12:00').look, 'silvester');
});

test('Wichteln 20.–23., Bescherung 24.–29.', () => {
  assert.deepEqual(['19', '20', '23', '24'].map(d => at(`2026-12-${d}T12:00`).wichteln), [false, true, true, false]);
  assert.deepEqual(['23', '24', '27', '29', '30'].map(d => at(`2026-12-${d}T12:00`).giftDay), [0, 24, 27, 29, 0]);
  assert.equal(at('2026-12-26T12:00').festiveDouble, true);
  assert.equal(at('2026-12-30T12:00').festive, false);
});

test('große Missionen: Heiligabend ab 24., Stille Nacht ab 25., beide bis 6.1.', () => {
  assert.deepEqual([at('2026-12-23T12:00').heiligabend, at('2026-12-24T00:00').heiligabend, at('2027-01-06T12:00').heiligabend], [false, true, true]);
  assert.deepEqual([at('2026-12-24T12:00').stilleNacht, at('2026-12-25T00:00').stilleNacht, at('2027-01-07T12:00').stilleNacht], [false, true, false]);
  assert.deepEqual(['29', '30', '31'].map(d => at(`2026-12-${d}T12:00`).moon), [false, true, true]);
  assert.equal(at('2027-01-01T12:00').moon, false);
  assert.deepEqual(['01', '02', '06'].map(d => at(`2027-01-${d}T12:00`).kieser), [false, true, true]);
});

test('Santa Rally steigt täglich, Crash am 2.1.', () => {
  assert.deepEqual(['26', '27', '31'].map(d => at(`2026-12-${d}T12:00`).rallyPct), [0, 10, 50]);
  assert.equal(at('2027-01-01T12:00').rallyPct, 60);
  assert.equal(at('2027-01-02T12:00').rallyPct, 0);
  assert.equal(at('2027-01-02T12:00').crash, true);
  assert.equal(at('2027-01-03T12:00').crash, false);
});

test('Silvester: Feuerwerk von 23 bis 3 Uhr, Jahreszahl stimmt vor und nach Mitternacht', () => {
  assert.equal(at('2026-12-31T10:00').silvester, true);
  assert.deepEqual(
    ['2026-12-31T22:59', '2026-12-31T23:00', '2027-01-01T00:00', '2027-01-01T02:59', '2027-01-01T03:00'].map(s => at(s).fireworks),
    [false, true, true, true, false]);
  assert.equal(at('2026-12-31T23:30').newYear, 2027);
  assert.equal(at('2027-01-01T00:30').newYear, 2027);
  assert.deepEqual(['2026-12-29T12:00', '2026-12-30T12:00', '2027-01-01T12:00', '2027-01-02T12:00'].map(s => at(s).blei), [false, true, true, false]);
  assert.equal(at('2027-01-01T12:00').vows, true);
});
