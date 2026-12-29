// Park-Welt, Paket „hotels“: was der Rahmen dafür dazubekommen hat. Ein Bereich unter freiem Himmel auf einer Karte mit Dach, Treppen heißen Treppe
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN, ORTE } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import * as F from '../../js/ibiza/figuren.js';
import { S, frisch, steh, punkt } from './hotels-hilfe.mjs';

test('Terrasse des Hafenhotels: im Regen wird man nass, an der Bar daneben nicht', () => {
  const nass = ort => { const T = testWelt({ wetter: 'regen' }), [x, y] = K.stellen(ort, 'sitz')[0]; T.view('park-hafenhotel', Math.floor(x), Math.floor(y) + (ort.endsWith('bar') ? 0 : 1), 1); T.welt.stelle({ zeit: '12:00', wetter: 'regen' }); T.vor(10); return [K.gilt({ draussen: true }, T.welt.kontext()), T.e.save.park?.werte?.nass ?? T.welt.stand.werte.nass]; };
  const [aussen, a] = nass('park-hafenhotel.terrasse'), [innen, b] = nass('park-hafenhotel.hotelbar');
  assert.equal(aussen, true); assert.equal(innen, false); assert.ok(a >= 30, `Terrasse: ${a}`); assert.ok(b < 1, `Bar: ${b}`);
});
test('In keinem Obergeschoss heißt die Treppe „Ausgang“', () => {
  for (const [id, M] of Object.entries(KARTEN)) if (/-(og|ug)\d?$/.test(id)) for (const d of Object.values(M.legend)) if (d.enter && d.enter !== 'back' && !d.enter.startsWith('park:')) {
    assert.notEqual(d.name, 'Ausgang', id);
    if (d.name === 'Treppe') assert.ok(!M.labels.some(l => l[2] === 'Ausgang') && ORTE[d.enter], id);
  }
  assert.equal(KARTEN['park-kesselhaus-og1'].legend.x.name, 'Treppe'); assert.equal(KARTEN['park-kesselhaus'].legend.x.name, 'Ausgang');
});
test('Bereich mit Türsperre: Wer erlaubt drinsaß, als die Regel kippte, kommt hinaus und nicht wieder hinein', () => {
  const sep = 'park-hafenhotel.separee-1', T = frisch('22:55', ['park-hafenhotel.hotelbar', 'sitz', 0]); S(T).einmal['hotels-einladung-1'] = T.welt.lage.tag; steh(T, ['park-hafenhotel', 5, 131]); T.vor(1);
  T.welt.stelle({ zeit: '23:30' }); const geh = (x, y) => { T.welt.zu(); T.v.u.x = x; T.v.u.y = y; T.welt.takt(16); return [T.v.u.x, T.v.u.y]; };
  assert.equal(K.zugang(sep, T.welt.kontext()).ok, false); assert.deepEqual(geh(6.5, 131.5), [6.5, 131.5], 'drinnen gehen'); assert.deepEqual(geh(8.5, 132.5), [8.5, 132.5], 'hinaus'); assert.deepEqual(geh(6.5, 131.5), [8.5, 132.5], 'nicht wieder hinein'); assert.match(T.welt.blatt.text, /Sperrstunde|Séparée 1/);
});
test('Kamera: blick gilt für jede Aktivität mit Sitzplatz, nicht nur für Vorstellungen', () => {
  const T = frisch('12:00', ['park-hafenhotel-og5.suite-schlafraum', 'bett', 0]), A = K.REG.aktivitaeten.get('hotels-nickerchen'), steht = T.v.ebene.blick();
  A.blick = { karte: 'park-hafenhotel-og5', at: [20, 140] }; try { punkt(T, 'hotels-suite-bett'); T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /hinlegen/.test(o.text))); T.vor(1); assert.equal(T.welt.akt?.id, 'hotels-nickerchen'); assert.equal(steht, null); assert.ok(T.v.ebene.blick()?.x > T.v.u.x + 1); } finally { delete A.blick; }
});
test('Besuch mit eigener Tür: Auf einer großen Karte steht er sofort im Zimmer und kommt in Sekunden zur Gruppe', () => {
  const T = frisch('16:00', ['park-hafenhotel-og5.suite-wohnraum', 'treff', 0]), wo = () => { const W = T.welt.figuren, p = F.stand(W, F.figur(W, 'hotels-nachtportier'), T.welt.lage); return [p.karte, Math.hypot(p.x - T.v.u.x, p.y - T.v.u.y)]; };
  const alt = K.REG.knoepfe; K.REG.knoepfe = [{ id: 'probe', wirkung: { besuch: { figur: 'hotels-nachtportier', von: [8, 130], ruft: 'Es klopft.', rede: [{ sagt: 'Guten Abend.' }] } } }]; try { T.welt.knopf('probe'); } finally { K.REG.knoepfe = alt; }
  assert.equal(T.welt.blatt.text, 'Guten Abend.'); const [karte, weit] = wo(); assert.equal(karte, 'park-hafenhotel-og5'); assert.ok(weit < 14, `Start ${weit}`);
  T.vor(1.6); assert.ok(wo()[1] < 2.5, `nach acht Sekunden ${wo()[1]}`);
});
