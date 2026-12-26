// Ibiza-Welt, Paket „dach“: die Karte und alles, was hinauf, hinunter, hinüber und hinein führt
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { ORTE } from '../../js/ibiza/orte.gen.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { FLUEGEL } from '../../js/ibiza/fahrt/klettern.js';
import { PLAN } from '../../js/ibiza/dach/plan.gen.js';
import { chance } from '../../js/ibiza/dach/hilfe.js';
import { testWelt, ohneZufall, KARTEN } from './hilfe.mjs';
ohneZufall();
const S = T => T.welt.stand, M = T => S(T).pakete.dach, W = (T, id) => K.leibVon(S(T), id).werte, ICH = 'christian';
const nimm = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)) ?? -1; assert.ok(i >= 0, `Option ${re} fehlt: ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt: ${T.welt.blatt.wahl[i].grund}`); T.welt.waehle(i); };
function los({ team = [ICH, 'hildegard'], zeit = '12:00', karte = 'dach', at = PLAN.start, rng = () => 0.1, tag = 'di' } = {}) { stelle({ versatz: 0 }); const T = testWelt({ team, rng }); T.v = T.view(karte, at[0] + 0.5, at[1] + 0.5, team.length); T.welt.stelle({ zeit, tag, neu: true }); T.welt.takt(16); T.welt.zu(); return T; }
const an = T => { const o = T.e.versetzt.at(-1); T.v = T.view(o.karte, o.x + 0.5, o.y + 0.5, 2); T.e.t += 16; T.welt.takt(16); return o; };
const jagd = T => { T.welt.tun({ wirkung: { jagd: { grund: 'Test' } } }); assert.ok(T.welt.jagd); };
const G = F.gitter(KARTEN.dach), OUT = F.gitter(KARTEN.out), P = id => K.REG.punkte.get(id), gesammelt = (T, e) => S(T).alben['dach-ueber']?.[`dach-u-${e}`] != null;

test('Karte: 224 × 224 Felder unter freiem Himmel, jedes Dach begehbar, jede Stelle des Plans liegt auf einem begehbaren Feld', () => {
  const m = KARTEN.dach; assert.equal(G.w, 224); assert.equal(G.h, 224); assert.ok(m.welt.frei && m.welt.hin && m.welt.zurueck && m.bake.levels >= 3); assert.ok(K.aussen('dach'));
  assert.ok(Object.keys(PLAN.daecher).length >= 16, 'mindestens 16 Dächer');
  for (const [k, d] of Object.entries(PLAN.daecher)) { assert.ok(ORTE[`dach.${k}`], `Ort dach.${k}`); assert.ok(d.felder >= 5 && G.frei(...d.mitte), `${k}: Mitte begehbar`); }
  for (const [id, a] of Object.entries(PLAN.auf)) { assert.ok(G.frei(...a.dach), `${id}: oben`); assert.ok(OUT.frei(...a.boden), `${id}: unten`); assert.ok(Math.hypot(a.dach[0] - a.boden[0], a.dach[1] - a.boden[1]) < 9, `${id}: Leiter steht am Haus`); }
  for (const [id, p] of Object.entries(PLAN.stellen)) assert.ok(G.frei(...p), `Stelle ${id}`);
  for (const [id, f] of Object.entries(PLAN.fest)) assert.ok(G.frei(...f.at), `fest ${id}`);
  for (const [id, s] of Object.entries(PLAN.stege)) for (const z of [s.von, s.nach, ...s.felder]) assert.ok(G.frei(...z), `Steg ${id} ${z}`);
  for (const p of [...K.REG.punkte.values()].filter(x => x.paket === 'dach')) for (const a of Array.isArray(p.at[0]) ? p.at : [p.at]) assert.ok(F.gitter(KARTEN[p.karte]).frei(...a), `Punkt ${p.id} bei ${a} (${p.karte})`);
  assert.ok(Object.keys(PLAN.stege).length >= 6 && Object.keys(PLAN.auf).length >= 16);
});
test('Leitern und Feuertreppen stehen nicht an Türen: Ein Tipp auf die Fassade neben einer Tür der Hotelkarte trifft keinen der 22 Fußpunkte, keiner steht am Wasser', () => {
  const M = KARTEN.out, rows = M.layouts[0].map, tueren = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (M.legend[c]) tueren.push([x, y, M.legend[c].name]); }));
  assert.ok(tueren.length >= 25, `${tueren.length} Türen auf der Karte out`); assert.equal(Object.keys(PLAN.auf).length, 22);
  for (const [id, a] of Object.entries(PLAN.auf)) { const [x, y] = a.boden, p = P(`dach-hoch-${id}`); assert.deepEqual(p.at, a.boden); assert.ok(!p.klein, 'die Stelle fängt Tipps auf Wände im Umkreis von 2,4 Feldern (welt.js tipp)');
    for (const [tx, ty, name] of tueren) { assert.ok(Math.max(Math.abs(tx - x), Math.abs(ty - y)) >= 4, `${id} bei ${a.boden}: zu nah an „${name}“ (${tx},${ty})`);
      for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) assert.ok(Math.hypot(tx + c - x, ty + b - y) > 2.4, `${id}: Tipp auf ${tx + c},${ty + b} neben „${name}“ träfe die Leiter`); }
    for (const [c, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) assert.notEqual(rows[y + b][x + c], 'W', `${id} bei ${a.boden}: am Wasser`); }
});
test('Von jedem Dach kommt man wieder herunter: Jede Insel aus Dächern und Stegen hat eine Leiter oder Feuertreppe ohne Schloss', () => {
  const insel = new Int32Array(G.w * G.h); let n = 0;
  for (let i = 0; i < insel.length; i++) if (!insel[i] && G.frei(i % G.w, (i / G.w) | 0)) { n++; const q = [i]; insel[i] = n; while (q.length) { const j = q.pop(), x = j % G.w, y = (j / G.w) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = (y + b) * G.w + x + a; if (G.frei(x + a, y + b) && !insel[m]) { insel[m] = n; q.push(m); } } } }
  const frei = new Set(Object.entries(PLAN.auf).filter(([id]) => id !== 'leiter-haupthaus').map(([, a]) => insel[a.dach[1] * G.w + a.dach[0]]));
  for (let i = 1; i <= n; i++) assert.ok(frei.has(i), `Insel ${i} (bei ${[...insel].indexOf(i) % G.w},${Math.floor([...insel].indexOf(i) / G.w)}) hat keinen Abgang`);
  assert.ok(n >= 8, 'mehrere getrennte Dachinseln');
  const I = b => insel[PLAN.daecher[b].mitte[1] * G.w + PLAN.daecher[b].mitte[0]];
  assert.equal(I('haupthaus'), I('fluegel-2000'), 'Rohrbrücke'); assert.equal(I('kongress'), I('fluegel-4000'), 'Kabelsteg'); assert.equal(I('kongress'), I('lager'), 'Planke'); assert.equal(I('white-island'), I('fluegel-6000')); assert.equal(I('white-island'), I('fluegel-9000'));
  assert.notEqual(I('haupthaus'), I('kongress')); assert.notEqual(I('fluegel-3000'), I('haupthaus'));
});
test('Feuertreppe: hinauf ist eine Tat (Betreten verboten), oben steht man auf dem Dach, hinunter kommt man an derselben Stelle an', () => {
  const A = PLAN.auf['treppe-2000'], T = los({ karte: 'out', at: A.boden }); T.welt.punkt('dach-hoch-treppe-2000'); assert.match(T.welt.blatt.text, /Feuertreppe.*Flügel 2000.*verboten/s); nimm(T, /^Hinauf/);
  const o = an(T); assert.equal(o.karte, 'dach'); assert.deepEqual([o.x, o.y], A.dach); assert.equal(S(T).akte.at(-1).was, 'Aufs Dach gestiegen'); assert.equal(T.welt.hud().ort, 'Dach · Flügel 2000');
  T.vor(1); assert.ok(gesammelt(T, 'fluegel-2000'), 'Betreten trägt das Dach in die Sammlung ein');
  T.welt.zu(); T.welt.punkt('dach-runter-treppe-2000'); nimm(T, /^Hinunter/); const u = an(T); assert.equal(u.karte, 'out'); assert.deepEqual([u.x, u.y], A.boden);
});
test('Steigleiter am Haupthaus: abgeschlossen, das Blatt sagt, was hilft; mit Manolos Schlüssel geht sie auf', () => {
  const A = PLAN.auf['leiter-haupthaus'], T = los({ karte: 'out', at: A.boden }); T.welt.punkt('dach-hoch-leiter-haupthaus'); const o = T.welt.blatt.wahl.find(x => /Hinauf/.test(x.text)); assert.ok(o.aus); assert.match(o.grund, /Manolo.*Feuertreppe am Flügel 2000/);
  T.welt.zu(); T.welt.stelle({ gib: { 'dach-schluessel': 1 } }); T.welt.punkt('dach-hoch-leiter-haupthaus'); nimm(T, /Hinauf/); assert.equal(an(T).karte, 'dach');
});
test('Flucht: Auf der Jagd ist der Aufgang antippbar, oben ist man sie los, aber unten wartet einer: derselbe Abgang startet die Jagd neu, ein anderer nicht', () => {
  const A = PLAN.auf['treppe-2000'], T = los({ karte: 'out', at: A.boden }); jagd(T); assert.ok(P('dach-hoch-treppe-2000').jagd); T.welt.punkt('dach-hoch-treppe-2000'); nimm(T, /Hinauf/); an(T);
  assert.ok(!T.welt.jagd, 'abgehängt'); assert.equal(M(T).sucht.id, 'treppe-2000'); assert.equal(S(T).akte.length, 0, 'auf der Flucht zählt das Hinaufsteigen nicht extra');
  assert.ok(K.REG.sammlungen.get('dach-ueber').eintraege.some(e => e.id === 'dach-u-flucht'), 'die Sammlung hat den Eintrag, den die Flucht vergibt'); assert.ok(gesammelt(T, 'flucht'), 'die Flucht übers Dach steht in der Sammlung');
  T.welt.zu(); T.welt.punkt('dach-runter-treppe-2000'); assert.match(T.welt.blatt.text, /Security.*Stuhl/s); nimm(T, /anderen Abgang/); T.welt.zu();
  // über die Rohrbrücke zum Haupthaus ist ein anderer Weg: die Seilrutsche
  T.welt.punkt('dach-seilrutsche'); nimm(T, /Einhängen/); const o = an(T); assert.equal(o.karte, 'out'); assert.deepEqual([o.x, o.y], PLAN.seil); assert.ok(!T.welt.jagd);
  // wer doch dort hinuntersteigt, wo sie warten
  const T2 = los({ karte: 'out', at: A.boden }); jagd(T2); T2.welt.punkt('dach-hoch-treppe-2000'); nimm(T2, /Hinauf/); an(T2); T2.welt.zu(); T2.welt.punkt('dach-runter-treppe-2000'); nimm(T2, /Trotzdem/); an(T2); assert.ok(T2.welt.jagd, 'die Jagd geht unten weiter'); assert.equal(M(T2).sucht, null);
  // 25 Minuten später ist der Posten abgezogen
  const T3 = los({ karte: 'out', at: A.boden }); jagd(T3); T3.welt.punkt('dach-hoch-treppe-2000'); nimm(T3, /Hinauf/); an(T3); T3.welt.zu(); T3.welt.stelle({ zeit: '12:40' }); T3.welt.takt(16); T3.welt.punkt('dach-runter-treppe-2000'); assert.match(T3.welt.blatt.text, /niemand, der wartet/);
});
test('Sprung über die Gasse: gelingt oder endet im Busch; Viktor springt nicht, und das Blatt sagt es', () => {
  const a = PLAN.stellen['sprung-dona'], b = PLAN.stellen['sprung-schuppen'];
  const T = los({ at: a }); T.welt.punkt('dach-ueber-sprung-dona'); assert.match(T.welt.blatt.text, /Gasse/); nimm(T, /Springen: /); T.vor(0.1); assert.deepEqual([Math.floor(T.v.u.x), Math.floor(T.v.u.y)], b, 'steht drüben'); assert.equal(T.welt.karte, 'dach'); assert.ok(gesammelt(T, 'sprung'));
  const T2 = los({ at: a, rng: () => 0.99 }); T2.welt.punkt('dach-ueber-sprung-dona'); nimm(T2, /Springen/); assert.equal(T2.e.versetzt.at(-1).karte, 'out'); assert.ok(S(T2).zust['fahrt-blaetter']); assert.equal(S(T2).zaehler['dach-gefallen'], 1); assert.match(T2.e.gesagt.join(' '), /Christian landet auf den Füßen/);
  const T3 = los({ at: a, team: ['viktor', ICH] }); T3.welt.punkt('dach-ueber-sprung-dona'); nimm(T3, /geht gerade nicht/); T3.vor(0.1); assert.deepEqual([Math.floor(T3.v.u.x), Math.floor(T3.v.u.y)], a, 'bleibt stehen'); assert.match(T3.e.gesagt.join(' ') + (T3.welt.blatt?.text || ''), /Viktor springt nicht/); assert.ok(!gesammelt(T3, 'sprung'));
  // jeder springt anders: Micha traut sich mehr zu als Hildegard
  const p = team => chance(los({ at: a, team }).welt.kontext(), 0); assert.ok(p(['micha']) > p([ICH]) && p([ICH]) > p(['hildegard']));
});
test('Wer fällt, landet unten in der Nähe: vom Stahlseil am Südende des Haupthauses nicht 110 Meter weiter im Lieferhof', () => {
  const a = PLAN.stellen['seil-lobby'], T = los({ at: a, rng: () => 0.99 }); T.welt.punkt('dach-ueber-seil-lobby'); nimm(T, /Hinüberhangeln/); const o = T.e.versetzt.at(-1);
  assert.equal(o.karte, 'out'); assert.equal(S(T).zaehler['dach-gefallen'], 1); assert.ok(Math.hypot(o.x - a[0], o.y - a[1]) < 12, `gelandet bei ${o.x},${o.y}, gefallen bei ${a}`); assert.ok(OUT.frei(o.x, o.y));
});
test('Sprung in den Pool: nass, Wertung vom Beckenrand, Akte, Ruf bei den Engländern, ein Schild am nächsten Besuch; auf der Flucht ist es ein Ausweg', () => {
  const T = los({ at: PLAN.stellen.poolsprung }); T.welt.punkt('dach-poolsprung'); nimm(T, /Springen/); const o = an(T); assert.deepEqual([o.karte, o.x, o.y], ['out', ...PLAN.pool]);
  assert.equal(W(T, ICH).nass, 100); assert.equal(S(T).akte.at(-1).was, 'Vom Dach in den Pool gesprungen'); assert.ok(S(T).akte.at(-1).zeuge); assert.ok(S(T).ruf.englaender > 0); assert.ok(gesammelt(T, 'poolsprung')); assert.match(T.e.gesagt.join(' '), /sieben Komma fünf/);
  T.welt.zu(); T.welt.punkt('dach-schild'); assert.match(T.welt.blatt.text, /Springen vom Dach verboten/);
  const T2 = los({ at: PLAN.stellen.poolsprung, rng: () => 0.5 }); jagd(T2); T2.welt.punkt('dach-poolsprung'); nimm(T2, /Springen/); assert.ok(!T2.welt.jagd); assert.equal(S(T2).akte.length, 0);
  const T3 = los({ at: PLAN.stellen.poolsprung, team: ['viktor'] }); T3.welt.punkt('dach-poolsprung'); nimm(T3, /geht gerade nicht/); assert.ok(!gesammelt(T3, 'poolsprung')); assert.equal(W(T3, 'viktor').nass | 0, 0);
});
test('Schacht am Haupthaus: hinunter in den Tunnel, solange es den nicht gibt in den Personalgang', () => {
  const T = los({ at: PLAN.fest.schacht.at }); assert.ok(P('dach-schacht').jagd); T.welt.punkt('dach-schacht'); nimm(T, /Hinuntersteigen/); const o = T.e.versetzt.at(-1);
  assert.equal(o.karte, ORTE['tunnel.schacht-lobby'] ? ORTE['tunnel.schacht-lobby'].map : 'personal'); assert.ok(gesammelt(T, 'schacht')); assert.ok(ORTE['dach.schacht'], 'Ort für den Rückweg aus dem Tunnel');
});
test('Schacht und Tunnel: Wer vom Dach hinuntergestiegen ist, hat den Gitterdeckel offen gelassen und kommt an derselben Leiter ohne Hindernis wieder hinauf', () => {
  if (!ORTE['tunnel.schacht-lobby']) return;
  const T = los({ at: PLAN.fest.schacht.at }); T.welt.punkt('dach-schacht'); nimm(T, /Hinuntersteigen/); const u = an(T), L = P('tunnel-aus-lobby');
  assert.equal(u.karte, 'tunnel'); assert.ok(Math.hypot(u.x - L.at[0], u.y - L.at[1]) < 3, 'kommt an der Leiter im Schacht an');
  T.welt.zu(); T.welt.punkt('tunnel-aus-lobby'); assert.doesNotMatch(T.welt.blatt.text, /klemmt|steht nicht da/, 'unten klemmt kein Gitter, durch das man gerade gestiegen ist'); assert.match(T.welt.blatt.text, /Dach/);
  nimm(T, /^Hinauf$/); const o = an(T); assert.equal(o.karte, 'dach'); assert.deepEqual([o.x, o.y], PLAN.fest.schacht.at);
});
test('In Räume einsteigen: durch die Lüftungshaube (staubig, Viktor passt nicht) und durchs Oberlicht (nachts ist das Einbruch)', () => {
  const T = los({ at: PLAN.fest['haube-kongress'].at, zeit: '11:00' }); T.welt.punkt('dach-haube-kongress'); assert.match(T.welt.blatt.text, /Kaffee und Teppich/); nimm(T, /Hineinsteigen/); assert.equal(T.e.versetzt.at(-1).karte, 'kongress'); assert.ok(S(T).zust['fahrt-staubig']);
  const V = los({ at: PLAN.fest['haube-kongress'].at, team: ['viktor'] }); V.welt.punkt('dach-haube-kongress'); nimm(V, /geht gerade nicht/); assert.match(V.e.gesagt.join(' ') + (V.welt.blatt?.text || ''), /Haube ist erleichtert/);
  const N = los({ at: PLAN.fest['oberlicht-palazzo'].at, zeit: '03:00' }); N.welt.punkt('dach-oberlicht-palazzo'); assert.match(N.welt.blatt.text, /Il Palazzo/); assert.ok(S(N).zust['dach-ueberblick'], 'hineinschauen gibt Überblick'); nimm(N, /aufstemmen/);
  assert.equal(N.e.versetzt.at(-1).karte, 'dona-palazzo'); const a = S(N).akte.at(-1); assert.equal(a?.was, 'Durchs Oberlicht eingestiegen'); assert.equal(a.schwere, 20);
});
test('Lüftungshauben und Oberlichter nennen den Raum mit seinem Haus: „Fitnessraum · Kraft“, nicht nur „Kraft“', () => {
  const T = los({ at: PLAN.fest['haube-gym'].at }); T.welt.punkt('dach-haube-gym'); assert.match(T.welt.blatt.text, /Darunter liegt: Fitnessraum · Kraft\./);
  nimm(T, /Hineinsteigen/); assert.match(T.e.gesagt.join(' '), /Plumps: Fitnessraum · Kraft\./); assert.match(S(T).buch.at(-1).text, /in Fitnessraum · Kraft/);
  const L = los({ at: PLAN.fest['oberlicht-xtra'].at, rng: () => 0.01 }); L.welt.punkt('dach-oberlicht-xtra'); nimm(L, /aufstemmen/); assert.match(L.e.gesagt.join(' '), /auf den Boden: Xtra Time · Tische\./);
});
test('Einstieg in ein geschlossenes Haus: Man steht danach drin; die Kletterzeit verbraucht nicht die Frist, nach der der Ladenschluss (Paket weltlauf) vor die Tür setzt', () => {
  for (const [id, re, f] of [['dach-oberlicht-lasal', /aufstemmen/, 'oberlicht-lasal'], ['dach-haube-wi', /Hineinsteigen/, 'haube-wi']]) {
    const T = los({ at: PLAN.fest[f].at, zeit: '11:00', rng: () => 0.01 }); T.welt.punkt(id); const zu = /abgeschlossen/.test(T.welt.blatt.text) || id === 'dach-haube-wi'; nimm(T, re); const o = an(T);
    assert.notEqual(o.karte, 'out'); for (let i = 0; i < 4; i++) { T.e.t += 2500; T.welt.takt(2500); }
    if (zu) assert.equal(T.e.versetzt.at(-1).karte, o.karte, `${id}: zwei Minuten nach dem Einstieg noch im Haus`);
  }
});
test('Balkone (Paket fahrt): vom letzten Balkon jedes Flügels aufs Dach und vom Dach wieder auf den Balkon', () => {
  for (const f of FLUEGEL) { const z = f.zimmer.at(-1), b = K.REG.punkte.get(`fahrt-balkon-${z}`), T = los({ karte: b.karte, at: b.at }); T.welt.punkt(`fahrt-balkon-${z}`); nimm(T, /Hinauf aufs Dach/); const o = an(T); assert.deepEqual([o.karte, o.x, o.y], ['dach', ...PLAN.balkon[f.nr]], `Flügel ${f.nr}`);
    T.welt.zu(); T.welt.punkt(`dach-balkon-${f.nr}`); nimm(T, /Hinunter auf den Balkon/); assert.equal(an(T).karte, `wing-${f.nr}`); }
});
test('Dachhäuser: Lobby-Dach und große Dachlandschaft hängen zusammen; die Treppenhaustür geht von innen, wenn Manolo lüftet, und von außen nur mit Keil oder Schlüssel', () => {
  const b = P('dach-bruestung'), T = los({ karte: b.karte, at: b.at }); assert.equal(b.karte, 'dach-lobby'); T.welt.punkt('dach-bruestung'); nimm(T, /Hinüber/); assert.deepEqual(an(T).karte, 'dach'); T.welt.zu(); T.welt.punkt('dach-haus-lobby'); nimm(T, /Hinein/); assert.equal(an(T).karte, 'dach-lobby');
  const t = P('dach-treppe-3000'), A = los({ karte: t.karte, at: t.at, zeit: '13:00' }); A.welt.punkt('dach-treppe-3000'); assert.ok(A.welt.blatt.wahl[0].aus); assert.match(A.welt.blatt.wahl[0].grund, /zehn und halb zwölf/);
  const B = los({ at: PLAN.fest['dachhaus-3000'].at }); B.welt.punkt('dach-haus-3000'); assert.ok(B.welt.blatt.wahl[0].aus, 'von außen zu');
  const C = los({ karte: t.karte, at: t.at, zeit: '10:30' }); C.welt.punkt('dach-treppe-3000'); nimm(C, /Hinauf/); assert.equal(an(C).karte, 'dach'); assert.equal(M(C).keil['3000'], S(C).tag ?? C.welt.lage.tag); C.welt.zu(); C.welt.punkt('dach-haus-3000'); assert.match(C.welt.blatt.text, /Kronkorken/); nimm(C, /Hinein/); assert.equal(an(C).karte, 'wing-3000');
});
