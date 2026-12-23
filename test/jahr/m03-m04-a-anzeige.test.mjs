// Rabino Expo (März) und Ostern (April): Jede Mission ist ohne Vorwissen zu schaffen. Der Spieler im Test (test/anzeige.mjs) tippt nur auf das, was
// Schritt, Spur und Pfeil gerade zeigen; dazu die Tür, vor der er steht, und den Knopf, der auf dem Schirm steht („Abgang“, „Abhauen“).
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../js/jahr/index.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { canExtract } from '../../js/quest/engine.js';
import { spieleNachAnzeige } from '../anzeige.mjs';

// Mission → [Sekunden, so oft erwischt], höchstens; Teams: klein und groß
const GRENZE = {
  'm03-lambo': [150, 6, ['hildegard'], ['hildegard', 'micha', 'viktor']],
  'm03-teilnehmer': [180, 6, ['hildegard']],
  'm03-zypern': [150, 7, ['micha']],
  'm03-paketflut': [240, 10, ['ramona']],
  'm03-bot': [120, 6, ['micha', 'hildegard']],
  'm03-insider': [120, 6, ['viktor']],
  'm03-kulisse': [120, 10, ['christian'], ['christian', 'hildegard', 'micha']],
  'm03-masterclass': [260, 18, ['christian'], ['christian', 'hildegard', 'micha']],
  'm04-eierversteck': [100, 6, ['micha']],
  'm04-fruehstueck': [300, 9, ['hildegard']],
  'm04-osterfeuer': [260, 8, ['christian'], ['christian', 'micha', 'viktor']],
  'm04-ps3lager': [240, 5, ['ramona'], ['ramona', 'hildegard', 'viktor']],
  'm04-mms': [120, 5, ['christian']],
  'm04-lueften': [90, 4, ['hildegard'], ['hildegard', 'micha', 'christian']],
  'm04-keller': [260, 11, ['micha'], ['micha', 'ramona', 'viktor']],
};
const aufPlatz = (st, u) => st.pads.some(p => p.x === Math.floor(u.x) && p.y === Math.floor(u.y));
const tu = (st, z) => {
  if (canExtract(st)) return { type: 'extract' };
  // „Weglaufen! Alle zum Auto“ gilt allen, nicht nur dem, von dem die Spur ausgeht
  if (st.regie.lage === 'jagd') return st.units.filter(u => !u.down && !u.held && !u.path.length && !aufPlatz(st, u)).map(u => ({ type: 'move', unit: u.i, to: { x: st.pads[u.i].x + 0.5, y: st.pads[u.i].y + 0.5 } }));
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
    for (const team of teams) for (const seed of [1, 2, 3, 4, 5, 6]) {
      const { st, auftraege } = spieleNachAnzeige(m, { seed, variante, team, tu }), tag = `${id}/${v.id} zu ${team.length}, Seed ${seed}`;
      assert.equal(st.thrown, 0);
        assert.equal(st.result, 'success', `${tag}: ${st.result} ${st.reason} bei „${auftraege.at(-1)}“`);
      assert.ok(st.time <= sekunden * 1000 && st.caught <= erwischt, `${tag}: ${Math.round(st.time / 1000)} s, ${st.caught}× erwischt`);
      for (const a of auftraege) assert.ok(a.length <= 42, `${tag}: Schritt zu lang (${a.length}): ${a}`);
    }
  });
});
