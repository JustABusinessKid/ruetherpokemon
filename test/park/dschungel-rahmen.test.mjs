// Rahmen, zwei Ergänzungen aus dem Paket dschungel: ziel-ort nimmt die Kennung eines Punkts, plausch nennt mit mit: '<figur>', wer antwortet (docs/ibiza-welt.md)
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, fakeG } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';

const PU = 'dschungel-z-trommel', male = v => { v.st.objs ||= []; const u = v.st.units[0]; v.ebene.male('boden', fakeG(), { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }, 0); };

test('Ein Punkt ist ein Ziel der goldenen Spur: Name im Kopf, die Spur bleibt bis genau vor ihm liegen und ist dann weg; ein Ort gilt weiter, sobald man ihn betritt', () => {
  const T = testWelt(), F = () => T.welt.stand.flags, hin = (x, y) => { const v = T.view('park', x, y, 3); T.vor(0.1); male(v); };
  assert.deepEqual([K.ortDaten(PU).map, K.ortDaten(PU).rect.slice(0, 2)], ['park', [294, 141]]); assert.equal(K.ortDaten('gibt-es-nicht'), null);
  hin(271, 136); F()['ziel-ort'] = PU; hin(271, 136); assert.equal(F()['ziel-ort'], PU); assert.equal(T.welt.hud().ziel, K.REG.punkte.get(PU).name);
  hin(290, 137); assert.equal(F()['ziel-ort'], PU, 'fünf Felder davor liegt sie noch'); hin(294, 141); assert.equal(F()['ziel-ort'], undefined, 'davor ist sie weg');
  F()['ziel-ort'] = 'park.weg-pfad-der-ahnen-4'; hin(290, 137); assert.equal(F()['ziel-ort'], undefined);
});

test('Plausch: mit nennt, wer antwortet, auch wenn ein anderer näher steht; ist die Figur nicht da, bleibt es still', () => {
  const reden = (id, ort, leute, zeilen) => { // [Kennung, Felder neben der Mitte] auf einem Platz ohne andere Figuren
    const [a, b, c, d] = K.ortDaten(ort).rect, x = Math.round((a + c) / 2), y = Math.round((b + d) / 2), F = ([n, dx]) => ({ id: `${id}-${n}`, name: n, look: {}, tag: [{ von: '05:30', ort, platz: 'treff' }], ...(n === 'a' && { plausch: [zeilen] }) });
    K.installPaket({ id, figuren: leute.map(F), anhang: leute.map(([n, dx]) => ({ figur: `${id}-${n}`, tag: [{ ort, at: [[x + dx, y]] }] })) });
    const T = testWelt(), l = new Set(); T.welt.stelle({ zeit: '12:00' }); T.view('park', x, y + 1, 3); T.vor(0.1);
    for (let i = 0; i < 160; i++) { T.e.t += 250; T.welt.takt(250); for (const q of T.welt.blasen) if (q.fig?.def?.id.startsWith(id)) l.add(`${q.fig.def.id.slice(id.length + 1)}: ${q.text}`); } return [...l].sort(); };
  const z = id => ({ mit: `${id}-b`, zeilen: ['B, bist du da?', 'Ja.'] });
  assert.deepEqual(reden('spureins', 'park.tempelplatz', [['a', 0], ['nah', 1], ['b', 5]], z('spureins')), ['a: B, bist du da?', 'b: Ja.']);
  assert.deepEqual(reden('spurzwei', 'park.hansaplatz', [['a', 0], ['nah', 1]], z('spurzwei')), []);
  assert.deepEqual(reden('spurdrei', 'park.kesselplatz', [['a', 0], ['nah', 1], ['b', 5]], ['Wer da?', 'Ich.']), ['a: Wer da?', 'nah: Ich.'], 'ohne mit antwortet wie bisher der Nächste');
});
