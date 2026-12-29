// Jahreszeit, Nacht, Licht, Klang: was mehrere Pakete zusammen halten müssen (jahreszeit, leitstand, hafenstadt, dschungel, maschinen, polar, nacht, bild)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REG } from '../../js/park/index.js';
import { ORTE } from './hilfe.mjs';
import { welt, um, bild } from './nacht-hilfe.mjs';
import { schluss, park } from '../../js/park/simwelt.js';
import { FLAGGE, JAHR, jahr } from '../../js/park/jahreszeit/jahr.js';
import { TAFEL } from '../../js/park/leitstand/tafel.js';
import { winter } from '../../js/park/hafenstadt/winter.js';
import { fruehling } from '../../js/park/bild/dschungel.js';
import { spuk, fahrt, schluss as maschinenSchluss } from '../../js/park/maschinen/takt.js';
import { schluss as nachtSchluss, OFFEN } from '../../js/park/nacht/nacht.js';
import { pfiff } from '../../js/park/bild/leben.js';
import { zeiten } from '../../js/park/bild/licht.js';
import { baut } from '../../js/park/phase2/bild.js';

const an = (T, id) => T.L().ereignisse.includes(id);
const stelle = (T, w) => { if (w) T.S().flags[FLAGGE] = w; else delete T.S().flags[FLAGGE]; T.vor(1); T.welt.zu(); return T; };

test('Der Merker der Jahreszeit heißt in jedem Paket dasselbe, auch ausgeschrieben und mit Umlaut', () => {
  for (const [w, id] of [[undefined, 'februar'], ['fruehling', 'fruehling'], ['Frühlingserwachen', 'fruehling'], ['sommer', 'sommer'], ['nachtpark', 'sommer'], ['halloween', 'halloween'], ['Halloween', 'halloween'], ['winter', 'winter'], ['Wintertraum', 'winter'], ['quatsch', 'februar']]) {
    const s = { flags: { [FLAGGE]: w } }; assert.equal(jahr(s).id, id, w); assert.deepEqual([fruehling(s), spuk(s), winter(s)], [id === 'fruehling', id === 'halloween', id === 'winter'], w);
  }
});

test('Leitstand, Umbauten: ein Tipp je Jahreszeit stellt den Park um (Öffnung, Laternen, Maschine, Nachtschicht), der letzte führt in den Februar zurück; Phase 2 fängt an zu bauen', () => {
  const T = welt({ zeit: '11:00' }), zu = { weg: [['start'], ['schalter']] };
  const tippe = name => { const id = new RegExp(`data-id="(\\d+)"[^>]*>(?:(?!data-id).)*${name}`).exec(TAFEL.male(T.welt.kontext(), zu).html)?.[1]; assert.ok(id, `${name} steht auf der Seite`); TAFEL.tipp(T.welt.kontext(), zu, id); };
  for (const z of [...JAHR.slice(1), JAHR[0]]) {
    tippe('Jahreszeit'); assert.equal(T.S().flags[FLAGGE], z.id === 'februar' ? undefined : z.id); T.vor(1); T.welt.zu();
    assert.match(TAFEL.male(T.welt.kontext(), zu).html, new RegExp(z.name)); const O = park(T.welt.kontext()).lies('leitung').oeffnung; assert.deepEqual([O.von, O.bis], z.zeit, z.id);
    for (const [wer, f] of [['alle', schluss], ['maschinen', maschinenSchluss], ['nacht', s => nachtSchluss({ s })]]) assert.equal(f(T.S()), z.zeit[1], `${wer} bei ${z.id}`);
  }
  tippe('Phase 2'); assert.ok(baut(T.S())); T.vor(1); T.vor(1); T.welt.zu(); assert.ok(an(T, 'phase2-bau'), 'auf der Westwiese wird gebaut'); tippe('Phase 2'); assert.ok(!baut(T.S()));
});

test('Licht, Feuer, Wasser, Maschine und Pfeife richten sich nach dem Parkschluss, den die Leitung sagt, auch nach einem von Hand gestellten', () => {
  for (const [w, hand, zu] of [[null, null, 1200], ['fruehling', null, 1080], ['halloween', null, 1380], ['winter', null, 1320], [null, 1290, 1290]]) {
    const T = stelle(welt({ zeit: '11:00', x: 200.5, y: 215.5 }), w); if (hand) park(T.welt.kontext()).befehl('leitung', { art: 'oeffnung', von: 540, bis: hand });
    const L = min => { um(T, `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`); T.vor(0.2); T.welt.zu(); bild(T); return T.v.ebene.lichtJetzt(); }, name = `${w} ${hand}`;
    if (zu > 1100) { const l = L(zu - 6); assert.deepEqual([l.lampen, l.feuer, l.ruhe], [1, 1, 0], `${name}: bis zum Schluss volles Licht`); assert.equal(fahrt(zu - 1, schluss(T.S())), 1); assert.ok(pfiff({ tag: 1, min: zu - 5 }, T.S()) != null); }
    const m = L(zu + 25); assert.ok(m.lampen <= 0.5 && m.lampen > 0.4 && m.ruhe > 0.8, `${name}: danach niedrige Stufe`); assert.equal(fahrt(zu + 31, schluss(T.S())), 0); assert.equal(pfiff({ tag: 1, min: zu + 5 }, T.S()), null);
    assert.equal(L(zu + 45).feuer, 0, name); assert.equal(an(T, OFFEN), false);
  }
  for (const zu of [1020, 1080, 1200, 1320, 1380]) for (let m = 331; m < 1740; m++) { const a = zeiten(m - 1, 0, zu), b = zeiten(m, 0, zu); for (const n of ['fenster', 'lampen', 'feuer', 'ruhe']) assert.ok(Math.abs(a[n] - b[n]) <= 0.35, `${n} springt um ${m} bei Schluss ${zu}`); }
});
