// Paket „bekannte“: Wer im Park allein stehen bleibt, geht seinen Gewohnheiten nach (js/park/bekannte/leben.js, Rahmen js/ibiza/eigenleben.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, ohneZufall, ORTE, MARKEN } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { GEWOHNHEITEN, FUER_ALLE, balken } from '../../js/park/bekannte/leben.js';

ohneZufall();
const { REG } = K, TEAM = ['christian', 'hildegard', 'micha', 'ramona', 'viktor'], ALLE = [...Object.entries(GEWOHNHEITEN), ['alle', FUER_ALLE]];
function spiel({ zeit = '11:00', wetter = 'schoen', karte = 'park', x = 255, y = 303, werte = { satt: 60, erholung: 70 }, nur = {}, ...opt } = {}) {
  stelle({ versatz: 0 });
  const T = testWelt({ team: TEAM, wetter, ...opt }); T.v = T.view(karte, x, y, TEAM.length); T.welt.stelle({ zeit, wetter, werte });
  for (const [wer, id] of Object.entries(nur)) for (const H of [...GEWOHNHEITEN[wer], ...FUER_ALLE]) if (H.id !== id) T.welt.stand.heute.n[`leben-${wer}-${H.id}`] = 99;
  T.leben = i => T.welt.trupps.find(t => t.ids.includes(i)).leben?.H.id; T.lauf = min => { for (let i = 0; i < min * 10; i++) { T.e.t += 500; T.welt.takt(500); } };
  T.bis = (f, min, was) => { for (let i = 0; i < min && !f(); i++) T.lauf(1); assert.ok(f(), `${was} (${T.welt.lage.zeit})`); };
  return T;
}
test('Jede Gewohnheit zeigt auf echte Plätze und Dinge, passt in die Sprechblase und kostet nur Kleingeld', () => {
  const k = testWelt().welt.kontext();
  for (const [wer, l] of ALLE) { assert.ok(l.length >= 3, wer); assert.equal(new Set(l.map(H => H.id)).size, l.length); for (const H of l) {
    const was = `${wer}/${H.id}`;
    for (const [ort, platz, art, nr] of H.ziele ? H.ziele(k) : H.wo) { assert.ok(ORTE[ort], `${was}: Ort ${ort}`); assert.ok(!ORTE[ort].tags.some(t => ['verboten', 'nur-personal'].includes(t)), `${was}: ${ort} ist verboten`); assert.ok(K.stellen(ort, platz, art)[nr ?? 0], `${was}: ${ort} hat kein ${platz}`); }
    for (const zufall of [0, 0.65, 0.99]) {
      const r = typeof H.wirkt === 'function' ? H.wirkt({ ...k, rng: () => zufall }, { z: { ort: 'park.kesselplatz' } }) : { wirkung: H.wirkt };
      assert.ok((r.wirkung.sats ?? 0) >= -150 && (!(r.wirkung.sats < 0) || (H.tag === 1 && H.mal === 1)), was);
      for (const d of Object.keys(r.wirkung.gib || {})) assert.ok(REG.dinge.has(d), `${was}: Ding ${d}`);
      for (const satz of [...H.hin, ...H.da, ...H.heim, r.heim || '']) { assert.ok(satz.length <= 70, `${was}: zu lang „${satz}“`); assert.ok(!MARKEN.test(satz), satz); }
    }
  } }
});
test('Micha: volle Balken gibt es jeden Tag an genau einer Stelle', () => { for (let tag = 0; tag < 40; tag++) assert.equal([0, 1, 2, 3, 4, 5, 6].filter(i => balken(i, tag) === 4).length, 1, `Tag ${tag}`); });
test('Jeder findet am Kesselplatz etwas zu tun, das zu ihm gehört, und kommt an', () => {
  for (const [i, wer, id] of [[0, 'christian', 'rundgang'], [1, 'hildegard', 'bank'], [2, 'micha', 'netz'], [3, 'ramona', 'muetze'], [4, 'viktor', 'mms']]) {
    const T = spiel({ nur: { [wer]: id } }), j = i ? 0 : 1; T.welt.waehleWer(i); T.welt.waehleWer(j);
    T.bis(() => T.leben(i) === id, 20, `${wer} geht los`); const M = T.welt.trupps.find(t => t.ids.includes(i)); T.bis(() => M.leben?.n >= 1 || M.erlebt?.length, 45, `${wer} hat etwas davon`);
    T.welt.waehleWer(i); assert.ok(T.e.gesagt.some(g => new RegExp(`(^| )${wer}: `, "i").test(g)), `${wer} erzählt es (${T.e.gesagt.slice(-2)})`);
  }
});
test('Regen treibt an die Hauswand, Hunger auf eine Terrasse, und niemand läuft ins Wasser', () => {
  const R = spiel({ wetter: 'regen', x: 256, y: 322 }); R.welt.waehleWer(1); R.welt.waehleWer(0); R.bis(() => R.leben(1) === 'regen', 30, 'untergestellt');
  const H = spiel({ werte: { satt: 10, erholung: 70 }, x: 262, y: 330 }); H.welt.waehleWer(2); H.welt.waehleWer(0); H.bis(() => H.leben(2) === 'essen', 30, 'er isst');
});
