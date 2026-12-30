// Klang über der Kulisse: Gemurmel nach der Zahl der Gäste im Bild, Töne der Jahreszeit am richtigen Ort zur richtigen Stunde, Funk in den Servicegängen
import test from 'node:test';
import assert from 'node:assert/strict';
import { welt, laufe, um, geh } from './nacht-hilfe.mjs';
import { M } from '../../js/park/besucher/bild.js';
import { FLAGGE } from '../../js/park/jahreszeit/jahr.js';
import { TOENE, FUNK, funkspruch } from '../../js/park/jahreszeit/klang.js';

const O = { fruehling: [333, 186, '11:00', '21:00'], sommer: [265, 363, '21:30', '14:00'], halloween: [253, 301, '19:00', '14:00'], winter: [178, 205, '15:00', '23:30'] };
const saison = (T, id) => { const art = q => `${q.type} ${q.t} ${q.g}`, p = new Set([0.1, 0.7].map(z => art(TOENE[id].ton(z)[0]))); return T.e.toene.filter(x => Array.isArray(x) && x.length > 1 && p.has(art(x[0]))); };

test('Jahreszeit klingt: jede an ihrem Ort und zu ihrer Stunde, im Februar und zur falschen Zeit nicht', () => {
  for (const [id, [x, y, da, weg]] of Object.entries(O)) {
    const T = welt({ zeit: da, x, y }); T.S().flags[FLAGGE] = id; um(T, da); T.e.toene.length = 0; laufe(T, 40); const n = saison(T, id).length; assert.ok(n >= 2 && n <= 8, `${id}: ${n} in 40 Sekunden`);
    um(T, weg); T.e.toene.length = 0; laufe(T, 20); assert.equal(saison(T, id).length, 0, `${id} um ${weg}`);
  }
  const T = welt({ zeit: '11:00', x: 333, y: 186 }); T.e.toene.length = 0; laufe(T, 20); assert.equal(saison(T, 'fruehling').length, 0);
});
test('Gemurmel: so laut, wie Gäste im Bild sind; ohne Gäste still', () => {
  const T = welt({ zeit: '13:00' }), laut = n => { T.e.toene.length = 0; for (let i = 0; i < 20; i++) { M.gezeichnet = n; laufe(T, 0.1); } return T.e.toene.filter(x => x?.stimmen != null).map(x => x.stimmen).at(-1) ?? 0; };
  assert.equal(laut(0), 0); assert.ok(laut(5) > 0.1); assert.ok(laut(40) > laut(10)); assert.equal(laut(500), 1);
});
test('Funk in den Gängen: der erste nach ein paar Sekunden, dann selten; ein Störfall steht vorn, über einem Gespräch schweigt er', () => {
  const T = welt({ zeit: '13:00' }); T.S().tasche.generalschluessel = 1; geh(T, 'park-gaenge', 262, 188); T.welt.zu(); T.e.gesagt.length = 0; laufe(T, 12); const F = () => T.e.gesagt.filter(q => /^Funk: „/.test(q)); assert.equal(F().length, 1); laufe(T, 30); assert.equal(F().length, 1); laufe(T, 50); assert.ok(F().length >= 2);
  const k = T.welt.kontext(), l = Array.from({ length: 24 }, (_, i) => funkspruch(k, i)); assert.ok(l.some(q => /Tor an Zentrale: [\d.]+ im Park/.test(q)), l.join(' | ')); assert.ok(new Set(l).size >= FUNK.length); for (const q of l) assert.doesNotMatch(q, /undefined|NaN/);
});
test('Wintertraum: vierzehn bis zweiundzwanzig Uhr. Vorher kommt kein Gast, die Dampfmaschine pfeift nicht und verspricht es für vierzehn Uhr', async () => {
  const { oeffnet, schluss } = await import('../../js/park/simwelt.js'), { offen } = await import('../../js/park/maschinen/takt.js');
  const T = welt({ zeit: '08:00' }); T.S().flags[FLAGGE] = 'winter'; laufe(T, 6); assert.deepEqual([oeffnet(T.S()), schluss(T.S())], [840, 1320]);
  um(T, '12:00'); laufe(T, 6); let k = T.welt.kontext(); assert.equal(offen(k.l, k.s), false); const frueh = (await import('../../js/park/simwelt.js')).park(k).lies('gaeste').imPark;
  um(T, '15:30'); laufe(T, 6); k = T.welt.kontext(); assert.equal(offen(k.l, k.s), true); const voll = (await import('../../js/park/simwelt.js')).park(k).lies('gaeste').imPark; assert.ok(frueh < 900 && voll > frueh + 1500, `${frueh} um zwölf, ${voll} um halb vier`);
});
