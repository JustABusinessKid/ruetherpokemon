// Rabino Expo (März): Jede Mission ist ohne Vorwissen zu schaffen. Der Spieler im Test (test/anzeige.mjs) tippt nur auf das, was
// Schritt, Spur und Pfeil gerade zeigen; dazu die Tür, vor der er steht, und den Knopf, der auf dem Schirm steht („Abgang“).
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../js/jahr/index.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { canExtract } from '../../js/quest/engine.js';
import { fuehrung } from '../../js/quest/schritte.js';
import { spieleNachAnzeige } from '../anzeige.mjs';

// Mission → [Sekunden, so oft erwischt], höchstens; Teams: klein und groß
const GRENZE = {
  'm03-lambo': [120, 6, ['hildegard'], ['hildegard', 'micha', 'viktor']],
  'm03-teilnehmer': [180, 6, ['hildegard']],
  'm03-zypern': [160, 7, ['micha']],
  'm03-paketflut': [260, 11, ['ramona']],
  'm03-bot': [120, 6, ['micha', 'hildegard']],
  'm03-insider': [120, 6, ['viktor']],
  'm03-kulisse': [120, 10, ['christian'], ['christian', 'hildegard', 'micha']],
  'm03-masterclass': [260, 13, ['christian'], ['christian', 'hildegard', 'micha']],
};
const tu = (st, z) => {
  if (canExtract(st)) return { type: 'extract' };
  const u = st.units[st.regie.wer];
  return z?.tuer != null && !u.intent && !u.path.length && !u.held ? { type: 'door', unit: u.i, door: z.tuer } : null;
};

for (const [id, [sekunden, erwischt, ...teams]] of Object.entries(GRENZE)) test(`${id}: nur nach der Anzeige gespielt bis zum Erfolg, jede Variante, mehrere Seeds`, () => {
  const m = EVENT_BY_ID[id];
  assert.ok(m.regie?.auftrag && m.labels?.length && !m.strikes, `${id}: Führung, Raumnamen, kein Rauswurf`);
  assert.ok(m.intro.length <= 260 && m.intro.split(/[.!?]“? /).length <= 3, `${id}: höchstens drei kurze Sätze Geschichte`);
  assert.ok(m.hint.length <= 130 && m.hint.split(/[.!?]“? /).length <= 2, `${id}: eine Aufgabe`);
  assert.equal(new Set(m.tipps.map(t => t.id)).size, m.tipps.length);
  for (const t of m.tipps) assert.ok(t.sagt.length <= 140, `${id}: Regel zu lang (${t.sagt.length}): ${t.sagt}`);
  m.layouts[0].variants.forEach((v, variante) => {
    // schon hinter dem Briefing steht die erste Aufgabe, nicht „Kurz warten“ und nicht der zweite Schritt
    const erst = m.regie.auftrag(spieleNachAnzeige(m, { variante, team: teams[0], max: 0 }).st);
    assert.doesNotMatch(erst, /Kurz warten|Sperrmüll/, `${id}/${v.id}: ${erst}`); assert.ok(erst.length <= 42, erst);
    for (const team of teams) for (let seed = 1; seed <= 12; seed++) {
      const { st, auftraege } = spieleNachAnzeige(m, { seed, variante, team, tu, pause: seed % 2 ? 1500 : 700 }), tag = `${id}/${v.id} zu ${team.length}, Seed ${seed}`;
      assert.equal(st.thrown, 0);
        assert.equal(st.result, 'success', `${tag}: ${st.result} ${st.reason} bei „${auftraege.at(-1)}“`);
      assert.ok(st.time <= sekunden * 1000 && st.caught <= erwischt, `${tag}: ${Math.round(st.time / 1000)} s, ${st.caught}× erwischt`);
      for (const a of auftraege) assert.ok(a.length <= 42, `${tag}: Schritt zu lang (${a.length}): ${a}`);
    }
  });
});

// Notausgang in js/quest/schritte.js: ziele(st) sieht noch das zuletzt gezeigte Ziel und kann es festhalten
test('Führung: ziele(st) kennt das eben gezeigte Ziel; unterwegs springt die Spur nicht zwischen zwei ähnlich weiten Zielen', () => {
  const gesehen = [], ziele = [];
  const { st: q } = spieleNachAnzeige(EVENT_BY_ID['m04-ps3lager'], { seed: 12, team: ['ramona'], pause: 700, tu: st => { const z = st.regie.ziel, k = z && `${z.x},${z.y}`; if (k && ziele.at(-1) !== k) ziele.push(k); } });
  assert.equal(q.result, 'success');
  assert.ok(ziele.length <= 2 * (5 + q.caught), `je Turm einmal holen, einmal bringen: ${ziele.join(' ')}`);
  const f = fuehrung({ schritte: [{ text: 'x', fertig: () => false, ziele: st => { gesehen.push(st.regie.ziel?.x ?? null); return [{ x: 5, y: 5 }]; } }] });
  const st = { time: 0, w: 9, h: 9, enemies: [], units: [{ i: 0, x: 1.5, y: 1.5 }], objs: [], legend: {} }, R = { pathTo: () => [{ x: 5, y: 5 }], frei: () => true };
  f.start(st, R); f.schritt(st, 50, [], R); st.time = 500; f.schritt(st, 50, [], R);
  assert.deepEqual(gesehen, [null, 5]);
});
