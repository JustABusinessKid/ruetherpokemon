import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rainDay, showers, showerAt, weatherAt, forceToggle, forceState, setField, heightAt, depthAt } from '../js/quest/ibiza-weather.js';

// v26 Ibiza-Unwetter: Zeitplan (mindestens jeder vierte Tag, Schauer nur zwischen 9 und 20 Uhr), Verlauf eines Schauers, Flutkarte.
const MIN = 60_000;

test('Zeitplan: in jedem Viererblock regnet es mindestens einmal, im Schnitt an 25–45 % der Tage', () => {
  let n = 0;
  for (let b = 5000; b < 5300; b++) { const k = [0, 1, 2, 3].filter(i => rainDay(b * 4 + i)).length; assert.ok(k >= 1, `Block ${b}`); n += k; }
  assert.ok(n / 1200 >= 0.25 && n / 1200 <= 0.45, `${n} von 1200`);
});

test('Schauer: 1–3 je Regentag, zwischen 9 und 20 Uhr, ohne Überschneidung, Pegel teilweise bis fast ganz', () => {
  for (let day = 20000; day < 20400; day++) {
    const s = showers(day);
    if (!rainDay(day)) { assert.equal(s.length, 0); continue; }
    assert.ok(s.length >= 1 && s.length <= 3);
    let end = 9 * 60 * MIN;
    for (const x of s) {
      assert.ok(x.at >= end, `Tag ${day}: Schauer überschneiden sich`);
      end = x.at + x.build + x.pour + x.ease + x.drain;
      assert.ok(end <= 20 * 60 * MIN, `Tag ${day}: endet nach 20 Uhr`);
      assert.ok(x.peak >= 0.36 && x.peak <= 0.72);
    }
  }
});

test('Verlauf: erst Wolken, dann Regen, der Pegel steigt bis zum Höchststand und läuft wieder ab', () => {
  const s = { build: 3 * MIN, pour: 10 * MIN, ease: 2.5 * MIN, drain: 15 * MIN, peak: 0.6 }, total = s.build + s.pour + s.ease + s.drain;
  assert.equal(showerAt(s, -1), null); assert.equal(showerAt(s, total), null);
  let last = null, top = 0;
  for (let t = 0; t < total; t += 5000) {
    const w = showerAt(s, t);
    for (const k of ['rain', 'level', 'dark', 'sun', 'storm']) assert.ok(w[k] >= 0 && w[k] <= 1, `${k} bei ${t}`);
    if (last && w.phase !== 'drain') assert.ok(w.level >= last.level - 1e-9, 'Pegel fällt vor dem Ablaufen');
    if (last && w.phase === 'drain' && last.phase === 'drain') assert.ok(w.level <= last.level + 1e-9, 'Pegel steigt beim Ablaufen');
    top = Math.max(top, w.level); last = w;
  }
  assert.equal(showerAt(s, 0).level, 0); assert.equal(showerAt(s, s.build / 2).rain, 0);
  assert.ok(showerAt(s, s.build + s.pour / 2).rain > 0.99);
  assert.ok(Math.abs(top - 0.6) < 1e-9); assert.ok(last.level < 0.01);
  assert.ok(showerAt(s, s.build + s.pour + s.ease + s.drain * 0.3).sun > 0.9, 'Regenbogen beim Aufklaren');
});

test('Vorschau-Knopf: Unwetter hält am Höhepunkt, läuft nach dem Beenden ohne Sprung ab und gibt an den Plan zurück', () => {
  const t0 = Date.UTC(2027, 7, 3, 2, 0); // nachts: nach Plan nie Regen
  assert.equal(weatherAt(t0).phase, 'clear'); assert.equal(forceState(), 'auto');
  assert.equal(forceToggle(t0), 'storm');
  assert.equal(weatherAt(t0 + 4000).phase, 'build');
  const peak = weatherAt(t0 + 3_600_000);
  assert.equal(peak.phase, 'pour'); assert.ok(peak.level > 0.71 && peak.rain === 1);
  const mid = weatherAt(t0 + 40_000);
  assert.equal(forceToggle(t0 + 40_000), 'drain'); // mitten im Anstieg beendet
  assert.ok(Math.abs(weatherAt(t0 + 40_001).level - mid.level) < 0.01, 'Pegel springt beim Beenden');
  assert.equal(weatherAt(t0 + 40_000 + 14_000 + 30_000).phase, 'drain');
  assert.equal(weatherAt(t0 + 200_000).phase, 'clear'); assert.equal(forceState(), 'auto');
  assert.equal(forceToggle(t0), 'storm'); assert.equal(forceToggle(t0 + 2000), 'auto'); // noch im Aufzug beendet: einfach weg
  assert.equal(weatherAt(t0 + 2001).phase, 'clear');
});

test('Flutkarte: weich zwischen den Punkten, feste Flächen bleiben trocken, Wasser reicht bis an die Wand', () => {
  setField({ w: 3, h: 2, k: 10, d: Uint8Array.from([51, 102, 255, 51, 102, 255]) });
  assert.ok(Math.abs(heightAt(5, 5) - 0.2) < 1e-6); assert.ok(Math.abs(heightAt(10, 5) - 0.3) < 1e-6);
  assert.equal(heightAt(25, 5), 2);                      // fest
  assert.ok(Math.abs(heightAt(19.9, 5) - 0.4) < 1e-6);   // direkt vor der Wand zählt nur der freie Nachbar
  assert.ok(depthAt(5, 5, 0.5) > 0.29 && depthAt(25, 5, 1) < 0);
  setField(null); assert.equal(heightAt(5, 5), 2);
});

test('gebackene Flutkarte liegt bei der Karte: 1120 × 1120 Graustufen', () => {
  const b = readFileSync(new URL('../art/ibiza/flood.png', import.meta.url));
  assert.equal(b.readUInt32BE(16), 1120); assert.equal(b.readUInt32BE(20), 1120); assert.equal(b[25], 0); // Farbtyp 0 = Graustufen
});
