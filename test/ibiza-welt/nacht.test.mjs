// Ibiza-Welt: Der Urlaubstag läuft durch die Nacht (00:30 bis 05:00). Wer dann noch da ist, was offen hat, und was mit alten Spielständen passiert.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { lage, stelle, setWetter, tagBeginn, uhr, TAG_MS } from '../../js/ibiza/uhr.js';
import { stand, mitNacht } from '../../js/ibiza/figuren.js';
import { testWelt, ohneZufall } from './hilfe.mjs';
ohneZufall();
const T0 = Date.UTC(2027, 7, 3, 9, 0), alte = ms => Math.floor((ms - Date.UTC(2026, 0, 1, 4, 0)) / (95 * 60_000)); // so zählte die alte Uhr die Tage

test('Nach der Sperrstunde leert sich das Hotel zu Fuß: um eins sind alle heim, die keinen Nachtdienst haben; Tiere und Wachen bleiben', () => {
  stelle({ versatz: 0 }); setWetter('schoen'); const T = testWelt(); T.view('out', 60, 64); T.welt.takt(16); const W = T.welt.figuren, um = z => { stelle({ versatz: 0 }); stelle({ zeit: z, tag: 'mi' }, T0); return lage(T0, T0); };
  const da = L => W.figs.filter(f => stand(W, f, L)), vor = da(um('00:25')), spring = [];
  assert.ok(vor.length > 40, `${vor.length} vor der Sperrstunde`);
  { const L = um('00:25'), wo = new Map(vor.map(f => [f, stand(W, f, L)])), M = um('00:31'); for (const [f, p] of wo) if (!stand(W, f, M)) spring.push(`${f.id}@${p.e?.ort}`); }
  assert.ok(spring.length <= vor.length * 0.05, `Wer seinen Platz hat, geht zu Fuß heim (die Ausnahmen haben selbst „weg“ im Plan): ${spring}`);
  const nachts = da(um('01:30')), fremd = nachts.filter(f => mitNacht(f.def) !== f.def && f.def.tag.at(-1).heim == null && !f.def.nachts && !f.def.tags?.includes('tier') && !f.def.tag.some(e => K.minuten(e.von) >= K.SPERRSTUNDE));
  assert.deepEqual(fremd.map(f => f.id), []); assert.ok(nachts.some(f => f.def.tags?.includes('security')) && nachts.some(f => f.def.tags?.includes('tier')));
  for (const id of ['weltlauf-braut', 'weltlauf-feuerwehrmann#0', 'weltlauf-regengast#0']) { const f = W.figs.find(x => x.id === id); assert.ok(f, id); assert.equal(stand(W, f, um('00:40')), null, `${id}: nur da, wenn sein Ereignis war`); }
});
test('Zimmer, Flügel und Lobbys sind die ganze Nacht offen, Lokale nicht', () => {
  const T = testWelt(); T.view('lobby-palace', 25, 12);
  for (const z of ['00:45', '03:00', '04:55']) { T.welt.stelle({ zeit: z }); const k = T.welt.kontext(); for (const o of ['lobby-palace', 'savina', 'wing-3000', 'wing-7000.flur']) assert.ok(K.offen(o, k), `${o} um ${z}`); for (const o of ['xtra-time', 'nassau', 'la-sal', 'lobby-palace.bar', 'spa', 'lobby-palace.rezeption' /* der Nachtportier schläft */]) assert.ok(!K.offen(o, k), `${o} um ${z}`); }
});
test('Alte Spielstände: Die Tagesnummern laufen bis August 2027 nie zurück, der erste Tag mit der neuen Uhr ist ein frischer Tag', () => {
  stelle({ versatz: 0 });
  for (let t = Date.UTC(2026, 11, 20); t < Date.UTC(2027, 7, 2); t += 3.7 * 86_400_000) assert.ok(uhr(t).tag >= alte(t), new Date(t).toISOString());
  const t = Date.UTC(2026, 11, 27, 15, 0), T = testWelt({ t }), s = T.welt.stand; s.tag = alte(t); s.t = t; s.einmal['weltlauf-giessen'] = s.tag; s.einmal['r:x:0'] = 1e9; s.zust.nass = t + 1e6;
  T.view('out', 60, 64); T.vor(1); const n = T.welt.stand; assert.ok(n.tag === T.welt.lage.tag && n.einmal['weltlauf-giessen'] !== n.tag && n.einmal['r:x:0'] === 1e9 && Number.isFinite(n.t));
});
test('Eine Nacht wach: Uhr, Licht und Werte laufen glatt durch, danach ist es halb sechs', () => {
  const T = testWelt(); T.view('out', 60, 64); T.welt.stelle({ zeit: '23:50' }); const tag = T.welt.lage.tag; let vor = T.welt.lage.min;
  while (T.welt.lage.tag === tag) { T.vor(5); assert.ok(T.welt.lage.tag > tag || T.welt.lage.min > vor); vor = T.welt.lage.min; if (T.welt.blatt) T.welt.zu(); }
  assert.ok(T.welt.lage.min < K.TAG0 + 6); stelle({ versatz: 0 }); assert.equal(uhr(tagBeginn(3) + TAG_MS - 1).phase, 'tief');
});
