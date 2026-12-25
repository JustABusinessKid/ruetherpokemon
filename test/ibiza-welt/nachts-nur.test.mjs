// Ibiza-Welt, Paket „nachts“, Punkt 5: Was es nur zwischen halb eins und fünf gibt, jeweils mit dem Morgen danach; keine zwei Nächte gleich; keine toten Orte.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WT, REG, ORTE, hat, gilt } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { nacht, punkt, sprich, waehle, laufe, fertig, steht, hatte, zu, N } from './nachts-hilfe.mjs';
import { heuteNacht, mond } from '../../js/ibiza/nachts/nacht.js';

const NUR = N('nur'), morgen = (T, zeit = '09:00') => { T.welt.zu(); T.welt.stelle({ zeit, tag: WT[(T.L().wt + 1) % 7] }); T.welt.takt(16); T.welt.zu(); };
const da = (T, id) => { zu(T, id); const p = REG.punkte.get(id); return gilt(p.wenn, T.welt.kontext({ f: p })); };

test('Leuchtendes Meer bei Neumond: baden, leuchten, am Morgen glüht die Spur durch die Lobby', () => {
  assert.ok(!da(nacht({ m: 4, zeit: '01:00' }), N('leuchtmeer')) && da(nacht({ m: 4, zeit: '01:00' }), N('salzsee')));
  const T = nacht({ m: 0, zeit: '01:00' }); punkt(T, N('leuchtmeer')); waehle(T, /Hineingehen/); fertig(T); assert.ok(hatte(T, NUR, N('o-leuchtmeer')) && T.S().zust[N('leuchtet')]); morgen(T); assert.match(punkt(T, N('glimmspur')).text, /Fußspuren/);
});
test('Vollmond am Salzsee: Mondbad gibt Mondsalz, Doña Carmen kocht damit', () => {
  const T = nacht({ m: 4, zeit: '01:00' }); punkt(T, N('salzsee')); waehle(T, /Mondbad/); fertig(T); assert.equal(hat(T.S(), N('mondsalz')), 1); assert.ok(T.S().zust[N('mondbraun')]);
  for (const zeit of ['09:00', '10:30', '12:30', '14:30', '18:30']) { morgen(T, zeit); if (steht(T, 'entdecken-carmen')) break; } const r = T.S().ruf.personal || 0; sprich(T, 'entdecken-carmen'); waehle(T, /Vom Mond/); assert.ok(T.S().ruf.personal > r);
});
test('Sternbild: jede klare Nacht ein anderes, die Vorhersage trifft am Morgen ein', () => {
  const namen = new Set(); for (let i = 0; i < 12; i++) { const T = nacht({ passt: t => t % 12 === i, zeit: '01:00' }); punkt(T, N('sterne')); namen.add(waehle(T, /Sternbild suchen/).text.split('.')[0]); morgen(T, '06:00'); assert.ok(T.S().buch.some(e => /Sterne hatten recht/.test(e.text ?? e.t ?? JSON.stringify(e))), 'Vorhersage'); } assert.ok(namen.size >= 5, [...namen].join());
});
test('Sand, Buffet, Wasserpilz, Bühne, Minigolf, Auto: am Morgen steht dort, was man nachts getan hat', () => {
  for (const [id, re, danach, text] of [['sand', /NICHT HARKEN/, 'sand-antwort', /Seele/], ['buffet', /Handtuch/, 'buffet-erster', /Eures/], ['handrad', /Aufdrehen/, 'pilz-morgen', /Elf Kinder/], ['buehne', /Auftreten/, 'plakat', /STIMME AUS 3102/], ['dunkelgolf', /Gehör/, 'golftafel', /1 Schlag/], ['auto', /Licht aus/, 'auto-dank', /Urlaub gerettet/]]) {
    const T = nacht({ zeit: '01:30', rng: () => 0 }); T.welt.stelle({ gib: { handtuch: 1 }, flag: { [N('handrad')]: true } }); T.welt.zu(); punkt(T, N(id)); waehle(T, re); if (T.welt.akt) fertig(T); morgen(T); assert.match(punkt(T, N(danach)).text, text, id); }
});
test('Flutlicht weckt zwei Engländer im Schlafanzug, Doppel spielen, morgens grüßt die Insel; Igel, Stimme und Automat merken sich etwas', () => {
  const T = nacht({ zeit: '01:00', rng: () => 0.9 }), S = T.S; assert.equal(steht(T, N('tennisleute')), null); punkt(T, N('schaltkasten')); waehle(T, /Hebel umlegen/); T.welt.zu(); T.vor(2); assert.equal(steht(T, N('tennisleute')).ort, 'tennis-nord'); const r = S().ruf.englaender || 0; sprich(T, N('tennisleute')); waehle(T, /Doppel/); fertig(T); assert.ok(S().ruf.englaender > r);
  T.welt.stelle({ gib: { [N('broetchen')]: 1 } }); sprich(T, N('igel')); waehle(T, /Nachtbrötchen/); assert.equal(S().merk[N('igel')].futter, 1); T.welt.zu(); punkt(T, N('automat-3000')); waehle(T, /Münze/); assert.equal(hat(S(), 'dosenbier'), 2); T.welt.zu(); punkt(T, N('automat-3000')); waehle(T, /rütteln/); T.welt.zu(); assert.match(punkt(T, N('automat-3000')).text, /Außer Betrieb/); assert.match(punkt(T, N('automat-5000')).text, /Außer Betrieb/);
  for (let i = 0; i < 3; i++) { morgen(T, '01:30'); punkt(T, N('stimme')); T.welt.waehle(0); T.welt.zu(); } assert.equal(S().zaehler[N('stimme')], 3); assert.ok(!da(T, N('stimme')), 'abgereist');
});
test('Nachtbus nur 02:15 bis 02:45, setzt am gewünschten Ort ab; Ramona sammelt den Fahrschein', () => {
  assert.ok(!da(nacht({ zeit: '01:00' }), N('bus'))); const T = nacht({ zeit: '02:20', team: ['christian'] }); punkt(T, N('bus')); waehle(T, /Einsteigen/); for (let i = 0; i < 60 && T.welt.akt; i++) laufe(T, 0.5); laufe(T, 1); if (T.welt.blatt?.dann) T.welt.weiter(); laufe(T, 0.5); waehle(T, /Parkplatz Ost/); T.welt.zu(); laufe(T, 0.3); assert.ok(T.welt.kontext().orte.has('parkplatz-ost'));
  for (const zeit of ['09:00', '10:30', '12:30', '16:30']) { morgen(T, zeit); if (steht(T, 'familie-ramona')) break; } sprich(T, 'familie-ramona'); waehle(T, /Linie 0/); assert.equal(hat(T.S(), N('fahrschein')), 0);
});
test('Regennacht: draußen fällt vieles aus, dafür tropft es im White Island; keine zwei von vierzehn Nächten sind gleich', () => {
  const R = nacht({ zeit: '01:00', wetter: 'regen' }); for (const id of ['sand', 'buehne', 'gesperrt', 'dunkelgolf']) assert.ok(!da(R, N(id)), id); assert.match(punkt(R, N('eimer')).text, /Sieben Eimer/); assert.ok(heuteNacht(R.welt.kontext()).length >= 3, 'auch bei Regen etwas');
  const l = new Set(); for (let i = 0; i < 14; i++) { const T = nacht({ passt: t => t % 14 === i, zeit: '00:35' }); l.add([mond(T.L().tag), WT[T.L().wt], heuteNacht(T.welt.kontext()).map(z => z.id)].join()); } assert.equal(l.size, 14);
});
test('Regennacht und stille Ecken: Frösche, Flamingo, Sprenger, Papierboot, Schirm haben alle einen Morgen', () => {
  for (const [id, re, danach, text, wetter] of [['flamingo', /Dirigieren/, 'flamingo-morgen', /Elf Frösche auf elf/, 'regen'], ['flamingo', /An Land/, 'flamingo-morgen', /Mädchen/], ['sprenger', /Theke/, 'sprenger-morgen', /geglänzt/], ['papierboot', /falten/, 'papierboot-da', /Kinderpool/, 'regen'], ['schirm', /Darunter/, 'schirm-morgen', /Wetterfest/, 'regen']]) {
    const T = nacht({ zeit: '01:30', wetter }); punkt(T, N(id)); waehle(T, re); morgen(T, '10:30'); assert.match(punkt(T, N(danach)).text, text, id); T.welt.waehle(0); assert.ok(Object.keys(T.S().einmal).some(e => /^nachts-.*-(morgen|da)$/.test(e)), `${id}: Folge abgeholt`); }
});
// Lücken: Von jedem Ort im Freien ist nachts etwas zu Fuß in zwölf Sekunden da (bei Regen in fünfzehn), nur gezählt, was es nachts gibt: Punkte des Pakets und Figuren
test('Keine toten Ecken: überall draußen ist nachts etwas in der Nähe, auch bei Regen', () => {
  for (const [wetter, weit] of [['schoen', 27], ['regen', 36]]) for (const zeit of ['01:20', '04:00']) {
    const T = nacht({ zeit, tag: 'fr', m: 2, wetter }), W = T.welt.figuren, wo = [...REG.punkte.values()].filter(p => p.paket === 'nachts' && gilt(p.wenn, T.welt.kontext({ f: p }))).map(p => (p.at ? { karte: p.karte || 'out', x: p.at[0], y: p.at[1] } : F.stelleVon(p, ORTE)));
    wo.push(...W.figs.map(f => F.stand(W, f, T.L())).filter(Boolean)); const l = wo.filter(q => q.karte === 'out'), leer = [];
    for (const [id, O] of Object.entries(ORTE)) if (O.map === 'out') { const [a, b, c, d] = O.rect, n = Math.min(...l.map(q => Math.hypot(Math.max(a - q.x, 0, q.x - c), Math.max(b - q.y, 0, q.y - d)))); if (n > weit) leer.push(`${id}: ${Math.round(n)}`); }
    assert.deepEqual(leer, [], `${wetter} ${zeit}`); }
});
