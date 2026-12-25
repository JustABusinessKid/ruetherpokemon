// Ibiza-Welt: Verkehr (bild/strasse.js, weltlauf/strasse.js) und Sprinkler (bild/garten.js, entdecken/sprinkler.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { gitter, inReihe } from '../../js/ibiza/figuren.js';
import strasse, { fahrplan, wo, unterwegs, parkend, naht, haelt, naechste, morgens, BUCHTEN } from '../../js/ibiza/bild/strasse.js';
import garten, { KOEPFE, AUS, LIEGEN, laeuft, stellung, gelb, liegenVor, strahl, imStrahl } from '../../js/ibiza/bild/garten.js';
import { fakeG, KARTEN } from './hilfe.mjs';
import { welt } from './weltlauf-hilfe.mjs';

const MAP = KARTEN.out.layouts[0].map, feld = (x, y) => MAP[Math.floor(y)]?.[Math.floor(x)] ?? '#', TAG = 20003, WTAG = t => K.WT[t % 7];
const L = (min, mehr = {}, tag = TAG) => ({ tag, min, ms: min * 5000, wetter: { klar: true, schoen: true, ...mehr } });
// Bildkontext einer Schicht mit der Reisegruppe an den Stellen p
const bild = (l, p = [], s = { flags: {}, einmal: {} }) => { const st = { units: p.map(([id, x, y], i) => ({ i, id, x, y, path: [] })), w: MAP[0].length, tiles: [...MAP.join('')] }, sagt = []; return { L: l, s, t: 0, echt: 0, view: { x0: 0, y0: 0, x1: MAP[0].length, y1: MAP.length }, TILE: 32, hell: { dunkel: 0.6 }, ORTE: K.ORTE, v: { st, upos: q => q, geh() {} }, blase: (q, x) => sagt.push(x), kx: () => ({ s: K.cleanStand({}), l: l, env: {}, meld: [] }), sagt }; };

test('Sprinkler stehen auf Rasen; bei klarem Himmel laufen sie von halb sechs bis sieben, bei Regen nie', () => {
  for (const [x, y] of KOEPFE) assert.equal(feld(x, y), ',', `${x},${y}`);
  assert.deepEqual([329, 330, 419, 420].map(m => laeuft(L(m))), [false, true, true, false]);
  assert.ok(!laeuft(L(360, { klar: false })));
});
test('Der Strahl macht nass, wer den Takt abpasst, bleibt trocken; Viktor weicht aus', () => {
  const [x, y] = KOEPFE[4], c = bild(L(360)), S = strahl(c, 4, 0), p = { x: x + 0.5 + Math.cos(S.w) * 1.8, y: y + 0.5 + Math.sin(S.w) * 1.8 };
  assert.ok(imStrahl(S, 4, p));
  const trocken = Array.from({ length: 90 }, (_, i) => imStrahl(strahl({ ...c, L: { ...c.L, ms: c.L.ms + i * 100 } }, 4, 0), 4, p)).filter(q => !q).length;
  assert.ok(trocken > 70, `${trocken} von 90 Zehntelsekunden trocken`);
  const nass = bild(L(360), [['christian', p.x, p.y]]); garten.takt(nass, 16); assert.ok(/KALT/.test(nass.sagt[0]));
  const viktor = bild(L(360), [['viktor', p.x, p.y]]); let ging = 0; viktor.v.geh = () => ging++; viktor.echt = 1e5; garten.takt(viktor, 16); assert.equal(ging, 1);
});
test('Vom Zimmer zum Frühstück kommt man trocken, ohne eine Pause abzuwarten', () => {
  const G = gitter(KARTEN.out), nass = (x, y) => KOEPFE.some(([a, b, r]) => Math.hypot(x - a, y - b) < r + 0.6), da = new Set(), q = [[72, 118], [60, 72]].map(([x, y]) => { for (let r = 0; r < 4; r++) for (let b = y - r; b <= y + r; b++) for (let a = x - r; a <= x + r; a++) if (G.frei(a, b) && !nass(a, b)) return [a, b]; return null; });
  assert.ok(q.every(Boolean));
  for (const start of q) {
    da.clear(); da.add(start.join()); const l = [start]; let an = false;
    while (l.length && !an) { const [x, y] = l.pop(); if (Math.abs(x - 55) < 2 && Math.abs(y - 47) < 2) an = true; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + i},${y + j}`; if (!da.has(k) && G.frei(x + i, y + j) && !nass(x + i, y + j)) { da.add(k); l.push([x + i, y + j]); } } }
    assert.ok(an, `von ${start}`);
  }
});
test('Köpfe drehen: Handtücher weg, abgedreht gibt es einen gelben Fleck, der Gärtner führt Buch und hängt Schlösser hin', () => {
  const T = welt(), i = KOEPFE.findIndex((q, n) => q[3] === 'liegen' && liegenVor(K.ORTE, n).length), id = `entdecken-spr-${i}`, F = () => T.s().flags;
  T.geh('out', KOEPFE[i][0] + 0.5, KOEPFE[i][1] + 1.5); T.welt.stelle({ zeit: '06:40', tag: 'mi' }); T.vor(1); const tag = T.welt.lage.tag;
  T.punkt(id); T.waehle(/Liegen/); assert.equal(stellung(T.s(), tag, i), LIEGEN); T.vor(1);
  assert.ok(Object.keys(T.s().einmal).some(x => x.startsWith('ab:')) && T.buch(/Der Sprinkler hat/), 'reservierte Liege wird frei');
  T.punkt(id); T.waehle(/Abdrehen/); assert.equal(stellung(T.s(), tag, i), AUS);
  assert.deepEqual([0, 1, 3, 4].map(n => gelb(T.s(), tag + n, i)), [0, 1, 3, 0]); assert.equal(stellung(T.s(), tag + 1, i), 0);
  F()['entdecken-spr-heft'] = 2; T.welt.stelle({ zeit: '05:40', tag: 'do' }); T.vor(1);
  assert.ok(F()['entdecken-spr-schloss'] === T.welt.lage.tag + 1 && F()['entdecken-spr-heft'] === 0, JSON.stringify(F()));
  assert.ok(/Vorhängeschloss/.test(T.punkt(id).text)); T.welt.stelle({ zeit: '09:00', tag: 'do' }); T.vor(1);
  T.punkt(`entdecken-gelb-${i}`); T.waehle(/Gießen/); assert.equal(gelb(T.s(), T.welt.lage.tag, i), 0);
});
test('Fahrplan: für alle derselbe, keine zwei Fahrzeuge ineinander, Beginn und Ende am Kartenrand oder in einer Bucht', () => {
  for (let tag = TAG; tag < TAG + 7; tag++) {
    const P = fahrplan(tag); assert.ok(P.fahrten.length > 90, `${WTAG(tag)}: ${P.fahrten.length}`);
    for (const f of P.fahrten) { if (!f.ab) assert.ok(wo(f, 0).x > 220, f.art); if (!f.an) assert.ok(wo(f, f.dauer).x > 220, f.art); }
    for (let m = 335; m < 1470; m += 0.7) { const l = unterwegs(L(m, {}, tag)); for (const [i, a] of l.entries()) for (const b of l.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 0.85, `${WTAG(tag)} ${K.hhmm(m)}: ${a.f.art} in ${b.f.art} bei ${a.x.toFixed(1)},${a.y.toFixed(1)}`); }
  }
});
test('Tagesgang: morgens Lieferwagen in den Hof, abends mehr Taxis als morgens, an Bustagen füllt sich der Parkplatz, Abend passt zum nächsten Morgen', () => {
  for (let tag = TAG; tag < TAG + 7; tag++) {
    const P = fahrplan(tag), an = f => f.t0 + f.teile[0].zeit, lief = P.fahrten.filter(f => f.art === 'liefer'), nord = m => parkend(L(m, {}, tag)).filter(q => q.ort === 'nord').length, strand = m => parkend(L(m, {}, tag)).filter(q => q.ort === 'strand').length;
    assert.ok(lief[0].was === 'brot' && an(lief[0]) < 370 && lief.filter(f => an(f) < 540).length === 3 && lief[3].was === 'getraenke' && an(lief[3]) > 880, lief.map(f => `${f.was} ${K.hhmm(an(f))}`).join());
    const taxis = (a, b) => P.fahrten.filter(f => f.art === 'taxi' && an(f) >= a && an(f) < b).length; assert.ok(taxis(1080, 1320) > taxis(480, 720));
    assert.equal(nord(331), morgens(tag)); assert.equal(nord(1469), morgens(tag + 1), WTAG(tag)); if (['do', 'so'].includes(WTAG(tag))) assert.ok(nord(1080) > nord(600) + 6);
    assert.ok(strand(800) >= 7 && strand(800) <= BUCHTEN.strand.length && strand(335) === 0 && strand(1300) <= 1, `${WTAG(tag)}: ${strand(800)} ${strand(1300)}`);
  }
});
test('Wer im Weg steht, wird nicht überfahren; bei Hochwasser steht alles', () => {
  const f = fahrplan(TAG).fahrten.find(q => q.art === 'taxi' && q.t0 > 600), start = f.t0 + 5, voraus = wo(f, 6), c = bild(L(start), [['christian', voraus.x, voraus.y]]), hier = () => unterwegs(c.L).find(q => q.f === f);
  unterwegs(L(100)); let getan = 0; c.fertig = () => getan++;
  strasse.takt(c, 16); for (let i = 0; i < 300; i++) { c.L = L(c.L.min + 0.02); unterwegs(L(c.L.min - 0.03)); /* Punkte fragen mit der Lage von eben */ strasse.takt(c, 50); /* gekappt: wenige Bilder je Sekunde */ const q = hier(); assert.ok(Math.hypot(q.x - voraus.x, q.y - voraus.y) > 0.9, `Schritt ${i}`); }
  assert.ok(c.sagt.length >= 1 && getan >= 1, 'er hupt, und man hört es'); c.v.st.units = []; const vor = hier(); for (let i = 0; i < 100; i++) { c.L = L(c.L.min + 0.02); strasse.takt(c, 100); } assert.ok(Math.hypot(hier().x - vor.x, hier().y - vor.y) > 5, 'danach geht es weiter');
  const w = m => L(m, { flut: true, klar: false }), g = bild(w(start)); unterwegs(L(100)); strasse.takt(g, 16); for (let i = 0; i < 40; i++) { g.L = w(g.L.min + 0.02); strasse.takt(g, 100); } const a = unterwegs(g.L).map(q => [q.x, q.y]); g.L = w(g.L.min + 0.5); strasse.takt(g, 100); assert.deepEqual(unterwegs(g.L).map(q => [q.x.toFixed(3), q.y.toFixed(3)]), a.map(q => q.map(z => z.toFixed(3)))); assert.equal(naht(g.L, 'taxi'), null);
});
test('Taxi, Lieferwagen und Kater gibt es nur, wenn der Wagen wirklich da ist; die Ware stimmt', () => {
  const T = welt(); T.geh('out', 83, 58); T.welt.stelle({ zeit: '05:35', tag: 'mi' }); T.vor(1);
  const tag = T.welt.lage.tag, k = m => { const x = T.welt.kontext(); return { ...x, l: { ...x.l, min: m, tag } }; }, P = id => K.REG.punkte.get(id), taxi = naechste(L(600, {}, tag), 'taxi').um, fuhre = naechste(L(335, {}, tag), 'liefer');
  assert.deepEqual([taxi - 2, taxi + 1].map(m => K.gilt(P('weltlauf-taxi').wenn, k(m))), [true, true]);
  let frei = 0; for (let m = 340; m < 1460; m++) { const da = K.gilt(P('weltlauf-taxi').wenn, k(m)); assert.equal(da, !!naht(L(m, {}, tag), 'taxi')); if (!da) frei++; } assert.ok(frei > 300, 'nicht immer eins da');
  const wink = P('weltlauf-taxi').rede.at(-1).wahl[0], x = k(taxi - 2); K.wirke(wink.gut.wirkung, x); assert.ok(P('weltlauf-taxi').rede[1].wenn(k(taxi + 1)) && !P('weltlauf-taxi').rede[0].wenn(k(taxi + 1)), 'es wartet auf uns'); K.wirke(wink.schlecht.wirkung, k(taxi - 2)); assert.ok(P('weltlauf-taxi').rede[0].wenn(k(taxi + 1)) && /nächste|letzte/.test(P('weltlauf-taxi').rede[0].sagt(k(taxi + 1))));
  assert.equal(fuhre.was, 'brot'); assert.ok(!K.gilt(P('weltlauf-lieferung').wenn, k(fuhre.um - 1)) && K.gilt(P('weltlauf-lieferung').wenn, k(fuhre.um + 1)) && K.gilt(P('weltlauf-hinterher').wenn, k(fuhre.um - 2)));
  const y = k(fuhre.um + 1); y.s.tasche = {}; K.wirke(P('weltlauf-lieferung').rede[0].wahl[2].gut.wirkung, y); assert.deepEqual(Object.keys(y.s.tasche), ['liegen-broetchen']); assert.equal(haelt(y.l, 'liefer').f.was, 'brot');
  delete T.s().flags['weltlauf-taxi']; T.welt.stelle({ zeit: K.hhmm(taxi - 1), tag: 'mi' }); T.w = 0.01; T.punkt('weltlauf-taxi'); T.waehle(/^Winken/); T.welt.zu(); T.vor(2); const sats = T.e.sats; T.punkt('weltlauf-taxi'); T.waehle(/Altstadt/); assert.equal(sats - T.e.sats, 450); assert.equal(T.welt.akt?.id, 'weltlauf-ausflug');
});
test('Wer am Zeichen für Taxi, Lieferwagen und Hoftor steht, steht dem Wagen nicht im Weg', () => {
  for (const [id, art] of [['weltlauf-taxi', 'taxi'], ['weltlauf-hinterher', 'liefer'], ['weltlauf-lieferung', 'liefer']]) {
    const [x, y] = K.REG.punkte.get(id).at, f = fahrplan(TAG).fahrten.find(q => q.art === art), G = gitter(KARTEN.out);
    for (const [a, b] of [[0, 0], [-1, 0], [1, 0], [0, -1]]) { assert.ok(G.frei(x + a, y + b), id); for (let u = 0; u < f.dauer; u += 0.02) { const p = wo(f, u); assert.ok(!p || Math.hypot(p.x - x - a - 0.5, p.y - y - b - 0.5) > 0.8, `${id} ${a},${b}`); } }
  }
});
test('Autos zählen vor dem Andrang: Hildegard hält am Morgen danach Plätze frei; die Schlange bleibt kurz genug', () => {
  const T = welt(); T.geh('out', 96, 48); T.welt.stelle({ zeit: '16:00', tag: 'do' }); T.vor(1); T.punkt('weltlauf-autos'); T.waehle(/zählen/); assert.ok(T.s().flags['weltlauf-h-autos']);
  T.morgen(); assert.ok(T.s().flags['weltlauf-g-autos'] && K.WT[(T.welt.lage.tag % 7 + 7) % 7] === 'fr'); T.welt.stelle({ zeit: '06:55', tag: 'fr' }); T.vor(1); assert.ok(inReihe(T.welt.figuren, T.welt.lage, 'gastro-la-sal') <= 14); T.welt.stelle({ zeit: '07:45', tag: 'fr' }); T.vor(1); assert.equal(inReihe(T.welt.figuren, T.welt.lage, 'gastro-la-sal'), 0, 'um Viertel vor acht steht niemand mehr');
  const plaetze = merker => { const W = welt(); W.geh('out', 56, 50); W.welt.stelle({ zeit: '07:02', tag: 'fr' }); W.vor(1); Object.assign(W.s().flags, merker(W.welt.lage.tag)); W.welt.starteAkt('gastro-anstehen'); W.vor(1); const v = W.welt.akt.vorne; for (let i = 0; i < 3; i++) W.vor(1); return v - (W.welt.akt?.vorne ?? 0); };
  const ohne = plaetze(() => ({})); for (const m of [() => ({ 'weltlauf-h-platz': true }), tag => ({ 'entdecken-spr-schlange': tag })]) assert.ok(plaetze(m) >= ohne + 2, `${plaetze(m)} statt ${ohne} Plätze in drei Minuten`);
});
test('Beide Schichten zeichnen zu jeder Stunde und kosten im Schnitt unter 1 ms je Bild', () => {
  const g = fakeG(); let n = 0, ms = 0;
  for (const wetter of [{}, { klar: false, regen: true }, { klar: false, flut: true }]) for (let m = 331; m < 1469; m += 23) for (const [x, y] of [[86, 56], [50, 100], [118, 118], [145, 104]]) {
    const c = { ...bild(L(m, wetter), [['christian', x, y]], { flags: { 'entdecken-gelb-6': TAG - 1, 'entdecken-spr-1': TAG * 10 + LIEGEN }, einmal: {} }), view: { x0: x - 7, y0: y - 13, x1: x + 7, y1: y + 13 } }; fahrplan(TAG);
    const a = performance.now(); for (const S of [garten, strasse]) { S.takt(c, 16); S.boden(g, c); S.kronen?.(g, c); S.licht?.(c); } ms += performance.now() - a; n++;
  }
  assert.ok(ms / n < 1, `${(ms / n).toFixed(2)} ms`);
  console.log(`# Straße und Garten: ${(ms / n).toFixed(3)} ms je Bild (Node, ohne Pixel)`);
});
