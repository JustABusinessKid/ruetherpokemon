// Ibiza-Welt, Paket „altstadt“: die Kathedrale. Kleiderregel am Portal, Stille (der Küster passt auf, außer in seiner Siesta), Kerze mit Morgen danach,
// Beichte, Sakristei (Wissen öffnet die Tür), Turm mit Karte, die Glocke zur rechten und zur falschen Zeit, Hochzeit am Samstag.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { A, ST, KAT, stadt, punkt, sprich, waehle, kann, texte, zu, geh, zum, laufe, fertig, bis, morgen, gesagt, hatte, tat, steht } from './altstadt-hilfe.mjs';

const KUESTER = A('kuester'), PLATZ = ST('kathedralplatz'), LAUT = A('laut'), kirche = (o = {}) => stadt({ karte: KAT, x: 13, y: 24, zeit: '10:00', ...o });
const darf = (T, ort = KAT) => K.zugang(ort, T.welt.kontext()), aktiv = (T, z) => K.aktivVon(T.S()).includes(z), fahndung = T => T.S().werte.fahndung || 0;
const erwischt = T => { for (let i = 0; i < 80 && !T.welt.blatt; i++) laufe(T, 0.25); return T.welt.blatt; };

test('Abnahme: Kein Punkt des Pakets liegt so dicht an einer Tür, dass er den Tipp auf die Tür abfängt (Korb mit Tüchern vor dem Portal)', async () => {
  for (const karte of ['stadt', KAT, 'stadt-museum']) {
    const M = (await import(`../../js/quest/karten/${karte}.gen.js`)).default, rows = M.layouts[0].map, tueren = [];
    rows.forEach((r, y) => [...r].forEach((c, x) => { if (M.legend[c]?.enter) tueren.push([x + 0.5, y + 0.5]); }));
    assert.ok(tueren.length, karte);
    for (const p of K.REG.punkte.values()) {
      if (p.paket !== 'altstadt' || p.passiv) continue;
      const O = p.ort && K.ORTE[p.ort], st = p.at ? (Array.isArray(p.at[0]) ? p.at : [p.at]).map(a => [a[0] + 0.5, a[1] + 0.5]) : (O?.spots?.[p.platz] || []).slice(...(p.jede ? [0] : [p.i ?? 0, (p.i ?? 0) + 1]));
      if ((p.karte || O?.map) !== karte) continue;
      for (const [x, y] of st) for (const [tx, ty] of tueren) assert.ok(Math.hypot(x - tx, y - ty) >= 1.7, `${p.id} liegt ${Math.hypot(x - tx, y - ty).toFixed(1)} Felder vor der Tür ${tx},${ty} auf ${karte}`);
    }
  }
});
test('Kleiderregel: ohne bedeckte Schultern bleibt das Portal zu; Leihtuch, Hotelhandtuch, Hildegards Strickjacke und eine Rüstung öffnen es', () => {
  const T = stadt({ x: 222, y: 99, zeit: '10:00' }); let z = darf(T); assert.ok(!z.ok); assert.match(z.grund, /Schultern/); assert.equal(z.wer, KUESTER);
  const s = T.e.sats; punkt(T, A('tuecher')); assert.ok(kann(T, /Hildegard: Die Strickjacke/) && kann(T, /Hotelhandtuch/)); waehle(T, /Tücher leihen/); zu(T); assert.equal(T.e.sats, s - 200); assert.ok(darf(T).ok && aktiv(T, A('bedeckt')));
  const H = stadt({ x: 222, y: 99, zeit: '10:00' }), h = H.e.sats; punkt(H, A('tuecher')); waehle(H, /Hildegard: Die Strickjacke/); zu(H); assert.ok(darf(H).ok && H.e.sats === h);
  const R = stadt({ x: 222, y: 99, zeit: '10:00', team: ['micha'], n: 1, gib: { [A('ruestung')]: 1 } }); assert.ok(!darf(R).ok); R.welt.tun({ wirkung: { trage: A('ruestung') } }); zu(R); assert.ok(darf(R).ok, 'die Rüstung bedeckt die Schultern');
  bis(T, '21:00'); z = darf(T); assert.ok(!z.ok && z.art === 'zu'); assert.match(z.grund, /acht bis halb neun/);
});

test('Stille: Wer laut ist, hat den Küster neben sich; dreimal, und es gibt Hausverbot für den Tag. In seiner Siesta hört er nichts', () => {
  const T = kirche(); assert.equal(steht(T, KUESTER).ort, `${KAT}.schiff`);
  for (let i = 1; i <= 3; i++) { punkt(T, A('opferstock')); waehle(T, /Schütteln/); zu(T); assert.ok(aktiv(T, LAUT)); const b = erwischt(T); assert.ok(b, `erwischt ${i}`); assert.equal(T.S().merk[KUESTER].laut, i);
    if (i < 3) { assert.match(b.text, /Finger an den Lippen/); waehle(T, /Kerze stiften/); zu(T); assert.ok(!aktiv(T, LAUT)); laufe(T, 32); } else { assert.match(b.text, /Zur Tür/); waehle(T, /Gehen/); } }
  assert.deepEqual(T.e.versetzt.at(-1), { karte: 'stadt', x: 235, y: 100 }, 'steht draußen auf dem Kathedralplatz'); const D = stadt({ x: 222, y: 99, zeit: '10:30', flag: {} }); D.S().einmal[A('hausverbot')] = D.L().tag; D.welt.tun({ wirkung: { zustand: { [A('bedeckt')]: 60 } } }); zu(D); assert.match(darf(D).grund, /Heute nicht mehr/);
  const S = kirche({ zeit: '13:40' }); assert.equal(steht(S, KUESTER).tut, 'hält Siesta'); punkt(S, A('opferstock')); waehle(S, /Schütteln/); zu(S); laufe(S, 6); assert.equal(S.welt.blatt, null, 'er schläft in der Sakristei'); assert.ok(!S.S().merk[KUESTER]?.laut);
  const B = kirche({ zeit: '10:00' }); B.welt.stelle({ werte: { pegel: 70 } }); zu(B); assert.ok(erwischt(B), 'betrunken in der Kirche fällt auf');
});

test('Kerze: bezahlt oder nicht (Tat), für wen sie brennt, wirkt am nächsten Morgen; Hildegard handelt mit dem Kasten', () => {
  const T = kirche(), s = T.e.sats, r = T.S().ruf.familie || 0; punkt(T, `${A('kerze-kapelle-1')}#0`); waehle(T, /Bezahlen und anzünden/); assert.match(T.welt.blatt.text, /Für wen/); assert.ok(kann(T, /Christian: Für den Kurs/) && !kann(T, /Micha/)); waehle(T, /Für die Familie/); zu(T);
  assert.equal(T.e.sats, s - 50); assert.equal(T.S().einmal[A('kerze')], T.L().tag); assert.match(punkt(T, `${A('kerze-chor')}#0`).text, /brennt noch/);
  morgen(T, '08:00'); assert.equal(T.S().ruf.familie || 0, r + 2); assert.ok(T.S().buch.some(e => /Kerze von gestern/.test(JSON.stringify(e))));
  const U = kirche(); punkt(U, `${A('kerze-kapelle-3')}#0`); waehle(U, /ohne zu bezahlen/); waehle(U, /Viktor: Für das Knie/); zu(U); assert.ok(tat(U, /Opferkerze nicht bezahlt/)); U.welt.stelle({ werte: { erholung: 40 } }); morgen(U, '06:00'); assert.ok(U.S().buch.some(e => /Viktors Knie/.test(JSON.stringify(e))));
  const H = kirche(), h = H.e.sats; punkt(H, `${A('kerze-kapelle-2')}#0`); waehle(H, /Hildegard: Drei für zwei/); assert.equal(H.e.sats, h - 100); assert.match(H.welt.blatt.text, /Für wen/);
});

test('Weihwasser, Opferstock, Beichte: trinken und aufhebeln sind Taten, die Beichte senkt die Fahndung', () => {
  const T = kirche({ zeit: '13:40' }); T.welt.stelle({ werte: { [A('durst')]: 70 } }); zu(T); punkt(T, A('weihwasser')); waehle(T, /^Trinken/); zu(T); assert.ok(T.S().werte[A('durst')] < 40 && tat(T, /Weihwasser/));
  const s = T.e.sats; punkt(T, A('opferstock')); waehle(T, /Aufhebeln/); zu(T); assert.equal(T.e.sats, s + 260); assert.ok(tat(T, /Opferstock/)); punkt(T, A('opferstock')); assert.ok(!kann(T, /Aufhebeln/), 'einmal am Tag');
  T.welt.stelle({ werte: { fahndung: 30 } }); zu(T); const f = fahndung(T); assert.match(punkt(T, A('beichtstuhl')).text, /Dunkles Holz/); assert.match(waehle(T, /^Beichten/).text, /Opferstock|Handtuch/); zu(T); assert.ok(fahndung(T) <= f - 10); punkt(T, A('beichtstuhl')); assert.ok(!kann(T, /^Beichten/) && kann(T, /Christian: Die Rendite/));
  const O = kirche(); punkt(O, A('opferstock')); const o = O.e.sats; waehle(O, /Spenden/); assert.equal(O.e.sats, o - 100); assert.equal(O.S().merk[KUESTER].spende, 1);
});

test('Sakristei: zu, bis man dem Küster sagt, wem die Kathedrale geweiht ist (Reliquie oder Führung); drinnen Messwein und der Turmschlüssel', () => {
  const T = kirche(); assert.ok(!darf(T, `${KAT}.sakristei`).ok); sprich(T, KUESTER); assert.ok(!kann(T, /Santa Maria de les Neus/)); zu(T);
  punkt(T, A('reliquie')); waehle(T, /Merken/); zu(T); assert.ok(T.S().flags[A('wissen-kathedrale')]); sprich(T, KUESTER); waehle(T, /Santa Maria de les Neus/); zu(T); assert.ok(darf(T, `${KAT}.sakristei`).ok);
  bis(T, '11:00'); const p = T.S().werte.pegel; punkt(T, A('messwein')); waehle(T, /Probieren/); zu(T); assert.ok(T.S().werte.pegel > p + 10 && tat(T, /Messwein/));
  assert.ok(!darf(T, `${KAT}.turm`).ok); punkt(T, A('haken')); waehle(T, /Mitnehmen/); zu(T); assert.equal(K.hat(T.S(), A('turmschluessel')), 1); assert.ok(darf(T, `${KAT}.turm`).ok && tat(T, /Turmschlüssel/));
  assert.match(punkt(T, A('haken')).text, /Haken ist leer/); waehle(T, /Zurückhängen/); zu(T); assert.ok(!darf(T, `${KAT}.turm`).ok);
  const M = kirche({ team: ['micha'], n: 1 }); M.welt.stelle({ flag: { [A('sakristei')]: true } }); zu(M); punkt(M, A('rechner')); waehle(M, /Micha: Eine Turmkarte drucken/); zu(M); assert.ok(darf(M, `${KAT}.turm`).ok && tat(M, /Turmkarte gedruckt/));
});

test('Turm: nur mit Karte (Ramona findet die Familienkarte); oben sammelt sich der Turm, und die Schalllöcher sind Aussicht', () => {
  const T = kirche(), s = T.e.sats; assert.match(darf(T, `${KAT}.turm`).grund, /Turmkarte/); punkt(T, A('turmkasse')); assert.ok(!kann(T, /Ramona/)); waehle(T, /Turmkarte kaufen/); zu(T); assert.equal(T.e.sats, s - 250); assert.ok(darf(T, `${KAT}.turm`).ok); assert.match(punkt(T, A('turmkasse')).text, /gilt heute/);
  geh(T, KAT, 34.5, 15.5); T.vor(1); zu(T); assert.ok(hatte(T, A('dalt-vila'), A('d-turm'))); const n = T.e.gesagt.length; T.welt.punkt(`${A('turmblick')}#0`); fertig(T); assert.match(T.e.gesagt.slice(n).join(' '), /96 Meter über dem Hafen/);
  morgen(T, '10:00'); geh(T, KAT, 13.5, 24.5); T.vor(1); assert.ok(!darf(T, `${KAT}.turm`).ok, 'die Karte gilt einen Tag');
  const R = kirche({ team: ['ramona', 'christian'], n: 2 }), r = R.e.sats; punkt(R, A('turmkasse')); assert.ok(!kann(R, /Turmkarte kaufen/)); waehle(R, /Ramona: Familienkarte/); assert.equal(R.e.sats, r - 180);
});

test('Die Glocke: zur vollen Stunde ein Dienst (der Küster dankt mit Münzen), zur falschen Zeit eine Tat, die die ganze Stadt hört', () => {
  const T = kirche({ zeit: '11:01' }); T.S().einmal[A('turmkarte')] = T.L().tag; geh(T, KAT, 35.5, 15.5); const s = T.e.sats;
  assert.match(punkt(T, A('glocke')).text, /No tocar/); waehle(T, /Läuten/); zu(T); assert.equal(T.e.sats, s + 150); assert.equal(T.S().merk[KUESTER].glocke, 1); assert.ok(!tat(T, /Glocke/)); assert.ok(T.e.toene.some(t => t === 'bells'));
  punkt(T, A('glocke')); waehle(T, /Läuten/); zu(T); assert.equal(T.e.sats, s + 150, 'nur einmal am Tag Lohn');
  bis(T, '11:30'); const f = fahndung(T); punkt(T, A('glocke')); waehle(T, /Läuten/); zu(T); T.vor(1); assert.ok(tat(T, /zur falschen Zeit/) && fahndung(T) > f); assert.ok(T.L().ereignisse.includes(A('gelaeut')), 'die Stadt hört es'); assert.match(gesagt(T), /Es ist 3\d nach/);
  bis(T, '15:20'); punkt(T, A('glocke')); waehle(T, /Läuten/); assert.match(gesagt(T), /Siesta\. Die Glocke schlägt dreizehnmal/);
  sprich(kirche(), KUESTER); const W = kirche(); sprich(W, KUESTER); waehle(W, /Wie kommt man auf den Turm/); assert.ok(W.S().flags[A('glocke-weiss')] && W.S().kennt.includes(`${KAT}.turm`));
});

test('Hochzeit am Samstag: Brautpaar und Gäste sind da, hinten sitzen rührt, „Einspruch!“ fliegt hinaus, der Strauß lässt sich fangen', () => {
  const E = K.REG.ereignisse.get(A('hochzeit')); assert.deepEqual(E.tage, ['sa']); assert.equal(E.ort, PLATZ);
  const D = kirche({ zeit: '12:10', tag: 'di' }); assert.ok(!D.L().ereignisse.includes(A('hochzeit'))); assert.equal(steht(D, A('braut')), null); assert.equal(steht(D, A('gaeste')), null);
  const T = kirche({ zeit: '12:10', tag: 'sa' }); assert.ok(T.L().ereignisse.includes(A('hochzeit'))); assert.equal(steht(T, A('braut')).ort, `${KAT}.chor`); assert.equal(steht(T, A('gaeste')).ort, `${KAT}.schiff`); assert.equal(steht(T, KUESTER).tut, 'hält die Ringe'); assert.ok(steht(T, A('braeutigam')));
  bis(T, '12:34'); punkt(T, A('bank')); waehle(T, /Hinsetzen/); fertig(T); assert.ok(T.S().buch.some(e => /fremden Hochzeit in der letzten Bank/.test(JSON.stringify(e))), 'das Jawort fiel in die Viertelstunde');
  const X = kirche({ zeit: '12:43', tag: 'sa' }); assert.ok(X.L().ereignisse.includes(A('ja'))); assert.match(punkt(X, A('altar')).text, /einzuwenden/); waehle(X, /Einspruch/); zu(X); assert.ok(tat(X, /Einspruch/) && X.S().merk[A('braut')].einspruch === 1 && X.S().einmal[A('hausverbot')] === X.L().tag); assert.equal(X.e.versetzt.at(-1).karte, 'stadt');
  const R = stadt({ x: 235, y: 100, zeit: '13:10', tag: 'sa' }); assert.ok(R.L().ereignisse.includes(A('reis'))); assert.equal(steht(R, A('braut')).ort, PLATZ); assert.ok(K.gilt(K.REG.punkte.get(A('strauss')).wenn, R.welt.kontext())); punkt(R, A('strauss')); assert.match(waehle(R, /Fangen/).text, /Hildegard hat Ellbogen/); zu(R); assert.equal(K.hat(R.S(), A('brautstrauss')), 1);
  sprich(R, A('braut')); zu(R); bis(R, '17:30'); sprich(R, A('pepita')); waehle(R, /Brautstrauß hinaufreichen/); zu(R); assert.equal(K.hat(R.S(), A('brautstrauss')), 0); assert.match(punkt(R, A('gartentor')).text, /steht offen/);
});

test('Messdiener: nachmittags Fußball am Portal, für ein Eis verraten sie, wann der Küster schläft und wann man läuten darf', () => {
  const T = stadt({ x: 235, y: 100, zeit: '16:30' }); assert.equal(steht(T, A('messdiener')).tut, 'spielt Fußball am Portal'); const s = T.e.sats; sprich(T, A('messdiener')); waehle(T, /Ein Eis ausgeben/); assert.equal(T.e.sats, s - 60); assert.ok(T.S().flags[A('glocke-weiss')]); assert.ok(T.S().buch.some(e => /halb zwei bis drei/.test(JSON.stringify(e))));
  zu(T); sprich(T, A('messdiener')); waehle(T, /Mitspielen/); assert.ok(T.S().einmal[A('kick')] === T.L().tag);
});
