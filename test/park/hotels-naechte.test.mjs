// Park-Welt, Paket „hotels“, Idee 6 „Elf Nächte, elf Betten“: Zettel, Tür, Abend, Nacht, Morgen, Album. Jedes Versteck läuft einmal ganz durch
import test from 'node:test';
import assert from 'node:assert/strict';
import { KARTEN } from './hilfe.mjs';
import { K, S, PH, frisch, steh, waehle, wahl, punkt, buch, hat, zustand, fertig } from './hotels-hilfe.mjs';
import { VERSTECK } from '../../js/park/hotels/verstecke.js';
import { offenFuer } from '../../js/park/hotels/naechte.js';

const IDS = Object.keys(VERSTECK), karte = id => `park-u-${id}`;
const vorTuer = id => { const M = KARTEN[karte(id)], [k, x, y] = VERSTECK[id].sack; assert.ok(M); return [k, x, y]; };
// So löst man die Türen: [Uhrzeit, was vorher nötig ist, Antwort an der Tür]
const LOESUNG = { maschinenkammer: [/rechts herum/], untergrundgrotte: [/einhängen/, T => { steh(T, ['park-gaenge.bahnwerkstatt', 'personal', 0]); punkt(T, 'hotels-dreizehner-liegt'); waehle(T, /Einstecken/); assert.ok(hat(T, 'hotels-dreizehner')); }],
  unterwasserkapsel: [/liefern/, T => { punkt(T, 'hotels-sack-unterwasserkapsel'); waehle(T, /mitnehmen/); assert.ok(hat(T, 'hotels-waesche')); }], kanalgrotte: [/mithelfen/], wasserfall: [/Augen zu/], wasserfallgrotte: [/einziehen/, T => T.welt.stelle({ werte: { satt: 95 } })],
  wurzelhoehle: [/Hände frei/, T => K.wirke({ gib: { 'hotels-waesche': 1 }, trage: 'hotels-waesche' }, T.welt.kontext())], dschungelversteck: [/Trotzdem/], grabkammer: [/zusammen/], 'herz-der-pyramide': [/Tragwerkslehre/], eishoehle: [/überziehen/, T => K.wirke({ gib: { 'hotels-parka': 3 } }, T.welt.kontext())] };

for (const id of IDS) test(`${VERSTECK[id].name}: Zettel, Tür, Abend, Nacht, Morgen`, () => {
  const V = VERSTECK[id], [re, vorher] = LOESUNG[id], T = frisch('14:00', vorTuer(id), { rng: () => 0.4 });
  punkt(T, `hotels-sack-${id}`); assert.ok(T.welt.blatt.text.includes(V.zettel)); assert.ok(PH(T).sack[id] != null && buch(T, /Zettel am Wäschesack/)); T.welt.zu();
  vorher?.(T); T.welt.zu(); steh(T, vorTuer(id));
  assert.equal(offenFuer(T.welt.kontext(), id), false, 'um 14 Uhr ist sie zu');
  assert.equal(T.welt.darfDurch(karte(id)), false); assert.equal(T.welt.blatt.text, V.tor.sonst); waehle(T, re); for (let i = 0; i < 40; i++) T.vor(1);
  assert.equal(offenFuer(T.welt.kontext(), id), true, 'jetzt geht sie auf');
  const o = `${karte(id)}.schlafplatz`; steh(T, [o, 'bett']); T.vor(1);
  assert.ok(PH(T).da[id] != null && S(T).zaehler['hotels-gefunden'] === 1 && buch(T, /gehört jetzt uns/), 'gefunden');
  punkt(T, `hotels-bett-${id}`); assert.match(T.welt.blatt.text, /zu früh/); T.welt.zu();
  assert.equal(punkt(T, `hotels-abend-${id}`), null, 'der Abend kommt abends');
  T.welt.stelle({ zeit: '20:45' }); T.welt.zu(); K.wirke({ nimm: { 'hotels-waesche': 1 } }, T.welt.kontext());
  punkt(T, `hotels-abend-${id}`); fertig(T, `hotels-abend-${id}`); assert.ok(PH(T).abend[id] != null);
  if (V.abend.euro) assert.deepEqual(PH(T).zettel.map(z => z.euro), [V.abend.euro], 'steht auf der Zimmerrechnung');
  const tag = T.welt.lage.tag; T.welt.zu(); punkt(T, `hotels-bett-${id}`); assert.ok(T.welt.blatt.text.includes(V.um)); waehle(T, /Hier schlafen/); T.vor(1);
  assert.equal(T.welt.lage.tag, tag + 1); assert.equal(T.welt.lage.zeit.slice(0, 4), V.um.slice(0, 4), 'aufgewacht, wann das Haus es will');
  assert.ok(PH(T).schlief[id] === 1 && S(T).alben['hotels-naechte'][`hotels-n-${id}`] != null && zustand(T, V.tag) && buch(T, new RegExp(V.nacht[0].text.slice(0, 20))), 'die Nacht zählt');
  T.welt.zu(); punkt(T, `hotels-frueh-${id}`); fertig(T, `hotels-frueh-${id}`); assert.ok(S(T).alben['hotels-morgen'][`hotels-m-${id}`] != null, 'der Morgen auch');
  T.welt.zu(); steh(T, vorTuer(id)); assert.ok(offenFuer(T.welt.kontext(), id), 'wer hier geschlafen hat, kommt immer hinein'); assert.equal(punkt(T, `hotels-sack-${id}`), null, 'der Sack ist weg');
});

test('Falsche Handgriffe haben Folgen: nass, durchgefroren, falsches Buch', () => {
  let T = frisch('14:00', vorTuer('maschinenkammer')); T.welt.darfDurch(karte('maschinenkammer')); waehle(T, /links herum/); T.vor(1); assert.ok(zustand(T, 'nass')); assert.equal(offenFuer(T.welt.kontext(), 'maschinenkammer'), false);
  T = frisch('14:00', vorTuer('eishoehle')); T.welt.darfDurch(karte('eishoehle')); waehle(T, /Ohne hinunter/); T.vor(1); assert.ok(zustand(T, 'hotels-durchgefroren'));
  T = frisch('14:00', vorTuer('herz-der-pyramide')); T.welt.darfDurch(karte('herz-der-pyramide')); waehle(T, /Mumie/); assert.equal(offenFuer(T.welt.kontext(), 'herz-der-pyramide'), false);
  T = frisch('14:00', vorTuer('grabkammer'), { n: 2 }); T.welt.darfDurch(karte('grabkammer')); assert.ok(wahl(T).some(t => /zusammen/.test(t)) && !wahl(T).some(t => /Anlehnen/.test(t)));
  T = frisch('14:00', vorTuer('grabkammer'), { team: ['viktor'] }); T.welt.darfDurch(karte('grabkammer')); const m = T.welt.lage.min; waehle(T, /Anlehnen/); for (let i = 0; i < 12; i++) T.vor(1); assert.ok(offenFuer(T.welt.kontext(), 'grabkammer') && T.welt.lage.min >= m + 10, 'allein dauert es zehn Minuten');
});
test('Mit der Zeit gehen Türen von selbst auf, und durch die Gänge kommt man hintenherum hinein', () => {
  for (const id of ['wasserfall', 'dschungelversteck', 'kanalgrotte', 'wasserfallgrotte']) assert.ok(offenFuer(frisch('21:00', vorTuer(id)).welt.kontext(), id), id);
  const T = frisch('21:00', vorTuer('grabkammer')); assert.equal(offenFuer(T.welt.kontext(), 'grabkammer'), false); steh(T, ['park-gaenge', 206, 147]); assert.ok(offenFuer(T.welt.kontext(), 'grabkammer')); steh(T, vorTuer('maschinenkammer')); assert.equal(offenFuer(T.welt.kontext(), 'maschinenkammer'), false, 'ihre Vordertür liegt selbst in den Gängen');
  for (const id of IDS) { const [x, y, k, tx, ty] = K.stellen(`${karte(id)}.zugang`, 'zugang')[0]; T.welt.stelle({ zeit: '14:00' }); steh(T, [k, tx, ty]); T.welt.stelle({ werte: { satt: 95 } }); if (id !== 'wurzelhoehle') assert.equal(offenFuer(T.welt.kontext(), id), false, `${id}: auf dem Türfeld ${x}/${y}`); }
});
test('Schlüsselbrett: elf Haken, nächster Schritt, Stand', () => {
  const T = frisch('10:00', ['park-hafenhotel.rezeption', 'schlange', 0]); punkt(T, 'hotels-brett'); assert.equal(wahl(T).length, 12); assert.match(wahl(T)[0], /^1\. kein Name \(leer\)/); waehle(T, /^4\./); assert.match(T.welt.blatt.text, /Wäschesack/); assert.ok(wahl(T).some(t => /Zum Wäschesack/.test(t)));
  PH(T).da.kanalgrotte = 3; PH(T).schlief.kanalgrotte = 2; punkt(T, 'hotels-brett'); assert.match(wahl(T)[3], /Kanalgrotte \(2 Nächte\)/); waehle(T, /^4\./); waehle(T, /Hingehen/); assert.ok(T.welt.reise || T.v.ging.length, 'es geht los');
});
test('Alle elf: Bademantel, Ruf und am Ende der Schlüsselbund, der überall aufschließt', () => {
  const T = frisch('10:00', ['park-hafenhotel.rezeption', 'schlange', 0]), k = T.welt.kontext();
  IDS.forEach((id, i) => { K.wirke({ sammle: { 'hotels-naechte': `hotels-n-${id}`, 'hotels-morgen': `hotels-m-${id}` } }, k); assert.equal(hat(T, 'hotels-bademantel') >= 1, i >= 2); assert.equal(hat(T, 'hotels-schluesselbund') >= 1, i === 10); PH(T).schlief[id] = 1; });
  T.welt.benutze('hotels-schluesselbund'); waehle(T, /Eishöhle/); assert.ok(JSON.stringify(T.e.versetzt).includes('park-u-eishoehle') || T.v.ging.length);
});
test('Stand: übersteht Laden und Müll', () => {
  const clean = K.REG.pakete.get('hotels').clean, T = frisch('10:00', ['park-hafenhotel.lobby', 'treff', 0]); PH(T).auf.grabkammer = 3; PH(T).nacht = { wo: 'eishoehle', tag: 4, von: 1300 };
  assert.deepEqual(clean(JSON.parse(JSON.stringify(PH(T)))), PH(T)); assert.deepEqual(clean({ auf: { mond: 3, eishoehle: 'x' }, nacht: { wo: 'mond' }, zettel: [1, { was: 'a', euro: 4 }], bar: 7 }), { ...clean(undefined), zettel: [{ tag: 0, was: 'a', euro: 4 }] });
});
