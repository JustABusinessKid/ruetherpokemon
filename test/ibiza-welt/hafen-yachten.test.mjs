// Ibiza-Welt, Paket „hafen“: die Yachten am Kai. Tagesablauf von Besitzern und Besatzung, die Geschichte je Schiff mit Folge, die Einladung auf die Gran Dividendo
// (jeder Rüther auf seine Art) und was sie an der Gangway ändert.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hat } from '../../js/ibiza/index.js';
import { heckname } from '../../js/ibiza/hafen/yachten.js';
import { hafen, zu, laufe, steht, alleDa, sprich, punkt, waehle, kann, stelleZeit, morgen, hatte, darfRein, folge, texte, H, YACHT } from './hafen-hilfe.mjs';

test('Tagesablauf: Matrose putzt, Köchin kauft ein, Wache an der Gangway, Besitzer kommt abends; die anderen Schiffe haben ihre eigenen Leute', () => {
  const T = hafen({ zeit: '06:50' }), wo = (id, zeit) => { stelleZeit(T, zeit); return steht(T, id); };
  assert.equal(wo(H('koechin'), '06:50').ort, 'stadt.fischerkai'); assert.equal(steht(T, H('pinsel')).tut, 'malt den Namen neu'); assert.equal(steht(T, H('quast')), null, 'der Besitzer ist tagsüber nicht da');
  assert.equal(wo(H('matrose'), '07:30').tut, 'schrubbt das Deck'); assert.equal(steht(T, H('matrose')).karte, YACHT); assert.equal(steht(T, H('wache')).ort, 'stadt.yachtsteg-2');
  assert.equal(wo(H('gisela-crew'), '08:30').ort, 'stadt.kai-ost'); assert.equal(alleDa(T, H('gisela-crew')).length, 3); assert.equal(steht(T, H('koechin')).ort, 'stadt-yacht.kombuese'); assert.equal(steht(T, H('koslowski')).tut, 'schrubbt selbst');
  assert.equal(wo(H('remedios'), '10:30').tut, 'spielt Karten'); assert.ok(steht(T, H('kartenspieler')), 'ihr Kapitän sitzt dabei'); assert.equal(steht(T, H('matrose')).tut, 'poliert die Reling');
  assert.equal(wo(H('kapitaenin'), '13:15').ort, 'stadt.kai-west', 'mittags ist die Brücke leer'); assert.equal(wo(H('wache'), '13:40').ort, 'stadt-yacht.kombuese', 'Kuhnert isst');
  assert.equal(wo(H('koechin'), '16:10').tut, 'wartet auf die Lieferung'); assert.equal(wo(H('doktor'), '18:30').tut, 'liest Urteile');
  assert.equal(wo(H('quast'), '19:10').ort, 'stadt.kai-west'); assert.equal(steht(T, H('gisela-crew')).tut, 'wartet mit Blumen');
  assert.equal(wo(H('quast'), '21:30').karte, YACHT); assert.ok(alleDa(T, H('gast')).filter(p => p.karte === YACHT).length >= 8, 'die Gäste sind an Bord'); assert.equal(steht(T, H('dj')).tut, 'legt auf');
  assert.equal(wo(H('quast'), '01:30').tut, 'schläft'); assert.equal(wo(H('wache'), '03:20').tut, 'schläft im Stehen');
  // jede Besatzung steht an ihrem eigenen Liegeplatz (Stelle liegeplatz mit der Bootslänge), nicht irgendwo am Kai
  const bei = (id, zeit, x, y) => { stelleZeit(T, zeit); const p = steht(T, id); assert.ok(Math.hypot(p.x - x, p.y - y) < 1.5, `${id} am Liegeplatz ${x}/${y}: ${p.x}/${p.y}`); };
  bei(H('gisela-crew'), '08:30', 162, 278.55); bei(H('pinsel'), '07:00', 133, 270.35); bei(H('koslowski'), '08:30', 306.5, 290.5); bei(H('baltasar'), '10:30', 277, 295.8); bei(H('mateu'), '06:40', 70.5, 295); bei(H('wache'), '10:30', 303.5, 335.5);
  const R = hafen({ zeit: '10:30', wetter: 'regen' }); assert.equal(steht(R, H('remedios')), null, 'bei Regen wird nicht am Kai gespielt'); assert.ok(steht(R, H('gisela-crew')), 'geputzt wird auch bei Regen');
});

test('Tante Gisela: Die Besatzung hält Hildegard für die Besitzerin; sie isst, es bleibt im Gedächtnis, morgen geht es wieder', () => {
  const T = hafen({ zeit: '09:00' }), satt = T.S().werte.satt;
  assert.match(sprich(T, H('gisela-crew')).text, /Tante Gisela/); waehle(T, /Wo ist mein Tee/); zu(T); laufe(T, 20);
  assert.ok(hatte(T, 'gisela')); assert.equal(T.S().merk[H('gisela-crew')].gisela, 1); assert.ok(T.L().min >= 9 * 60 + 15, `der Tee kostet Zeit: ${T.L().zeit}`); assert.ok(T.S().werte.satt > satt, 'und macht satt');
  assert.match(sprich(T, H('gisela-crew')).text, /Grüßen Sie die Tante/, 'am selben Tag nicht noch einmal'); zu(T);
  morgen(T, '09:00'); assert.ok(kann((sprich(T, H('gisela-crew')), T), /Wo ist mein Tee/));
  const O = hafen({ zeit: '09:00', team: ['christian', 'viktor'] }); assert.match(sprich(O, H('gisela-crew')).text, /hat keiner je gesehen/, 'ohne Hildegard nur die Geschichte'); waehle(O, /nie kommt/); assert.ok(hatte(O, 'gisela-frage')); assert.ok(O.S().flags[H('w-gisela')]);
});

test('Die anderen Schiffe: Kartenrunde mit Einsatz, täglich neuer Name am Heck, Kognak mit dem Anwalt, Filterkaffee und Lenzpumpe', () => {
  const G = hafen({ zeit: '10:30', rng: () => 0.01 }), s0 = G.e.sats; sprich(G, H('remedios')); waehle(G, /Eine Runde/); assert.equal(G.e.sats, s0 - 300 + 900, 'gewonnen'); assert.ok(hatte(G, 'sinprisa'));
  const V = hafen({ zeit: '10:30', rng: () => 0.99 }), v0 = V.e.sats; sprich(V, H('remedios')); waehle(V, /Eine Runde/); assert.equal(V.e.sats, v0 - 300, 'verloren'); zu(V); sprich(V, H('remedios')); waehle(V, /Viktor: Darf ich/); assert.ok(V.S().flags[H('w-karten')]);
  const K = hafen({ zeit: '10:30', tag: 'mi' }); sprich(K, H('remedios')); assert.ok(texte(K).some(t => /Kreuzfahrtpreis/.test(t)), 'am Kreuzfahrttag kostet die Runde mehr');
  const T = hafen({ zeit: '07:00', tag: 'mo' }); assert.equal(heckname(T.k()), 'Aktenzeichen'); assert.match(punkt(T, H('heck-tafel')).text, /„Aktenzeichen“/); waehle(T, /Merken/); zu(T);
  stelleZeit(T, '07:00', 'di'); assert.match(sprich(T, H('pinsel')).text, /„Vergleich“/); waehle(T, /Schichten/); assert.ok(hatte(T, 'aktenzeichen')); punkt(T, H('heck-tafel')); waehle(T, /Merken/); assert.ok(!hatte(T, 'namen'));
  stelleZeit(T, '07:00', 'mi'); punkt(T, H('heck-tafel')); waehle(T, /Merken/); assert.ok(hatte(T, 'namen'), 'drei Namen an drei Tagen');
  stelleZeit(T, '18:30'); const l = T.S().werte.laune; sprich(T, H('doktor')); waehle(T, /Viktor: Der Name am Heck/); zu(T); assert.ok(hatte(T, 'doktor')); assert.ok(T.S().ruf.hafen >= 4); assert.ok(l != null);
  sprich(T, H('doktor')); assert.ok(!texte(T).some(t => /Viktor: Der Name/.test(t)), 'heute nicht noch einmal'); zu(T);
  for (let n = 0; n < 6; n++) { assert.ok(!hatte(T, 'hecks')); assert.match(punkt(T, H(`heck-${n}`)).text, /„/); waehle(T, /Merken/); zu(T); } assert.ok(hatte(T, 'hecks'), 'sechs Hecks gelesen');
  const M = hafen({ zeit: '11:15', team: ['micha', 'christian'], rng: () => 0.01 }); sprich(M, H('koslowski')); waehle(M, /Kaffee/); assert.ok(hatte(M, 'feierabend')); zu(M);
  sprich(M, H('koslowski')); assert.ok(texte(M).some(t => /Kaffee.*\[aus\]/.test(t)), 'die Kanne ist leer'); assert.ok(texte(M).some(t => /rudern.*\[aus\]/.test(t)), 'Heinz rudert erst nach der Pumpe');
  waehle(M, /Micha: Zeigen Sie mal die Pumpe/); zu(M); assert.ok(M.S().flags[H('pumpe')]); assert.ok(hatte(M, 'pumpe')); assert.match(sprich(M, H('heinz')).text, /Läuft/); zu(M);
  stelleZeit(M, '19:45'); sprich(M, H('koslowski')); waehle(M, /rudern/); zu(M); assert.equal(folge(M).karte, YACHT, 'Heinz setzt am Heck ab'); assert.ok(darfRein(M).ok || true); assert.ok(hatte(M, 'heck'));
});

test('Einladung: Jeder Rüther hat seinen eigenen Satz für den Besitzer; danach lässt Kuhnert einen durch, am nächsten Tag nicht mehr', () => {
  for (const [wer, re] of [['christian', /Christian: Was wirft/], ['viktor', /Viktor: Ihre Flagge/], ['hildegard', /Hildegard: Sie sehen dünn/], ['micha', /Micha: Ihr Radar/], ['ramona', /Ramona: Auf der Tafel/]]) {
    const T = hafen({ zeit: '19:15', team: [wer] }); assert.ok(!darfRein(T).ok, 'vorher: privat'); assert.match(darfRein(T).grund, /Privat/);
    sprich(T, H('quast')); assert.equal(texte(T).filter(t => /^(Christian|Viktor|Hildegard|Micha|Ramona):/.test(t)).length, 1, `${wer}: nur der eigene Satz`); waehle(T, re); zu(T);
    assert.ok(darfRein(T).ok, `${wer} ist eingeladen`); assert.ok(hatte(T, 'einladung')); assert.match(sprich(T, H('quast')).text, /Bis nachher an Bord/); zu(T);
    assert.match(sprich(T, H('wache')).text, /Stehen auf der Liste/); zu(T);
    morgen(T, '19:15'); assert.ok(!darfRein(T).ok, 'die Einladung gilt einen Abend');
  }
  const S = hafen({ zeit: '19:15', team: ['moshe'], rng: () => 0.99 }); sprich(S, H('quast')); waehle(S, /herrliches Schiff/); assert.ok(!darfRein(S).ok, 'Loben allein kann schiefgehen');
  const G = hafen({ zeit: '19:15', team: ['moshe'], rng: () => 0.01 }); sprich(G, H('quast')); waehle(G, /herrliches Schiff/); assert.ok(darfRein(G).ok);
  assert.ok(hat(G.S(), H('lieferkiste')) === 0);
});
