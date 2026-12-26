// Ibiza-Welt, Paket „hafen“: der ganze Weg durch die Laufzeit. Ankommen am Anleger, Fisch kaufen, Rundfahrt (Wissen), abends die Einladung, anstehen, an Bord,
// Buffet, am Steward vorbei in die Kabine, Tresor, über die Badeleiter weg, aus dem Becken, und die Uhr geht im Hotel an Micha.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, hat } from '../../js/ibiza/index.js';
import { verkaufe, heissWare } from '../../js/ibiza/markt/handel.js';
import { hafen, zu, geh, laufe, steht, sprich, punkt, waehle, stelleZeit, hatte, folge, darfRein, gesagt, H, YACHT } from './hafen-hilfe.mjs';

test('Ein Tag am Hafen: ankommen, Fang, Rundfahrt, Einladung, Fest, Tresor, Flucht durchs Becken, Beute an Micha', () => {
  const T = hafen({ tag: 'do', zeit: '07:15', karte: 'out', x: 60, y: 60, team: ['hildegard', 'christian', 'micha'], rng: () => 0.3 }), S = T.S;
  T.welt.versetze({ ort: 'stadt.anleger' }); assert.equal(folge(T).karte, 'stadt', 'mit dem Boot angekommen');
  assert.ok(REG.pakete.get('hafen').gehoert(T.k()).some(z => /Fang des Tages: Dorade/.test(z.text)), '„Man hört“ sagt, wo es losgeht');
  sprich(T, H('tomeu')); waehle(T, /Dorade kaufen/); zu(T); assert.equal(hat(S(), H('fang')), 1);
  stelleZeit(T, '10:15'); sprich(T, H('baltasar')); waehle(T, /Einsteigen/); waehle(T, /Bullauge/); laufe(T, 6); waehle(T, /Heck/); laufe(T, 6); waehle(T, /Gangway/); laufe(T, 6); waehle(T, /aufs Wasser/); laufe(T, 6); waehle(T, /Aussteigen/); zu(T);
  assert.ok(S().flags[H('w-tresor')] && S().flags[H('w-heck')]);
  stelleZeit(T, '19:10'); assert.ok(!darfRein(T).ok); sprich(T, H('quast')); waehle(T, /Hildegard: Sie sehen dünn aus/); zu(T); assert.ok(darfRein(T).ok);
  stelleZeit(T, '21:10'); punkt(T, H('schlange')); for (let i = 0; i < 400 && T.welt.akt; i++) laufe(T, 1); waehle(T, /An Bord gehen/); zu(T); assert.equal(folge(T).karte, YACHT);
  punkt(T, H('buffet-theke')); T.welt.bestelle(H('b-schnitzel')); laufe(T, 40); zu(T); assert.ok(S().alben[H('buffetpass')]?.[H('b-schnitzel')]);
  stelleZeit(T, '22:05'); assert.equal(steht(T, H('steward')).tut, 'bringt Nachschub nach oben', 'jetzt sieht keiner die Kabinentür');
  geh(T, YACHT, 15.5, 20.5); laufe(T, 4); assert.equal(T.e.versetzt.at(-1).karte, YACHT, 'unbemerkt durch die Tür'); punkt(T, H('tresor')); waehle(T, /Geburtsjahr/); zu(T); assert.equal(hat(S(), H('uhr')), 1);
  punkt(T, H('badeleiter')); waehle(T, /Hinunter und weg/); zu(T); assert.equal(folge(T).karte, 'stadt'); assert.equal(S().in, H('schwimmen')); T.welt.steigAus(); assert.equal(S().in, null, 'an Land');
  assert.ok(S().akte.some(a => /Tresor/.test(a.was))); assert.ok(heissWare(T.k()).includes(H('uhr')), 'heiße Ware in der Tasche');
  T.welt.versetze({ karte: 'out', at: [60, 60] }); folge(T); const s0 = T.e.sats; verkaufe(T.k(), H('uhr')); assert.ok(T.e.sats >= s0 + 1000, `Micha zahlt: ${T.e.sats - s0}`); assert.equal(hat(S(), H('uhr')), 0);
  for (const e of ['fang', 'rundfahrt', 'einladung', 'fest', 'tresor', 'becken']) assert.ok(hatte(T, e), e);
  assert.ok(Object.keys(S().alben[H('album')]).length >= 6); assert.ok(gesagt(T).length > 100);
});
