// Ibiza-Welt, Paket „stadtleute“: Die Stadt hat einen Tag. Gezählt wird, wer zu welcher Stunde auf der Karte steht; dazu Siesta, Kontrolle, Kreuzfahrttag.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, ORTE } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import * as K from '../../js/ibiza/kern.js';
import { AUF, offenIn } from '../../js/ibiza/stadtleute/hilfe.js';
import { stadt, zaehle, steht, fig, punkt, laufe, hatte, geh, S, O, SCHIFFSTAG } from './stadtleute-hilfe.mjs';
import { ohneZufall } from './hilfe.mjs';

ohneZufall();
const um = (T, zeit, x = {}) => { T.welt.stelle({ zeit, ...x }); T.welt.takt(16); return zaehle(T); };
const tourist = q => q.def.tags?.includes('stadt-tourist');

test('Tageskurve: früh nur die Frühschicht, vormittags Touristen, Siesta leer, ab 18 Uhr Flanieren, ab 21 Uhr voll, nach eins die Letzten', () => {
  const T = stadt({ zeit: '07:30' }), n = {};
  for (const zeit of ['07:30', '11:30', '15:00', '18:45', '21:45', '02:00', '04:15']) n[zeit] = [um(T, zeit), zaehle(T, tourist)];
  assert.ok(n['07:30'][1] === 0 && n['07:30'][0] >= 15, `07:30 nur Frühschicht und Katzen: ${n['07:30']}`);
  for (const id of ['lieferant#0', 'kehrmaschine', 'baeckerjunge']) { T.welt.stelle({ zeit: '07:30' }); assert.ok(steht(T, S(id)), `${id} ist um halb acht unterwegs`); }
  assert.ok(n['11:30'][1] >= 150, `vormittags Touristen: ${n['11:30']}`);
  assert.ok(n['15:00'][0] < n['11:30'][0] * 0.4, `Siesta: ${n['15:00']} gegen ${n['11:30']}`);
  assert.ok(n['18:45'][0] > n['15:00'][0] * 2.5, `ab 18 Uhr wieder Leute: ${n['18:45']}`);
  assert.ok(n['21:45'][0] > n['11:30'][0] * 1.3 && n['21:45'][0] > n['18:45'][0], `ab 21 Uhr voll: ${n['21:45']} gegen vormittags ${n['11:30']} und abends ${n['18:45']}`);
  assert.ok(n['02:00'][0] > 20 && n['02:00'][0] < n['21:45'][0] * 0.35, `nach eins die Letzten: ${n['02:00']}`);
  assert.ok(n['04:15'][1] === 0, `um vier keiner mehr: ${n['04:15']}`);
  console.log('Figuren des Pakets auf der Karte:', JSON.stringify(n));
});

test('Kreuzfahrttag (hafen-kreuzfahrt): tagsüber doppelt so voll, abends wie immer; Kreuzfahrer mit Aufkleber gibt es nur dann', () => {
  const T = stadt({ zeit: '11:30' }), normal = um(T, '11:30');
  assert.equal(steht(T, S('kreuzfahrer#0')), null, 'ohne Schiff keine Kreuzfahrer');
  const E = REG.ereignisse.get('hafen-kreuzfahrt'); assert.equal(E.paket, 'hafen', 'das echte Ereignis des Pakets hafen'); assert.ok(E.tage.includes(SCHIFFSTAG)); assert.equal(E.um, '09:00'); assert.equal(E.dauer, 480, '9 bis 17 Uhr: so lange laufen die Pläne der Landgänger');
  const voll = um(T, '11:30', { tag: SCHIFFSTAG });
  assert.ok(T.L().ereignisse.includes('hafen-kreuzfahrt'));
  assert.ok(voll >= normal * 1.9, `Kreuzfahrttag ${voll} gegen ${normal}`);
  assert.ok(steht(T, S('kreuzfahrer#0')) && steht(T, S('landgang#5')));
  const abend = um(T, '18:45'); assert.ok(!T.L().ereignisse.includes('hafen-kreuzfahrt') && !zaehle(T, q => q.def.tags.includes('stadt-kreuzfahrer')), 'abends ist das Schiff weg und mit ihm alle Landgänger');
  assert.equal(abend, um(T, '18:45', { tag: 'do' }), 'abends wie immer');
  console.log(`Kreuzfahrttag um 11:30: ${voll} Figuren (sonst ${normal})`);
});

test('Verteilt über die Orte des Plans: Zur vollen Stunde stehen Leute in jedem Viertel, auf Plätzen und in Gassen', () => {
  const T = stadt({ zeit: '21:45' }), W = T.welt.figuren, je = {}, orte = new Set();
  for (const q of W.figs) if (q.def.paket === 'stadtleute') { const p = F.stand(W, q, T.L()); if (p?.karte !== 'stadt') continue; orte.add(p.e.ort); const v = ORTE[p.e.ort]?.tags.find(t => t.startsWith('viertel-')); if (v) je[v] = (je[v] || 0) + 1; }
  assert.ok(orte.size >= 30, `abends an ${orte.size} Orten`);
  for (const v of ['viertel-hafen', 'viertel-marina', 'viertel-penya', 'viertel-west']) assert.ok(je[v] >= 20, `${v}: ${je[v]}`);
  T.welt.stelle({ zeit: '11:30' }); T.welt.takt(16); const tags = new Set();
  for (const q of W.figs) if (q.def.paket === 'stadtleute') { const p = F.stand(W, q, T.L()); if (p?.karte === 'stadt') tags.add(ORTE[p.e.ort]?.tags.find(t => t.startsWith('viertel-'))); }
  for (const v of ['viertel-hafen', 'viertel-marina', 'viertel-tor', 'viertel-oben', 'viertel-west']) assert.ok(tags.has(v), `vormittags jemand in ${v}`);
});

test('Siesta: Ereignis stadtleute-siesta täglich 14 bis 17 Uhr, Schilder an den Ladentüren, Katzen in den Gassen, Kinder als Einzige wach', () => {
  const T = stadt({ zeit: '13:50', ort: 'sa-penya' });
  assert.ok(!T.L().ereignisse.includes(S('siesta')));
  const E = REG.ereignisse.get(S('siesta')); assert.equal(E.um, '14:00'); assert.equal(E.dauer, 180); assert.ok(!E.tage, 'jeden Tag');
  laufe(T, 60, 500); assert.ok(T.L().ereignisse.includes(S('siesta')), T.L().zeit); assert.ok(hatte(T, 'siesta'), 'wer dabei ist, bekommt den Eintrag');
  assert.match(T.e.gesagt.join(' '), /Rollläden/);
  T.welt.stelle({ zeit: '15:00' }); T.welt.takt(16);
  assert.match(steht(T, S('katze#3')).tut, /leeren Gasse/); assert.match(steht(T, S('kinder#0')).tut, /Siesta/);
  const schild = [...REG.punkte.values()].filter(p => p.paket === 'stadtleute' && /-zu-/.test(p.id)); assert.ok(schild.length >= 16, `${schild.length} Schilder`);
  punkt(T, schild[0].id); assert.match(T.e.gesagt.join(' '), /Siesta|Geschlossen|Tancat/);
  T.welt.stelle({ zeit: '17:30' }); T.welt.takt(16); const vorher = T.e.gesagt.length; T.welt.punkt(schild[0].id); assert.equal(T.e.gesagt.length, vorher, 'nach fünf hängt kein Schild mehr');
});

test('Streife: zwei zu Fuß, einer am Hafen, mit den Merkmalen security und polizei; bei der Kontrolle sind die fliegenden Händler weg', () => {
  const T = stadt({ zeit: '11:30', ort: 'kai-west' });
  for (const id of ['streife#0', 'streife#1', 'streife-hafen']) { const f = fig(T, S(id)); assert.ok(f.def.tags.includes('security') && f.def.tags.includes('polizei'), id); assert.ok(steht(T, S(id)), id); }
  assert.match(steht(T, S('streife-hafen')).ort, /kai|obelisk|faehr|fischer/);
  assert.ok([0, 1, 2, 3].every(i => /verkauft/.test(steht(T, S(`haendler#${i}`)).tut)));
  laufe(T, 100, 500); // 20 Urlaubsminuten: Die Kontrolle läuft seit 11:40
  assert.ok(T.L().ereignisse.includes(S('kontrolle')), T.L().zeit); assert.ok(hatte(T, 'pfiff'));
  assert.ok([0, 1, 2, 3].every(i => steht(T, S(`haendler#${i}`)).ort === O('sa-penya')), 'alle Händler in der Gasse'); assert.equal(steht(T, S('streife#0')).ort, O('kai-west'));
  assert.equal(steht(T, S('huetchen')).ort, O('sa-penya'), 'der mit den Bechern auch'); assert.equal(steht(T, S('umfrage')).ort, O('sa-penya'));
  assert.match(steht(T, S('streife-hafen')).ort, /kai|obelisk|faehr|fischer/, 'der am Hafen bleibt am Hafen');
  // Wer sich versteckt, wirbt nicht: kein Ruf nach Kugel, Brille oder Unterschrift, solange die Streife am Kai steht
  for (const id of ['huetchen', 'haendler#0', 'umfrage']) { const p = steht(T, S(id)), laut = new Set(); geh(T, p.x + 1, p.y); for (let i = 0; i < 24; i++) { laufe(T, 0.25); for (const x of T.welt.blasen || []) laut.add(x.text); } assert.ok(T.L().ereignisse.includes(S('kontrolle')), T.L().zeit); assert.doesNotMatch([...laut].join(' '), /Kugel|Dreihundert|hinschauen|Brille\?|Alles echt|Unterschrift/, `${id} wirbt während der Kontrolle`); T.welt.zu(); }
  T.welt.stelle({ zeit: '12:40' }); T.welt.takt(16); assert.ok([0, 1, 2, 3].every(i => /verkauft/.test(steht(T, S(`haendler#${i}`)).tut)), 'danach liegen die Decken wieder');
});

test('Jede Stelle im Plan der Stadtfiguren liegt auf der Karte der Stadt und ist begehbar; nachts geht keiner in einen Hotelflügel', () => {
  const T = stadt({ zeit: '00:45' }), W = T.welt.figuren;
  for (const q of W.figs) if (q.def.paket === 'stadtleute') for (const E of q.plan) if (!E.weg) { assert.equal(E.karte, 'stadt', `${q.id}: ${E.ort}`); assert.ok(W.N.G.stadt.frei(E.zx, E.zy), `${q.id}: ${E.ort} begehbar`); }
});

test('Keiner aus der Stadt steht länger vor einem Lokal oder einer Bar, die zu hat (Öffnungszeiten der Pakete lokale und nachtleben), auch am Kreuzfahrttag', () => {
  assert.ok(Object.keys(AUF).length >= 25, 'Öffnungszeiten aller Lokale und Bars gelesen'); assert.ok(!offenIn(O('bar-09'), 600, 760) && offenIn(O('bar-09'), 1260, 1390) && offenIn(O('lokal-10'), 580, 740) && !offenIn(O('lokal-10'), 1260, 1390));
  const T = stadt({ zeit: '05:40' }), W = T.welt.figuren, zu = {};
  for (const tag of ['di', SCHIFFSTAG]) for (let m = 340; m < 1740; m += 20) {
    T.welt.stelle({ zeit: K.hhmm(m), tag: m < 1440 ? tag : K.WT[(K.WT.indexOf(tag) + 1) % 7] }); const L = T.L(), k = K.kontext(K.neuerStand(), L);
    for (const q of W.figs) { if (q.def.paket !== 'stadtleute' || q.def.tags?.includes('tier') || /lieferant|baeckerjunge/.test(q.def.id)) continue; const p = F.stand(W, q, L); if (!p || p.geht || !/^(stadtbar|lokal)$/.test(ORTE[p.e?.ort]?.kind) || K.offen(p.e.ort, k)) continue; (zu[`${q.def.id} ${p.e.ort} ${tag}`] ||= new Set()).add(K.hhmm(m)); }
  }
  assert.deepEqual(Object.entries(zu).filter(([, s]) => s.size > 2).map(([key, s]) => `${key} ${[...s]}`), []);
  T.welt.stelle({ zeit: '07:20', tag: 'di' }); const frueh = K.kontext(K.neuerStand(), T.L()); assert.ok(W.figs.some(q => { const o = /lieferant/.test(q.def.id) && F.stand(W, q, T.L())?.e?.ort; return o && ORTE[o].kind === 'lokal' && !K.offen(o, frueh); }), 'die Lieferanten bringen ihre Kisten, bevor die Lokale öffnen');
  const rosen = zeit => { T.welt.stelle({ zeit, tag: 'di' }); const q = fig(T, S('rosenmann')); return new Set(q.plan.filter(E => !E.weg && E.von <= T.L().min && /lokal/.test(E.ort)).map(E => E.ort)).size; }; assert.ok(rosen('23:20') >= 4, `der Mann mit den Rosen geht abends durch die Lokale: ${rosen('23:20')}`);
  // abends stehen sie weiter vor den Bars, mittags in den Lokalen: Die Runden sind nicht einfach leer geworden
  const vor = (zeit, art) => { T.welt.stelle({ zeit, tag: 'di' }); let n = 0; for (const q of W.figs) if (q.def.paket === 'stadtleute') { const p = F.stand(W, q, T.L()); if (p && ORTE[p.e?.ort]?.kind === art) n++; } return n; };
  assert.ok(vor('22:30', 'stadtbar') >= 40, `abends vor den Bars: ${vor('22:30', 'stadtbar')}`); assert.ok(vor('11:30', 'lokal') >= 10, `vormittags in den Cafés: ${vor('11:30', 'lokal')}`); assert.equal(vor('11:30', 'stadtbar'), 0, 'vormittags vor keiner Bar');
});
