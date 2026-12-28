// Ibiza-Welt: Was man tut, dauert auf der Uhr so lange wie im Urlaub. Wer zusieht, erlebt es im Zeitraffer; im Hintergrund vergeht die normale Zeit.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { testWelt, ohneZufall } from './hilfe.mjs';

ohneZufall();
const { ORTE, REG } = K, arr = v => (Array.isArray(v) ? v : [v]);
function spiel(ort, zeit = '13:00', opt = {}) {
  stelle({ versatz: 0 });
  const T = testWelt({ rng: () => 0.9, ...opt }), O = ORTE[ort], r = O.rect;
  T.v = T.view(O.map, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 3); T.welt.stelle({ zeit, tag: 'di' });
  const f = F.naheFrei(T.welt.figuren.N.G[O.map], (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 12); for (const u of T.v.st.units) { u.x = f[0] + 0.5; u.y = f[1] + 0.5; } T.welt.takt(16);
  T.min = () => T.welt.lage.min;
  T.bilder = (sek, dt = 16) => { for (let i = 0; i < sek * 1000 / dt; i++) { T.e.t += dt; T.welt.takt(dt); } };
  return T;
}

test('Mittagsschlaf: eine Stunde auf der Uhr in sechs echten Sekunden, danach läuft sie wieder normal', () => {
  const T = spiel('wing-3000.zimmer-3102'), a = T.min(), A = REG.aktivitaeten.get('zimmer-nickerchen');
  T.welt.tun({ aktivitaet: 'zimmer-nickerchen' }); assert.equal(T.welt.akt?.id, 'zimmer-nickerchen', T.e.gesagt.at(-1));
  T.bilder(A.sek / 2); assert.ok(T.welt.akt && T.welt.raffer > 10, 'mittendrin'); T.bilder(A.sek / 2 + 0.3);
  assert.equal(T.welt.akt, null); assert.ok(Math.abs(T.min() - a - A.min) < 2, `${T.min() - a} von ${A.min} Minuten`); assert.equal(T.welt.stand.zaehler['akt:zimmer-nickerchen'], 1);
  const b = T.min(); T.bilder(5); assert.ok(T.min() - b < 1.2 && T.welt.raffer === 1);
});
test('Jede Aktivität mit fester Dauer ist im Zeitraffer in höchstens zwanzig Sekunden vorbei und dauert mindestens zwei Minuten', () => {
  for (const A of REG.aktivitaeten.values()) {
    if (A.form !== 'dauer' || A.bis || A.id.startsWith('probe')) continue;
    assert.ok(A.min >= 2 && A.min <= 240, `${A.id}: ${A.min} Minuten`);
    if (A.zeilen) { assert.ok(A.sek === A.min * 5 && A.sek <= 60, A.id); continue; } // Festquatschen läuft ohne Zeitraffer: In der Zeit steuert man die anderen
    assert.ok(A.sek <= 20 && A.min * 5 / A.sek <= 90, `${A.id}: ${A.min} Minuten in ${A.sek} s`);
  }
});
test('Essen und Trinken brauchen Zeit: das Glas zehn Minuten, der Hauptgang eine halbe Stunde, am Buffet holt man nur', () => {
  const T = spiel('bossa', '15:00'); T.welt.oeffneKarte('gastro-bossa'); const a = T.min(); T.welt.bestelle('gastro-kokos'); T.bilder(20);
  assert.ok(T.min() - a >= 10 && T.min() - a < 25, `${T.min() - a} Minuten für ein Getränk`);
  const satt = [...REG.karten.values()].filter(q => q.art === 'essen').flatMap(q => q.posten.map(p => [q, p])).filter(([, p]) => arr(p.wirkung).some(w => (w.wirkung || w).satt >= 25)); assert.ok(satt.length > 10);
  for (const [q, p] of satt) assert.ok(K.verzehr(q.id, p.id) >= 15, `${p.id}: ${K.verzehr(q.id, p.id)}`);
  for (const q of REG.karten.values()) for (const p of q.posten) { const n = K.verzehr(q.id, p.id); assert.ok(Number.isInteger(n) && n >= 0 && n <= 120, `${q.id}/${p.id}: ${n}`); }
  assert.equal(K.verzehr('gastro-ls-warm', 'gastro-ruehrei'), 2);
});
test('Ein ganzes Essen ist ein Essen: Wer zwölf Posten nacheinander bestellt, sitzt keine dreieinhalb Stunden (es zählt der längste Teller, nicht die Summe)', () => {
  const T = spiel('portofino.halle', '13:00'), P = REG.karten.get('gastro-portofino').posten, summe = P.reduce((s, p) => s + K.verzehr('gastro-portofino', p.id), 0), laengster = Math.max(...P.map(p => K.verzehr('gastro-portofino', p.id)));
  assert.ok(summe > 180 && laengster <= 40, `Summe ${summe}, längster ${laengster}`);
  T.welt.oeffneKarte('gastro-portofino'); const a = T.min(); let n = 0;
  for (const p of P) { T.welt.bestelle(p.id); if (T.welt.blatt?.art !== 'warte') continue; for (let i = 0; i < 400 && T.welt.blatt?.art === 'warte'; i++) { T.e.t += 100; T.welt.takt(100); } n++; }
  assert.ok(n >= 10, `${n} Posten serviert`);
  for (let i = 0; i < 3000 && T.welt.raffer > 10; i++) { T.e.t += 100; T.welt.takt(100); }
  const dauer = T.min() - a; assert.equal(T.welt.raffer, 1, 'der Zeitraffer ist zu Ende');
  assert.ok(dauer >= laengster && dauer < 100, `${Math.round(dauer)} Minuten für ${n} Posten (vorher die Summe: ${summe})`);
  // ein einzelner Hauptgang braucht weiter seine halbe Stunde
  const U = spiel('portofino.halle', '13:00'); U.welt.oeffneKarte('gastro-portofino'); const b = U.min(); U.welt.bestelle('gastro-tagesfang'); U.bilder(40);
  assert.ok(U.min() - b >= 30 && U.min() - b < 45, `${U.min() - b} Minuten für den Tagesfang`);
});
test('Ein Spiel oder eine Behandlung im Gespräch (dauert) läuft im Zeitraffer ab, für alle; wer im Hintergrund schläft, schläft dabei mit', () => {
  const T = spiel('wing-3000.zimmer-3102'); T.welt.waehleWer(2); T.welt.tun({ aktivitaet: 'zimmer-nickerchen' }); assert.ok(T.welt.akt, T.e.gesagt.at(-1)); T.bilder(0.1); T.welt.waehleWer(1);
  const V = () => T.welt.trupps.find(t => t.ids.includes(2)).akt, r0 = V().rest, a = T.min(); T.bilder(5); assert.ok(r0 - V().rest < 1.2, 'im Hintergrund vergeht die normale Zeit'); assert.equal(T.welt.raffer, 1);
  T.welt.tun({ rede: { name: 'Dave', rede: [{ sagt: 'Eine Partie?', wahl: [{ text: 'Ja', chance: 1, gut: { sagt: 'Gewonnen.' }, dauert: 25 }] }] } }); T.welt.waehle(0); T.bilder(4);
  assert.ok(T.min() - a > 25 && T.min() - a < 29, `${T.min() - a}`); assert.ok(r0 - V().rest > 25, 'er hat währenddessen weitergeschlafen'); assert.equal(T.welt.raffer, 1);
  T.welt.stelle({ zeit: '00:25' }); T.welt.zu(); const tag = T.welt.lage.tag; T.welt.tun({ wirkung: { dauert: 60 } }); T.bilder(2); assert.equal(T.welt.lage.tag, tag, 'der Tag endet nicht mitten im Spiel');
});
test('Wer während des Aufgusses in die Sauna geht, hat ihn erlebt, auch wenn er am Ende vorbei ist', () => {
  const T = spiel('spa.sauna', '11:05', { team: ['christian', 'hildegard', 'micha'] }); T.welt.tun({ wirkung: { zustand: { 'zimmer-geduscht': 60 } } }); T.welt.takt(16); T.welt.tun({ aktivitaet: 'zimmer-sauna' }); assert.equal(T.welt.akt?.id, 'zimmer-sauna', T.e.gesagt.at(-1));
  assert.ok(T.welt.lage.ereignisse.includes('zimmer-aufguss')); T.bilder(9); assert.ok(!T.welt.akt && !T.welt.lage.ereignisse.includes('zimmer-aufguss')); assert.ok(T.welt.stand.alben['zimmer-spa']?.['zimmer-s-aufguss'] != null);
});
test('dauert steht nur an Tätigkeiten: ganze Minuten, nie zusammen mit dem Start einer Aktivität', () => {
  const gesehen = new Set(); let n = 0;
  const geh = (o, wo) => { if (!o || typeof o !== 'object' || gesehen.has(o)) return; gesehen.add(o); if (!Array.isArray(o) && 'dauert' in o) { n++; assert.ok(Number.isInteger(o.dauert) && o.dauert >= 1 && o.dauert <= 120, `${wo}: dauert ${o.dauert}`); const t = o.tun || o.gut?.tun; assert.ok(!t?.aktivitaet && !t?.akt, `${wo}: startet schon eine Aktivität`); } for (const [k, x] of Object.entries(o)) geh(x, o.id || o.text || `${wo}.${k}`); };
  for (const p of REG.pakete.values()) geh(p, p.id);
  assert.ok(n > 100, `nur ${n} Tätigkeiten mit Dauer`);
});
