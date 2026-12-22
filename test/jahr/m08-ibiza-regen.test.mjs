// Regentage im August 2027: „Land unter“ und „Lobby-Rafting“ gehen nur, solange es nass ist. Wer nur mittags und abends spielt, muss beide
// schaffen können, ohne nach 21 Uhr zu spielen; der Event-Screen sagt vorher, wann es regnet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schauer, wetter } from '../../js/jahr/m08-ibiza/urlaub.js';
import { wetter as weltWetter } from '../../js/ibiza/uhr.js';

const MIN = 60_000, T = (d, h = 0, m = 0) => new Date(2027, 7, d, h, m).getTime();
const nass = t => { const w = weltWetter(t); return w.regen || w.flut || w.nachflut; };

test('Die Vorhersage ist das Wetter der Welt: jede Minute im August gleich nass', () => {
  const l = schauer(T(1), 34);
  for (let t = T(1); t < T(35); t += 5 * MIN) {
    const s = l.find(x => t >= x.von && t < x.bis);
    if (l.some(x => Math.abs(t - x.von) < 2 * MIN || Math.abs(t - x.bis) <= 5 * MIN)) continue; // die ersten Tropfen, die letzten Pfützen
    assert.equal(!!s, nass(t), new Date(t).toLocaleString('de-DE'));
  }
});

test('Erreichbar mittags und abends: an mindestens drei Mittagen und vier Abenden je über eine halbe Stunde nass, nie erst nach 21 Uhr', () => {
  const l = schauer(T(1), 31), zeit = (a, b) => { let n = 0; for (let d = 1; d <= 31; d++) { let m = 0; for (const s of l) m += Math.max(0, Math.min(s.bis, T(d, b)) - Math.max(s.von, T(d, a))) / MIN; if (m >= 30) n++; } return n; };
  const mittag = zeit(12, 14), abend = zeit(18, 21);
  console.log(`  August 2027: ${mittag} Mittage (12–14 Uhr), ${abend} Abende (18–21 Uhr) mit mindestens 30 nassen Minuten`);
  assert.ok(mittag >= 3 && abend >= 4);
  for (const s of schauer(T(1), 31)) assert.ok(new Date(s.von).getHours() < 21);
});

test('Text: läuft gerade, heute noch, erst in Tagen', () => {
  assert.match(wetter(T(10, 13, 20)), /^Land unter\. .*noch bis 13:5\d\.$/);
  assert.match(wetter(T(10, 9)), /^Heute Regen gegen 10:40 und 13:0\d und 18:5\d\./);
  assert.match(wetter(T(11, 9)), /^Sonne\. Nächster Regen am 14\.8\. gegen 11:5\d\.$/);
});
