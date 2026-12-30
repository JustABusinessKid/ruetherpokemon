// Jahreszeit, Nacht, Licht, Klang: was mehrere Pakete zusammen halten müssen (jahreszeit, leitstand, hafenstadt, dschungel, maschinen, polar, nacht, bild)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REG } from '../../js/park/index.js';
import { ORTE, fakeG } from './hilfe.mjs';
import { welt, um, bild, steht } from './nacht-hilfe.mjs';
import { schluss, park, setSimulation } from '../../js/park/simwelt.js';
import { FLAGGE, JAHR, jahr } from '../../js/park/jahreszeit/jahr.js';
import { TAFEL } from '../../js/park/leitstand/tafel.js';
import { winter } from '../../js/park/hafenstadt/winter.js';
import { fruehling } from '../../js/park/bild/dschungel.js';
import { nameVon } from '../../js/ibiza/wege.js';
import { spuk, spukt, fahrt, schluss as maschinenSchluss } from '../../js/park/maschinen/takt.js';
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

test('Klang: Kein Ort draußen hat zwei Besitzer, und wer von einer Welt in die andere geht, hört nirgends einen Sprung', () => {
  const wer = new Map(); for (const [id, P] of REG.pakete) for (const [o, d] of Object.entries(P.orte || {})) if (d.klang && ORTE[o]?.map === 'park') wer.set(o, [...(wer.get(o) || []), id]);
  assert.deepEqual([...wer].filter(([, l]) => l.length > 1), []);
  const WEGE = { 'Maschinen, Hafen': [[172, 268], [164, 262], [159, 247], [159, 236], [156, 220], [152, 208]], 'Maschinen, Polar': [[315, 303], [322, 300], [330, 291], [340, 283], [346, 279]], 'Dschungel, Polar': [[392, 187], [401, 193], [402, 200], [402, 210], [402, 222]],
    'Vorplatz, Eingang, Maschinen': [[279, 410], [279, 385], [272, 368], [262, 350], [252, 325]], 'Hafen, Dschungel': [[222, 172], [238, 166], [251, 161], [268, 162], [290, 172], [312, 180]] };
  for (const zeit of ['11:01', '23:30']) for (const [name, weg] of Object.entries(WEGE)) {
    const T = welt({ zeit }); let war = null;
    for (let i = 1; i < weg.length; i++) for (let j = 0; j < 10; j++) {
      const [a, b] = [weg[i - 1], weg[i]]; T.v.u.x = a[0] + (b[0] - a[0]) * j / 10 + 0.5; T.v.u.y = a[1] + (b[1] - a[1]) * j / 10 + 0.5; for (let q = 0; q < 3; q++) { T.e.t += 250; T.welt.takt(250); } T.welt.zu();
      const r = T.e.kulisse?.rauschen; if (war && r) assert.ok(Math.abs(r.laut - war.laut) <= 0.12, `${zeit} ${name} ${T.v.u.x.toFixed(0)}/${T.v.u.y.toFixed(0)}: ${war.laut} → ${r.laut}`); war = r || war;
    }
  }
});

test('Abendshow: eine Show für Kai, Dach, Suite und Leuchtturm; wer stehen bleibt, sieht sie ohne einen Tipp, abgesagt ist sie überall', async () => {
  const show = (await import('../../js/park/bild/hafenstadt-show.js')).default, turm = (await import('../../js/park/bild/leuchtturm.js')).default, hafen = (await import('../../js/park/hotels/bild.js')).default.schichten.find(q => q.id === 'hotels-hafen');
  const L = (min, ...ereignisse) => ({ min, tag: 2, ereignisse, wetter: {} }), c = (karte, l, u, x) => ({ L: l, t: 1e6, echt: 1e6, view: { x0: u.x - 6, x1: u.x + 6, y0: u.y - 12, y1: u.y + 12 }, TILE: 32, karte, s: { flags: {}, pakete: {} }, u, v: { st: { units: [] }, zoom: 1.2, loadImg() { }, img: () => ({}) }, hell: {}, kx: () => ({ gerade: () => [{ ids: null, akt: null, blatt: x }], env: {} }) });
  for (const [schicht, karte, u] of [[show, 'park', { x: 170, y: 224 }], [show, 'park-kapitaenskajuete-og1', { x: 6, y: 8 }], [hafen, 'park-hafenhotel-og5', { x: 11, y: 143 }]]) {
    const lauf = (l, n, x, wo = u) => { for (let i = 0; i < n; i++) schicht.takt(c(karte, l, wo, x), 500); return schicht.blick(karte); }, weg = { x: u.x + 1, y: u.y };
    lauf(L(1160), 12, null, weg); assert.equal(lauf(L(1160), 12), null, `${karte}: vorher führt keiner die Kamera`); assert.ok(lauf(L(1176, 'hafenstadt-show'), 12), `${karte}: Stehenbleiben genügt`);
    assert.equal(lauf(L(1176, 'hafenstadt-show'), 12, { art: 'rede' }, weg), null, `${karte}: im Gespräch bleibt das Bild bei der Familie`); lauf(L(1176, 'hafenstadt-show'), 12); assert.equal(lauf(L(1176, 'hafenstadt-show-aus'), 12), null, `${karte}: abgesagt`);
  }
  const malt = l => { const g = fakeG(); let n = 0; const p = new Proxy(g, { get: (o, q) => (q === 'fillRect' ? () => { n++; } : o[q]), set: (o, q, w) => ((o[q] = w), true) }); turm.kronen(p, c('park-leuchtturm-og1', l, { x: 5, y: 4 })); return n; };
  assert.equal(malt(L(780)), 0, 'am Tag ist nichts zu malen'); assert.ok(malt(L(1172, 'hafenstadt-show')) > 0 && malt(L(1300)) > 0);
  setSimulation(null); for (const [jahr, laeuft] of [[null, true], ['fruehling', false]]) { const T = welt({ zeit: '19:03' }); if (jahr) T.S().flags['eigentuemer-jahreszeit'] = jahr; T.vor(3); T.vor(1); T.welt.zu(); assert.equal(an(T, 'hafenstadt-einlass'), laeuft, `${jahr}: Einlass`); T.vor(26); T.vor(1); T.welt.zu(); assert.equal(an(T, 'hafenstadt-show'), laeuft, `${jahr}: Show`); assert.equal(an(T, 'hafenstadt-show-zu'), !laeuft); }
  setSimulation();
});

test('Der Abend: Was für Gäste ist, endet mit dem Schluss und bei Räumung; „Man hört“ nennt nur, was läuft oder kommt', () => {
  const hoert = (T, id) => (REG.pakete.get('jahreszeit').gehoert(T.welt.kontext()) || []).some(g => g.id === `jahreszeit-h-${id}`), tut = (T, id) => steht(T, id)?.tut || '';
  for (const [j, zeit, wer, was, h] of [['sommer', '21:00', 'jahreszeit-zug', 'zieht zum Hafen', 'zug'], ['halloween', '19:00', 'jahreszeit-zusatz-0', 'spukt', 'spuk']]) {
    const T = welt({ zeit }); T.S().flags[FLAGGE] = j; T.vor(1); T.vor(1); T.welt.zu(); const fig = () => { tut(T, wer); for (let i = 0; i < 9; i++) { T.vor(3); T.welt.zu(); tut(T, wer); } return tut(T, wer); };
    assert.equal(fig(), was, j); assert.ok(hoert(T, h)); assert.equal(spukt(T.welt.lage, T.S()), j === 'halloween');
    park(T.welt.kontext()).befehl('leitung', { art: 'oeffnung', von: 600, bis: 1080 }); T.vor(1); T.welt.zu(); assert.notEqual(fig(), was, `${j}: Die Leitung hat früher zugemacht`); assert.ok(!hoert(T, h)); assert.ok(!spukt(T.welt.lage, T.S()));
    park(T.welt.kontext()).befehl('leitung', { art: 'oeffnung', von: 600, bis: 1380 }); T.vor(1); T.welt.zu(); assert.equal(fig(), was); park(T.welt.kontext()).befehl('gaeste', { art: 'raeumung' }); T.vor(1); T.welt.zu(); assert.notEqual(fig(), was, `${j}: Räumung`); assert.ok(!hoert(T, h));
  }
  for (const { id } of JAHR) for (const zeit of ['10:20', '17:00', '20:20', '22:30', '00:40']) {
    const T = welt({ zeit }); if (id !== 'februar') T.S().flags[FLAGGE] = id; T.vor(1); T.vor(1); T.welt.zu(); const k = T.welt.kontext(), l = [...REG.pakete.values()].flatMap(p => (p.gehoert?.(k) || []).filter(g => g.ort));
    for (const g of l) { assert.ok(nameVon(g.ort, T.S()), `${id} ${zeit}: ${g.ort}`); assert.ok(!/undefined|NaN/.test(g.text), g.text); } assert.equal(new Set(l.map(g => g.ort + g.text)).size, l.length, `${id} ${zeit}: nichts zweimal`);
  }
});
