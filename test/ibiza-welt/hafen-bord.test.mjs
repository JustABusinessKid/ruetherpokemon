// Ibiza-Welt, Paket „hafen“: an Bord der Gran Dividendo. Hinein als Lieferant, verkleidet, in der Mittagspause, mit Einladung; drinnen Buffet, Whirlpool, Brücke
// mit Horn, Tresor; auffliegen heißt Hafenbecken, Akte und Hausverbot. Beute ist Diebesgut, das der Markt nimmt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, hat } from '../../js/ibiza/index.js';
import { ware, preis } from '../../js/ibiza/markt/handel.js';
import { kleide } from './hilfe.mjs';
import { hafen, zu, geh, laufe, fertig, steht, alleDa, sprich, punkt, waehle, kann, stelleZeit, morgen, hatte, darfRein, folge, texte, gesagt, H, YACHT } from './hafen-hilfe.mjs';

const lade = T => { T.welt.tun({ wirkung: { einmal: H('einladung') } }); zu(T); };
const aktiv = (T, z) => T.S().zust[H(z)] != null;

test('Hinein: ohne alles privat; mit Lieferkiste, Kittel oder in Kuhnerts Mittagspause geht es; die Kiste abgeben macht geduldet und bringt Geld', () => {
  const T = hafen({ zeit: '06:50' }); assert.ok(!darfRein(T).ok);
  sprich(T, H('koechin')); waehle(T, /Wir tragen die Kiste/); zu(T); assert.equal(hat(T.S(), H('lieferkiste')), 1); assert.ok(Object.values(T.S().an).includes(H('lieferkiste')) || T.S().leib, 'in der Hand'); assert.ok(darfRein(T).ok, 'mit Kiste fragt keiner');
  stelleZeit(T, '08:30'); geh(T, YACHT, 3.5, 20.5); const s0 = T.e.sats; assert.match(sprich(T, H('koechin')).text, /Da ist sie ja/); waehle(T, /abstellen/); zu(T);
  assert.equal(T.e.sats, s0 + 200); assert.equal(hat(T.S(), H('lieferkiste')), 0); assert.ok(aktiv(T, 'geduldet')); assert.ok(hatte(T, 'lieferant')); assert.ok(darfRein(T).ok);
  const K = hafen({ zeit: '10:00', team: ['viktor'] }); assert.ok(!darfRein(K).ok); kleide(K, 'entdecken-kittel'); assert.ok(darfRein(K).ok, 'Dienstkleidung');
  const Z = hafen({ zeit: '10:00' }); kleide(Z, 'entdecken-kittel'); assert.match(darfRein(Z).grund, /Gemeint: Christian und Hildegard/, 'ein Kittel reicht nicht für drei');
  const M = hafen({ zeit: '13:45' }); assert.ok(darfRein(M).ok, 'Kuhnert isst'); stelleZeit(M, '14:05'); assert.ok(!darfRein(M).ok);
});

test('Auffliegen: Die Besatzung stellt Ungebetene; schlechte Ausrede = über Bord, Akte, Hausverbot bis übermorgen, im Hafenbecken; Kuhnert lässt sich schmieren', () => {
  const T = hafen({ zeit: '13:45', rng: () => 0.99, team: ['christian', 'micha'] }), p = steht(T, H('matrose')); assert.equal(p.karte, YACHT);
  geh(T, YACHT, 12.5, 12.5); laufe(T, 8); assert.match(T.welt.blatt?.text || '', /Wer sind Sie/, `gestellt: ${gesagt(T).slice(-200)}`);
  waehle(T, /Catering/); zu(T); const o = folge(T); assert.equal(o.karte, 'stadt'); assert.equal(T.S().in, H('schwimmen'), 'im Hafenbecken');
  assert.ok(T.S().akte.some(a => /Ungebeten an Bord/.test(a.was))); assert.ok(hatte(T, 'baden')); assert.equal(T.S().flags[H('hausverbot')], T.L().tag + 1); assert.ok((T.S().ruf.hafen || 0) < 0);
  geh(T, 'stadt', 303.5, 333.5); lade(T); assert.match(darfRein(T).grund, /Hausverbot/, 'auch mit Einladung');
  stelleZeit(T, '15:00'); assert.match(sprich(T, H('wache')).text, /Hausverbot heißt Hausverbot/); zu(T);
  morgen(T, '15:00'); assert.match(darfRein(T).grund, /Hausverbot/, 'am nächsten Tag noch'); morgen(T, '15:00'); lade(T); assert.ok(darfRein(T).ok, 'übermorgen wieder');
  const B = hafen({ zeit: '14:30' }); B.welt.tun({ wirkung: { flag: { [H('hausverbot')]: B.L().tag + 1 } } }); zu(B); const s0 = B.e.sats; sprich(B, H('wache')); waehle(B, /Fünfhundert/); assert.equal(B.e.sats, s0 - 500); assert.ok(!B.S().flags[H('hausverbot')]);
  const Hi = hafen({ zeit: '13:45', team: ['hildegard', 'christian'] }); geh(Hi, YACHT, 12.5, 12.5); laufe(Hi, 8); waehle(Hi, /Hildegard: Junger Mann/); zu(Hi); assert.ok(aktiv(Hi, 'geduldet')); assert.equal(Hi.e.versetzt.length, 0, 'Hildegard fliegt nicht');
  laufe(Hi, 8); assert.ok(!Hi.welt.blatt, 'geduldet: Keiner fragt mehr');
  const E = hafen({ zeit: '14:30' }); lade(E); geh(E, YACHT, 12.5, 12.5); laufe(E, 8); assert.ok(!E.welt.blatt, 'eingeladen: Keiner fragt');
});

test('Tresor: ohne Wissen nur raten; der Wimpel im Salon verrät das Jahr; Beute ist teures Diebesgut, der Tresor bleibt fünf Tage leer; der Steward sieht die Tür', () => {
  const T = hafen({ zeit: '13:10' }); lade(T); punkt(T, H('tresor')); assert.ok(texte(T).some(t => /Geburtsjahr.*\[aus\]/.test(t))); zu(T);
  punkt(T, H('wimpel')); waehle(T, /Zurückrechnen/); zu(T); assert.ok(T.S().flags[H('w-tresor')]);
  const s0 = T.e.sats; punkt(T, H('tresor')); waehle(T, /Geburtsjahr/); zu(T); assert.equal(hat(T.S(), H('uhr')), 1); assert.equal(hat(T.S(), H('aktien')), 1); assert.equal(T.e.sats, s0 + 1500); assert.ok(hatte(T, 'tresor')); assert.ok(T.S().akte.some(a => /Tresor/.test(a.was) && a.schwere >= 25));
  for (const d of ['uhr', 'aktien', 'kaviar', 'fernglas']) { const D = REG.dinge.get(H(d)); assert.ok(D.tags.includes('diebesgut') && D.hehler >= 700, d); assert.ok(ware(H(d)), `${d}: Der Markt nimmt es`); }
  assert.ok(preis(T.k(), H('uhr')) >= 1500, `Micha zahlt für die Uhr ${preis(T.k(), H('uhr'))}`);
  assert.match(punkt(T, H('tresor')).text, /leer/); zu(T); for (let i = 0; i < 5; i++) morgen(T, '13:10'); lade(T); assert.ok(kann((punkt(T, H('tresor')), T), /Geburtsjahr/), 'nach fünf Tagen ist wieder etwas drin');
  const R = hafen({ zeit: '13:10', rng: () => 0.99 }); lade(R); punkt(R, H('tresor')); waehle(R, /Irgendwas/); zu(R); assert.equal(folge(R).karte, 'stadt', 'falsch geraten: Alarm und über Bord'); assert.ok(R.S().flags[H('hausverbot')]);
  const S = hafen({ zeit: '15:00' }); lade(S); assert.equal(steht(S, H('steward')).tut, 'bewacht den Salon'); geh(S, YACHT, 15.5, 20.5); laufe(S, 5); assert.equal(S.e.versetzt.at(-1)?.karte, 'stadt', 'in der Kabinentür vom Steward gesehen'); assert.ok(S.S().akte.some(a => /Kabine/.test(a.was)));
  const U = hafen({ zeit: '15:00' }); lade(U); geh(U, YACHT, 18.5, 22.5); laufe(U, 5); assert.equal(U.e.versetzt.length, 0, 'tief in der Kabine sieht er einen nicht');
  const N = hafen({ zeit: '01:30' }); N.welt.tun({ wirkung: { zustand: { [H('geduldet')]: 60 } } }); zu(N); geh(N, YACHT, 17.5, 21.5); laufe(N, 5); assert.equal(N.e.versetzt.length, 0, 'nachts schläft der Besitzer daneben und sieht nichts'); assert.match(sprich(N, H('quast')).text, /schläft mit Kapitänsmütze/);
});

test('Brücke: Mittags ist sie leer; das Horn löst ein Ereignis aus, steht in der Akte, die Kapitänin rennt; Micha macht daraus zehn Minuten; Fernglas zum Mitnehmen', () => {
  const T = hafen({ zeit: '13:10', team: ['micha', 'christian'] }); lade(T); assert.equal(steht(T, H('kapitaenin')).ort, 'stadt.kai-west');
  punkt(T, H('hornknopf')); waehle(T, /^Drücken/); zu(T); T.vor(1); assert.ok(T.L().ereignisse.includes(H('horn')), 'es hupt'); assert.ok(T.S().akte.some(a => /Schiffshorn/.test(a.was))); assert.ok(hatte(T, 'horn')); assert.ok(T.e.toene.length);
  assert.equal(steht(T, H('kapitaenin')).tut, 'rennt zur Brücke'); T.vor(5); assert.ok(!T.L().ereignisse.includes(H('horn')), 'nach drei Minuten ist Ruhe');
  punkt(T, H('hornknopf')); waehle(T, /Micha schließt/); zu(T); T.vor(6); assert.ok(T.L().ereignisse.includes(H('horn')), 'Dauerton'); assert.ok(hatte(T, 'dauerton'));
  punkt(T, H('steuerrad')); waehle(T, /Fernglas/); zu(T); assert.equal(hat(T.S(), H('fernglas')), 1); punkt(T, H('steuerrad')); assert.ok(!texte(T).some(t => /Fernglas mitnehmen/.test(t))); waehle(T, /Am Rad drehen/); assert.ok(hatte(T, 'steuer'));
});

test('Fest: Gäste stehen an der Gangway an und sind ab neun an Bord; mit Einladung kommt man durch die Schlange; Buffet kostet nichts, Whirlpool, Kaviar', () => {
  const T = hafen({ zeit: '20:50', team: ['hildegard', 'christian'] }); assert.ok(alleDa(T, H('gast')).length >= 6, 'Gäste stehen am Steg'); assert.ok(!T.L().ereignisse.includes(H('fest')));
  stelleZeit(T, '21:25'); assert.ok(T.L().ereignisse.includes(H('fest'))); assert.ok(alleDa(T, H('gast')).filter(p => p.karte === YACHT).length >= 6, 'drinnen wird gefeiert');
  lade(T); punkt(T, H('schlange')); assert.equal(T.welt.akt?.id, H('anstehen')); for (let i = 0; i < 400 && T.welt.akt; i++) laufe(T, 1); assert.match(T.welt.blatt?.text || '', /Stehen drauf/, gesagt(T).slice(-200));
  waehle(T, /An Bord gehen/); zu(T); assert.equal(folge(T).karte, YACHT); assert.ok(hatte(T, 'fest'));
  const s0 = T.e.sats; punkt(T, H('buffet-theke')); assert.equal(T.welt.blatt.art, 'karte'); T.welt.bestelle(H('b-languste')); laufe(T, 40); zu(T); assert.equal(T.e.sats, s0, 'das Buffet kostet nichts'); assert.ok(T.S().alben[H('buffetpass')]?.[H('b-languste')], 'gegessen');
  punkt(T, H('kaviardose')); waehle(T, /einstecken/); zu(T); assert.equal(hat(T.S(), H('kaviar')), 1); punkt(T, H('kaviardose')); assert.ok(texte(T).some(t => /einstecken.*\[aus\]/.test(t)), 'heute nur eine'); zu(T);
  punkt(T, H('whirlpool-rand')); assert.equal(T.welt.akt?.id, H('whirlpool')); fertig(T); assert.ok(hatte(T, 'whirlpool'));
  const U = hafen({ zeit: '21:25', rng: () => 0.99 }); punkt(U, H('schlange')); for (let i = 0; i < 400 && U.welt.akt; i++) laufe(U, 1); assert.match(U.welt.blatt?.text || '', /Stehen nicht drauf/); waehle(U, /gehören zu denen/); assert.equal(U.e.versetzt.length, 0, 'ohne Einladung und ohne Glück bleibt man am Steg');
  const V = hafen({ zeit: '14:30' }); lade(V); V.welt.oeffneKarte?.(H('buffet')); geh(V, YACHT, 11.5, 22.5); punkt(V, H('buffet-theke')); V.welt.bestelle(H('b-languste')); laufe(V, 10); assert.ok(!V.S().alben[H('buffetpass')]?.[H('b-languste')], 'Buffet erst zum Fest');
});
