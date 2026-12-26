// Ibiza-Welt, Paket „tunnel“: die Karte. Größe, Räume des Auftrags, jeder Ausgang zu Fuß erreichbar und unter dem Ort, an dem er oben herauskommt, Dunkelheit je Abschnitt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { K, N, los, S, M } from './tunnel-hilfe.mjs';
import { fakeG, datei } from './hilfe.mjs';
import KARTE from '../../js/quest/karten/tunnel.gen.js';
import { AUSGAENGE, naechste, untenId } from '../../js/ibiza/tunnel/ausgaenge.js';
import { ZONEN, ROWS, frei, oben, hell, stellenU } from '../../js/ibiza/tunnel/hilfe.js';
import schicht, { dunkel } from '../../js/ibiza/tunnel/bild.js';
import { SCHICHTEN } from '../../js/ibiza/bild/index.js';

const ORTE = K.ORTE, W = ROWS[0].length, H = ROWS.length;
const [gx, gy] = KARTE.layouts[0].gate, da = new Uint8Array(W * H), q = [[gx, gy]]; da[gy * W + gx] = 1;
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (frei(a, b) && !da[b * W + a]) { da[b * W + a] = 1; q.push([a, b]); } } }
const erreichbar = ([x, y]) => da[y * W + x] === 1;

test('Karte: mindestens 120 × 80 Felder, gebacken, ohne Tür nach draußen, mit eigenem Plan und Sätzen für hin und zurück', () => {
  assert.ok(W >= 120 && H >= 80, `${W} × ${H}`);
  assert.ok(KARTE.bake && datei(`${KARTE.bake.dir}/base-0-0-0.webp`) && Object.keys(KARTE.legend).length === 0);
  assert.ok(KARTE.welt.hin.length > 20 && KARTE.welt.zurueck.length > 20 && KARTE.welt.plan.length >= 30 && Math.abs(KARTE.welt.massstab - 2.5 / 0.7) < 0.01);
  let n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (frei(x, y)) { n++; assert.ok(erreichbar([x, y]), `Feld ${x},${y} hängt nicht am Netz`); }
  assert.ok(n > 2200, `${n} begehbare Felder`);
});
test('Kein Gang wie der andere: jeder Raum des Auftrags ist ein eigener Ort', () => {
  for (const id of ['hauptgang', 'waeschegang', 'waescheschacht', 'getraenkelager', 'bierleitung', 'kuehlraum', 'tiefkuehlraum', 'muellpresse', 'heizraum', 'pumpenraum', 'buehne', 'luftschutz', 'weinkeller', 'flut', 'felsgang', 'grotte', 'werkstatt', 'fundkammer', 'raucherecke', 'kabelgang', 'strandgang', 'schacht-lobby'])
    assert.ok(ORTE[`tunnel.${id}`]?.map === 'tunnel' && ORTE[`tunnel.${id}`].teil === 'tunnel', id);
  assert.ok(ZONEN.length >= 35 && new Set(ZONEN.map(z => z.farbe)).size === 6, 'sechs Abschnitte mit eigener Farbe');
  assert.ok(ROWS.some(r => r.includes('W')), 'am Ende im Fels steht Meerwasser');
  for (const z of ZONEN) assert.ok(KARTE.welt.plan.some(p => p[0] === z.id), `${z.id} steht auf dem Plan`);
});
test('Dreizehn Ausgänge, jeder zu Fuß erreichbar und unter dem Ort, an dem er oben herauskommt', () => {
  assert.ok(AUSGAENGE.length >= 12);
  const DRUEBER = { personal: 'haus-personal', kueche: 'haus-personal', waescherei: 'haus-personal', lobby: 'haus-personal', buehne: 'the-stage', poolbar: 'bossa', spa: 'haus-spa', kongress: 'haus-kongress', fluegel: 'haus-wing-3000', parkplatz: 'parkplatz-nord', strandbar: 'haus-beachouse', tennis: 'tennis-sand', grotte: 'strand-ost' };
  for (const E of AUSGAENGE) {
    assert.ok(erreichbar(E.unten.at), `${E.id}: unten erreichbar`);
    const [ox, oy] = oben(E.unten.at), [a, b, c, d] = ORTE[DRUEBER[E.id]].rect, r = 5;
    assert.ok(ox >= a - r && ox <= c + r && oy >= b - r && oy <= d + r, `${E.id}: liegt unter ${DRUEBER[E.id]} (oben wäre das Feld ${ox.toFixed(0)},${oy.toFixed(0)}, der Ort ist ${[a, b, c, d]})`);
    const o = typeof E.oben === 'function' ? null : E.oben;
    if (o) assert.ok(!K.ZUSATZKARTEN[o.karte], `${E.id}: die Stelle oben liegt im Resort`);
    assert.ok(E.hilft.length > 20 && E.wege && typeof E.zu === 'function', `${E.id}: Hindernis und was hilft`);
    assert.ok(K.REG.punkte.get(untenId(E.id)).jagd, `${E.id}: auf der Flucht antippbar`);
  }
  assert.equal(new Set(AUSGAENGE.map(E => E.unten.at.join())).size, AUSGAENGE.length);
  assert.deepEqual(naechste('strandbar').slice(0, 2), ['strandbar', 'tennis']);
});
test('Alle Punkte unten liegen auf erreichbaren Feldern; Schalter und Schilder gibt es in jedem beleuchteten Abschnitt', () => {
  for (const p of K.REG.punkte.values()) if (p.paket === 'tunnel' && p.karte === 'tunnel') assert.ok(erreichbar(p.at), `${p.id} bei ${p.at}`);
  const farben = new Set(stellenU('schalter').map(s => ZONEN.find(z => z.id === s.zone).farbe));
  assert.deepEqual([...farben].sort(), ['blau', 'gelb', 'gruen', 'orange', 'rot']);
  assert.ok(stellenU('schild').length >= 8 && stellenU('versteck').length >= 8);
});
test('Dunkelheit: Der Hauptgang ist tagsüber hell, nachts nicht; ein Schalter macht einen Abschnitt für 40 Minuten hell; der alte Teil bleibt finster; bei Stromausfall alles', () => {
  const T = los({ zeit: '12:00' }), L = () => T.welt.lage, s = S(T);
  assert.ok(hell(s, L(), 'rot') && !hell(s, L(), 'gelb') && !hell(s, L(), 'alt'));
  M(T).licht.gelb = L().tag * 2000 + L().min + 40; assert.ok(hell(s, L(), 'gelb'));
  T.vor(41); assert.ok(!hell(s, L(), 'gelb'), 'die Zeituhr läuft ab');
  T.welt.stelle({ zeit: '23:00' }); assert.ok(!hell(s, L(), 'rot'), 'nachts ist auch der Hauptgang aus');
  M(T).licht.rot = L().tag * 2000 + L().min + 40; assert.ok(hell(s, L(), 'rot'));
  if (K.REG.ereignisse.has('weltlauf-stromausfall')) { T.welt.tun({ wirkung: { loese: { 'weltlauf-stromausfall': 20 } } }); T.e.t += 16; T.welt.takt(16); assert.ok(!hell(s, T.welt.lage, 'rot'), 'ohne Strom brennt nichts'); }
  // die Schicht: im hellen Abschnitt 0, im dunklen 1, um die Gruppe heller; mit Lampe weiter
  const idx = f => { const l = ['', ...new Set(ZONEN.map(z => z.farbe))]; return l.map(x => x === f); };
  assert.ok(dunkel(30.5, 27.5, idx('rot'), []) < 0.1, 'Hauptgang hell');
  assert.equal(dunkel(80.5, 67.5, idx('rot'), []), 1, 'alter Gang finster');
  assert.ok(dunkel(80.5, 67.5, idx('rot'), [[80.5, 67.5, 5.6]]) === 0 && dunkel(84, 67.5, idx('rot'), [[80.5, 67.5, 5.6]]) < 1 && dunkel(88, 67.5, idx('rot'), [[80.5, 67.5, 5.6]]) === 1, 'Lampe: Lichtkreis');
  assert.ok(SCHICHTEN.includes(schicht) && schicht.karten.join() === 'tunnel');
  const c = { L: L(), t: 1000, echt: 1000, view: { x0: 20, y0: 70, x1: 40, y1: 90 }, TILE: 32, US: 1, karte: 'tunnel', s };
  schicht.boden(fakeG(), c); schicht.kronen(fakeG(), c); schicht.kronen(fakeG(), { ...c, s: null }); assert.equal(K.ORTE.tunnel.tags.includes('verboten'), false, 'das Merkmal verboten gehört den Ecken des Pakets entdecken');
  let n = 0; schicht.kronen(new Proxy({}, { get: (t, k) => (k === 'fillRect' ? () => { n++; } : undefined), set: () => true }), c); assert.ok(n > 10 && n < 4000, `${n} Rechtecke im Ausschnitt`);
});
