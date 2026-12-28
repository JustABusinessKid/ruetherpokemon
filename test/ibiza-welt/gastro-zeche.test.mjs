// Ibiza-Welt, Paket „gastro“: die Rechnung im Strandclub. Alles, was man isst und trinkt, läuft auf einen Zettel; gezahlt, geprellt, abgespült und
// verhandelt wird immer über die ganze Summe, auch auf den Liegen vor dem Club.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { offen, inSats, begleiche, STRAND, gespuelt } from '../../js/ibiza/gastro/clubs.js';
import { fuelleService } from '../../js/ibiza/liegen/liegen.js';
import { testWelt, ohneZufall } from './hilfe.mjs';
ohneZufall('weltlauf');

const club = (x = {}, karte = 'nassau') => { stelle({ versatz: 0 }); const T = testWelt({ sats: 60_000, team: ['viktor', 'ramona'], rng: () => 0.99, ...x }); T.v = T.view(karte, 12, 9, 2); T.welt.stelle({ zeit: '14:00', tag: 'mi' }); T.welt.takt(16); return T; };
const iss = (T, karte, ...ids) => { for (const id of ids) { const r = K.serviere(karte, `gastro-${id}`, T.welt.kontext()); assert.ok(r.ok, `${id}: ${r.grund}`); } };
const steht = (T, c = 'nassau') => offen(T.welt.kontext(), c);
const waehle = (T, re) => { const i = T.welt.blatt.wahl.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `${re}: ${T.welt.blatt.wahl.map(o => o.text).join(' | ')}`); assert.ok(!T.welt.blatt.wahl[i].aus, `${re}: ${T.welt.blatt.wahl[i].grund}`); T.welt.waehle(i); };

test('Essen und Trinken aus allen Karten eines Clubs summieren sich, abgebucht wird erst beim Zahlen, dann alles auf einmal', () => {
  const T = club();
  iss(T, 'gastro-nassau-kueche', 'wagyu', 'seebarsch'); iss(T, 'gastro-nassau-tisch', 'leitungswasser', 'leitungswasser'); iss(T, 'gastro-sushi', 'nigiri');
  const n = Math.ceil((48 + 38 + 9 + 9 + 12) * 1.15 + 6);
  assert.equal(steht(T), n); assert.equal(T.e.sats, 60_000, 'bis hierher kein Sat weg');
  T.welt.punkt('gastro-nassau-t#0'); waehle(T, new RegExp(`Die Rechnung, bitte \\(bisher ${n} €\\)`));
  assert.match(T.welt.blatt.text, /Rind mit Massage 48/); assert.match(T.welt.blatt.text, /2 × Wasser, von einer Insel 18/); assert.match(T.welt.blatt.text, new RegExp(`Macht ${n} €`));
  waehle(T, /^Zahlen \(/); assert.equal(T.e.sats, 60_000 - inSats(n, T.welt.kontext())); assert.equal(steht(T), 0);
});
test('Zeche prellen gilt für die ganze Rechnung; wer wiederkommt, weiterisst und wieder geht, prellt noch einmal alles zusammen', () => {
  const T = club(); iss(T, 'gastro-nassau-kueche', 'wagyu', 'seebarsch', 'wagyu'); const n = steht(T); assert.equal(n, Math.ceil(134 * 1.15 + 6));
  T.v.ebene.verlaesst(); T.view('out', 170, 150); T.vor(1);
  assert.ok(T.e.gesagt.some(x => x.includes(`${n} € stehen noch auf dem Zettel`)), T.e.gesagt.join(' | ')); assert.equal(steht(T), n); assert.equal(T.e.sats, 60_000); assert.equal(T.welt.stand.ruf.personal, -5, 'über 100 € spricht es sich weiter herum');
  T.vor(3); assert.equal(T.welt.stand.zaehler['gastro-zechprellerei'], 1);
  const v = T.view('nassau', 12, 9, 2); T.welt.takt(16); iss(T, 'gastro-nassau-tisch', 'leitungswasser'); const m = steht(T); assert.equal(m, Math.ceil(143 * 1.15 + 6));
  v.ebene.verlaesst(); T.view('out', 170, 150); T.vor(1); assert.equal(T.welt.stand.zaehler['gastro-zechprellerei'], 2); assert.ok(T.e.gesagt.some(x => x.includes(`${m} € stehen`)));
  assert.equal(steht(T), m, 'die Schuld bleibt, bis sie jemand zahlt'); assert.equal(offen({ s: K.cleanStand(JSON.parse(JSON.stringify(T.welt.stand))) }, 'nassau'), m, 'auch nach dem Neuladen');
});
test('Abspülen und Feilschen löschen keine große Rechnung: 60 € je Schicht, verhandelt wird nur der Aufschlag', () => {
  const T = club({ rng: () => 0 }); iss(T, 'gastro-nassau-kueche', 'wagyu', 'seebarsch'); const n = steht(T); // 105 €
  T.welt.sprich('gastro-bruno'); waehle(T, /Die Rechnung, bitte/); waehle(T, /Meerblick/); const h = steht(T); assert.ok(h < n && h > 86, `${n} € → ${h} €: Das Essen bleibt ganz auf dem Zettel`); T.welt.zu();
  gespuelt(T.welt.kontext()); assert.equal(steht(T), Math.ceil(86 + (86 * 0.15 + 6) / 2 - 60)); gespuelt(T.welt.kontext()); assert.equal(steht(T), 0); assert.equal(T.welt.stand.pakete.gastro.zeche.nassau, undefined);
});
test('Ladenschluss: Die Rechnung kommt mit; reicht das Geld nicht, bleibt der Rest stehen', () => {
  const T = club(); iss(T, 'gastro-nassau-kueche', 'wagyu', 'seebarsch'); const n = steht(T);
  T.e.sats = inSats(30, T.welt.kontext()) + 5; assert.match(begleiche('nassau', T.welt.kontext()), new RegExp(`${n} €\\. Dein Geld reicht nicht, ${n - 30} € bleiben`)); assert.ok(T.e.sats < inSats(1, T.welt.kontext())); assert.equal(steht(T), n - 30);
  T.e.sats = 60_000; assert.match(begleiche('nassau', T.welt.kontext()), new RegExp(`kam mit: ${n - 30} €\\.$`)); assert.equal(steht(T), 0); assert.equal(begleiche('nassau', T.welt.kontext()), ''); assert.equal(begleiche('spa', T.welt.kontext()), '');
});
test('Liegen vor dem Club: dieselben Preise, derselbe Zettel, zahlen geht an der Liege, und wer dort liegt, ist nicht gegangen', () => {
  for (const [c, ort] of Object.entries(STRAND)) {
    const T = testWelt({ sats: 60_000, team: ['viktor'], rng: () => 0.99 }), r = K.ORTE[ort].rect; T.view('out', Math.floor((r[0] + r[2]) / 2), Math.floor((r[1] + r[3]) / 2)); T.welt.stelle({ zeit: '14:00', tag: 'mi' }); T.welt.takt(16);
    assert.ok(T.welt.kontext().orte.has(ort), `${ort}: die Probe steht nicht am Strand des Clubs`);
    fuelleService(T.welt.kontext(), `${ort}:liege:0`); const l = K.karte('liegen-service', T.welt.kontext()).posten.filter(q => q.euro != null); assert.ok(l.length >= 5, c);
    for (const q of l) assert.deepEqual([q.sats, q.rechnung], [0, inSats(q.euro, T.welt.kontext())], `${c}: ${q.p.name}`);
    const q = l.find(q => !q.aus); assert.ok(K.serviere('liegen-service', q.p.id, T.welt.kontext()).ok); assert.equal(steht(T, c), Math.ceil(q.euro * 1.15 + 6)); assert.equal(T.e.sats, 60_000);
    T.vor(3); assert.equal(T.welt.stand.zaehler['gastro-zechprellerei'], undefined, `${c}: liegt noch da`);
    const p = K.REG.punkte.get?.(`liegen-m-liege-${ort}`) || [...K.REG.punkte.values()].find(p => p.id === `liegen-m-liege-${ort}`), k = T.welt.kontext(), o = p.rede.find(e => e.id === 'meine').wahl.find(o => o.weiter === 'rechnung');
    assert.match(o.text(k), /bisher \d+ €/); assert.ok(p.rede.some(e => e.id === 'rechnung'));
  }
  const T = testWelt({ team: ['viktor'] }); T.view('out', 60, 60); T.welt.takt(16); fuelleService(T.welt.kontext(), 'pool-palace:liege:0'); assert.ok(K.karte('liegen-service', T.welt.kontext()).posten.every(q => !q.euro && !q.rechnung), 'am Hotelpool bleibt alles inklusive');
});
