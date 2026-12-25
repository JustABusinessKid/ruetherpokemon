// Haut mit Gedächtnis (js/ibiza/strand/haut.js): Schatten schützt jeden dort, wo er steht; Bräune, Abdruck, vergessene Stelle und Schuppen; eine Creme für alle.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, fakeG } from './hilfe.mjs';
import * as K from '../../js/ibiza/index.js';
import { schattenVon, streifen, cremen, maleHaut } from '../../js/ibiza/strand/haut.js';

const BAUM = [127.5, 139.5], SAND = [108.5, 181]; // unter den Olivenbäumen des Baumplatzes · freier Strand
const welt = (x = {}, wo = SAND, n = 1) => { const T = testWelt({ team: ['christian'], ...x }); T.v = T.view('out', ...wo, n); T.welt.stelle({ zeit: '12:00', tag: 'di', wetter: 'schoen' }); T.S = () => T.welt.stand; frisch(T); return T; };
const frisch = T => { T.S().pakete.strand = { haut: {} }; T.S().zust = {}; T.S().zustVon = {}; for (const p of Object.values(T.S().leib)) Object.assign(p.werte, { sonne: 10, nass: 0, 'strand-braun': 0 }); T.welt.takt(16); T.vor(1); T.e.gesagt.length = 0; }; // das Vorspulen zur Mittagszeit zählt nicht mit
const minuten = (T, n) => { for (let i = 0; i < n; i++) T.vor(1); };
const hat = (T, z, wer = 'christian') => K.aktivVon(T.S(), wer).includes(z), wert = (T, g, wer = 'christian') => K.leibVon(T.S(), wer).werte[g];

test('Schatten: Bäume und Vordächer immer, Schirme nur offen; jeder verbrennt nur dort, wo er selbst steht', () => {
  const L = { min: 840, wetter: { schoen: true }, wind: { st: 0 } }, [x, y] = K.stellen('pool-palace', 'schirm')[0];
  assert.equal(schattenVon(L, ...BAUM), 'dach'); assert.equal(schattenVon(L, ...SAND), '');
  for (const [a, b] of K.stellen('bossa', 'theke')) assert.equal(schattenVon(L, a, b), 'dach', 'Hocker an der Poolbar');
  assert.equal(schattenVon(L, x, y), 'schirm');
  for (const zu of [{ min: 1200 }, { wetter: { regen: true } }, { wind: { st: 3 } }]) assert.equal(schattenVon({ ...L, ...zu }, x, y), '', JSON.stringify(zu));
  const T = welt({ team: ['christian', 'viktor'] }, SAND, 2), [a, b] = T.v.st.units; [b.x, b.y] = BAUM;
  const vor = ['christian', 'viktor'].map(p => wert(T, 'sonne', p)); minuten(T, 40);
  assert.ok(wert(T, 'sonne') > vor[0] + 8 && wert(T, 'sonne', 'viktor') <= vor[1], `${wert(T, 'sonne')} in der Sonne, ${wert(T, 'sonne', 'viktor')} im Schatten`);
  assert.ok(T.welt.kontext().schatten('viktor') && !T.welt.kontext().schatten('christian')); void a;
});

test('Bräune bleibt über Nacht und Tage ohne Spiel, schützt etwas, verblasst je Woche; nach einem Brand pellt es sich am zweiten und dritten Tag', () => {
  const T = welt(), k = () => T.welt.kontext(), zu = d => { const v = wert(T, 'sonne'); K.wirke({ sonne: d }, k()); return wert(T, 'sonne') - v; };
  const blass = zu(20); minuten(T, 1); assert.ok(wert(T, 'strand-braun') >= 10);
  K.wirke({ sonne: 60 }, k()); minuten(T, 2); assert.ok(hat(T, 'sonnenbrand') && hat(T, 'strand-getoent'), 'rot und getönt');
  const s = T.S(), braun = wert(T, 'strand-braun'), tag = T.welt.lage.tag, schuppig = d => K.gilt(K.REG.zustaende.get('strand-schuppig').wenn, { ...k(), l: { ...T.welt.lage, tag: tag + d } });
  assert.deepEqual([0, 1, 2, 3, 4].map(schuppig), [false, false, true, true, false]);
  const e0 = s.werte.erholung; K.tageswechsel(s, k(), 1); const mit = s.werte.erholung; s.werte.erholung = e0; s.werte.sonne = 0; K.tageswechsel(s, k(), 1); assert.ok(mit < s.werte.erholung - 10, 'mit Brand schläft man schlechter');
  K.tageswechsel(s, k(), 5); assert.equal(wert(T, 'strand-braun'), braun, 'bleibt'); assert.equal(wert(T, 'sonne'), 10);
  s.leib.christian.werte['strand-braun'] = 60; s.werte.sonne = 0; assert.ok(zu(20) < blass, 'Bräune schützt');
  s.pakete.strand.haut.christian.w -= 7; minuten(T, 1); assert.ok(Math.abs(wert(T, 'strand-braun') - 36) < 3, 'neue Woche: verblasst');
});

test('Abdruck: was in der Sonne auf der Nase saß, sieht man erst, wenn es ab ist, und nächste Woche nicht mehr', () => {
  const T = welt(), brille = [...K.REG.dinge].find(([, D]) => D.platz === 'augen')[0];
  T.welt.stelle({ gib: { [brille]: 1 } }); T.welt.benutze(brille); K.wirke({ sonne: 40 }, T.welt.kontext()); minuten(T, 1);
  assert.deepEqual(streifen(T.S(), 'christian'), [], 'die Brille sitzt noch drauf'); T.welt.benutze(brille); minuten(T, 1);
  assert.deepEqual(streifen(T.S(), 'christian'), ['augen']); assert.ok(hat(T, 'strand-abdruck'));
  const farben = [], g = { set fillStyle(c) { farben.push(c); }, fillRect() {} }; maleHaut(g, T.S(), { id: 'christian' }); assert.ok(farben.some(c => c.startsWith('rgba(255,238,218')), 'an der Figur zu sehen');
  const alt = JSON.parse(JSON.stringify(T.S())); assert.deepEqual(streifen(K.cleanStand(alt), 'christian'), ['augen'], 'steht im Spielstand');
  T.S().pakete.strand.haut.christian.w -= 7; minuten(T, 1); assert.deepEqual(streifen(T.S(), 'christian'), []);
  maleHaut(fakeG(), T.S(), { id: 'neu' }); // auch für jemanden ohne Gedächtnis
});

test('Eine Creme: alte Spielstände, allein bleibt eine Stelle frei, Wasser wäscht sie mit Hinweis ab, After-Sun nimmt Brand und Fleck die Folgen', () => {
  const T = welt(), k = () => T.welt.kontext(), bis = T.welt.lage.ms + 9e5;
  const alt = K.cleanStand({ zust: { 'zimmer-eingecremt': bis, 'gaeste-eingecremt': 5 }, zustVon: { 'zimmer-eingecremt': { christian: bis } } });
  assert.equal(alt.zust['strand-eingecremt'], bis); assert.equal(alt.zustVon['strand-eingecremt'].christian, bis);
  for (const id of ['liegen', 'gaeste', 'zimmer']) assert.ok(!K.REG.zustaende.has(`${id}-eingecremt`));
  T.welt.stelle({ gib: { 'zimmer-sonnencreme': 1, 'zimmer-aftersun': 1 } }); T.welt.benutze('zimmer-sonnencreme'); assert.ok(T.e.gesagt.some(t => /Irgendwo fehlt/.test(t)), T.e.gesagt.join('|')); minuten(T, 1);
  K.wirke({ sonne: 40 }, k()); minuten(T, 2); assert.ok(wert(T, 'sonne') < 30 && hat(T, 'strand-fleck'), `geschützt, bis auf eine Stelle: ${wert(T, 'sonne')} ${JSON.stringify(T.S().pakete.strand)}`);
  T.e.gesagt.length = 0; K.wirke({ nass: 100 }, k()); minuten(T, 2); assert.ok(!hat(T, 'strand-eingecremt') && T.e.gesagt.some(t => /abgewaschen/.test(t)), T.e.gesagt.join('|'));
  K.wirke(cremen, k()); minuten(T, 5); assert.ok(hat(T, 'strand-eingecremt'), 'nass nachgecremt hält');
  T.S().pakete.strand.haut.christian.b = T.welt.lage.tag; T.welt.benutze('zimmer-aftersun'); minuten(T, 1);
  assert.ok(!hat(T, 'strand-fleck') && T.S().pakete.strand.haut.christian.b == null);
  const Z = welt({ team: ['christian', 'viktor'] }, SAND, 2); K.wirke(cremen, Z.welt.kontext()); minuten(Z, 1); K.wirke({ sonne: 60 }, Z.welt.kontext()); minuten(Z, 1); assert.ok(!hat(Z, 'strand-fleck') && !hat(Z, 'strand-fleck', 'viktor'), 'zu zweit fehlt nichts');
});

test('Hildegard cremt einmal am Tag ungefragt nach, wenn einem neben ihr die Creme ausgeht', () => {
  const T = welt({ team: ['christian', 'hildegard'] }, SAND, 2), k = () => ({ ...T.welt.kontext(), fuer: ['christian'] }), baden = () => { T.e.gesagt.length = 0; K.wirke({ zustand: 'strand-eingecremt' }, k()); minuten(T, 1); K.wirke({ nass: 100 }, k()); minuten(T, 3); };
  baden(); assert.ok(hat(T, 'strand-eingecremt') && !hat(T, 'strand-eingecremt', 'hildegard') && T.e.gesagt.some(t => /^Hildegard cremt Christian nach/.test(t)), T.e.gesagt.join('|'));
  minuten(T, 80); baden(); assert.ok(!hat(T, 'strand-eingecremt') && T.e.gesagt.some(t => /^Christian: Das Wasser/.test(t)), `nur einmal: ${T.e.gesagt.join('|')}`);
});
