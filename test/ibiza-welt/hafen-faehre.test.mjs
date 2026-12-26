// Ibiza-Welt, Paket „hafen“: Fährterminal (Fahrplan als Ereignis, Schalter, Tafel, Wartende; mitfahren geht nie), Hafenrundfahrt (40 Minuten, Wissen über die
// Yachten) und Kreuzfahrttag (hafen-kreuzfahrt: mittwochs und samstags 09:00 bis 17:00, die Stadt ist voll, Preise steigen, Führungen im Akkord).
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, WT } from '../../js/ibiza/index.js';
import { FAHRPLAN, LIEGEZEIT, GRUND } from '../../js/ibiza/hafen/faehre.js';
import bild, { faehreDa, blinkt } from '../../js/ibiza/hafen/bild.js';
import { fakeG } from './hilfe.mjs';
import { hafen, zu, geh, laufe, steht, alleDa, sprich, punkt, waehle, kann, stelleZeit, hatte, texte, gesagt, H } from './hafen-hilfe.mjs';

test('Fähre: legt fünfmal am Tag an und nach 25 Minuten ab; Leute steigen aus, die Bildschicht zeigt das Schiff, wer am Terminal steht, sieht es', () => {
  const T = hafen({ zeit: '08:00', x: 227.5, y: 320.5 }); assert.equal(FAHRPLAN.length, 5); assert.equal(alleDa(T, H('passagiere')).length, 0); assert.equal(faehreDa(T.L()), 0);
  for (const z of FAHRPLAN) { const [h, m] = z.split(':').map(Number), mitte = `${String(h + Math.floor((m + 10) / 60)).padStart(2, '0')}:${String((m + 10) % 60).padStart(2, '0')}`;
    stelleZeit(T, mitte); assert.ok(T.L().ereignisse.includes(H('faehre')), `${z}: Fähre da`); assert.equal(faehreDa(T.L()), 1); assert.ok(alleDa(T, H('passagiere')).length >= 6, 'Leute steigen aus'); }
  stelleZeit(T, '09:10'); assert.ok(!T.L().ereignisse.includes(H('faehre'))); assert.equal(alleDa(T, H('passagiere')).length, 0, 'abgelegt, alle fort'); assert.equal(LIEGEZEIT, 25);
  stelleZeit(T, '11:28'); T.vor(3); assert.ok(hatte(T, 'faehre'), 'beim Anlegen dabei gewesen'); assert.match(gesagt(T), /Niemand steigt ein/); assert.ok(T.e.toene.length, 'das Horn der Fähre');
  const g = fakeG(), c = { L: T.L(), TILE: 32, view: { x0: 200, y0: 340, x1: 250, y1: 380 }, t: 1000 }; let n = 0; g.fillRect = () => { n++; }; bild.boden(g, c); assert.ok(n > 10, 'die Fähre wird gemalt'); assert.ok(bild.karten.includes('stadt'));
  assert.ok(blinkt(100) && !blinkt(600) && blinkt(3500), 'Leuchtfeuer: kurz, Pause, lang'); stelleZeit(T, '23:00'); assert.ok(bild.licht({ L: T.L(), t: 100 }).length >= 1, 'nachts leuchtet das Leuchtfeuer');
});

test('Schalter: ausgebucht, an jedem Wochentag aus einem anderen Grund; wer alle sieben kennt, hat den Eintrag, aber nie ein Ticket; Tafel und Wartende', () => {
  assert.equal(new Set(Object.values(GRUND)).size, 7);
  const T = hafen({ zeit: '10:00', tag: 'mo', team: ['ramona', 'viktor', 'christian'] });
  assert.ok(alleDa(T, H('wartende')).length >= 6, 'die Halle ist voll'); assert.match(punkt(T, H('anzeige')).text, /AUSGEBUCHT.*Nächste Ankunft 11:30/s); zu(T);
  for (const tag of WT) { stelleZeit(T, '10:00', tag); const b = sprich(T, H('schalter')); assert.ok(b.text.includes(GRUND[tag]), tag); assert.ok(!texte(T).some(t => /Ticket|kaufen|buchen/i.test(t)), 'es gibt keine Option, die ein Ticket verkauft'); if (tag === 'so') assert.ok(hatte(T, 'gruende')); else assert.ok(!hatte(T, 'gruende')); zu(T); }
  assert.ok(hatte(T, 'ausgebucht')); sprich(T, H('schalter')); waehle(T, /Ramona rechnet nach/); assert.ok(hatte(T, 'nachgerechnet')); zu(T);
  stelleZeit(T, '11:35'); assert.match(punkt(T, H('anzeige')).text, /liegt am Pierkopf, bis 11:55/); zu(T); stelleZeit(T, '21:00'); assert.match(punkt(T, H('anzeige')).text, /Heute legt keine mehr an/);
});

test('Hafenrundfahrt: 600 Sats, vier Etappen zu zehn Minuten, der Kapitän erklärt falsch; wohin man schaut, das weiß man danach (Tresor, Heck, Wache)', () => {
  const T = hafen({ zeit: '10:30', team: ['viktor', 'christian'] }), s0 = T.e.sats, m0 = T.L().min; assert.equal(steht(T, H('baltasar')).ort, 'stadt.kai-west');
  sprich(T, H('baltasar')); waehle(T, /Einsteigen/); assert.equal(T.e.sats, s0 - 600); assert.match(T.welt.blatt.text, /Wohin schaut ihr/);
  const falsch = [T.welt.blatt.text]; waehle(T, /Bullauge/); laufe(T, 6); falsch.push(T.welt.blatt.text); waehle(T, /Heck/); laufe(T, 6); falsch.push(T.welt.blatt.text); waehle(T, /Gangway/); laufe(T, 6); falsch.push(T.welt.blatt.text); waehle(T, /Ostkai/); laufe(T, 6);
  assert.equal(new Set(falsch).size, 4, 'vier verschiedene falsche Erklärungen'); assert.match(T.welt.blatt.text, /endet unsere Fahrt/); waehle(T, /Viktor: Das steht in keinem Gesetz/); zu(T); laufe(T, 6);
  for (const w of ['tresor', 'heck', 'wache', 'gisela', 'aktenzeichen']) assert.ok(T.S().flags[H(`w-${w}`)], `Wissen: ${w}`);
  assert.ok(hatte(T, 'rundfahrt')); assert.ok(T.L().min - m0 >= 38, `40 Urlaubsminuten: ${T.L().min - m0}`); assert.equal(T.S().merk[H('baltasar')].fahrten, 1);
  assert.match(sprich(T, H('baltasar')).text, /Heute erzähle ich es anders/); zu(T);
  const K = hafen({ zeit: '10:30', tag: 'sa' }), k0 = K.e.sats; sprich(K, H('baltasar')); waehle(K, /Einsteigen \(Kreuzfahrtpreis\)/); assert.equal(K.e.sats, k0 - 900, 'am Kreuzfahrttag teurer');
  const R = hafen({ zeit: '10:30', wetter: 'regen' }); assert.equal(steht(R, H('baltasar')), null, 'bei Regen fährt er nicht');
});

test('Kreuzfahrttag: nur mittwochs und samstags von neun bis fünf; dreißig Leute mit demselben Hut in der Stadt, Führungen im Akkord, der Bug am Pier', () => {
  const E = REG.ereignisse.get(H('kreuzfahrt')); assert.deepEqual(E.tage, ['mi', 'sa']); assert.equal(E.um, '09:00'); assert.equal(E.dauer, 480);
  for (const tag of WT) { const T = hafen({ zeit: '11:00', tag }), da = T.L().ereignisse.includes(H('kreuzfahrt')); assert.equal(da, ['mi', 'sa'].includes(tag), tag); assert.equal(alleDa(T, H('kreuzfahrer')).length >= 25, da, `${tag}: Kreuzfahrer`); assert.equal(!!steht(T, H('fuehrung')), da); }
  const T = hafen({ zeit: '11:00', tag: 'mi', team: ['hildegard', 'christian'] }), orte = new Set(alleDa(T, H('kreuzfahrer')).map(p => p.e?.ort || `${Math.round(p.x / 40)}`)); assert.ok(alleDa(T, H('kreuzfahrer')).every(p => p.karte === 'stadt'));
  assert.ok(REG.pakete.get('hafen').gehoert(T.k()).some(z => /Kreuzfahrtschiff/.test(z.text)), 'steht unter „Man hört“'); assert.ok(orte.size >= 1);
  const s0 = T.e.sats, m0 = T.L().min; sprich(T, H('fuehrung')); waehle(T, /Mitlaufen/); zu(T); laufe(T, 8); assert.equal(T.e.sats, s0 - 450); assert.ok(hatte(T, 'akkord')); assert.ok(T.L().min - m0 >= 11, 'zwölf Minuten');
  assert.match(punkt(T, H('bug')).text, /Hochhaus/); waehle(T, /Christian schätzt/); assert.ok(hatte(T, 'bug')); zu(T);
  const g = fakeG(); let n = 0; g.fillRect = () => { n++; }; bild.boden(g, { L: T.L(), TILE: 32, view: { x0: 180, y0: 320, x1: 230, y1: 360 }, t: 0 }); assert.ok(n > 20, 'der Bug wird gemalt');
  stelleZeit(T, '17:10'); assert.ok(!T.L().ereignisse.includes(H('kreuzfahrt'))); assert.equal(alleDa(T, H('kreuzfahrer')).length, 0, 'um fünf sind alle wieder an Bord');
  const H0 = hafen({ zeit: '11:00', tag: 'mi', karte: 'out', x: 60, y: 60 }); assert.equal(REG.pakete.get('hafen').gehoert(H0.k()).length, 1, 'im Hotel hört man nur vom Kreuzfahrtschiff');
});
