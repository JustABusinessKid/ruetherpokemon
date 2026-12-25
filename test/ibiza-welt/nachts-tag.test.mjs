// Ibiza-Welt, Paket „nachts“, Punkte 6 und 7: Wecker am Bett, geteilte Nacht, gerädert (Kaffee, Mittagsschlaf, Einnicken am falschen Ort), Licht, Klang, Bild, Hinweise.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, aktivVon } from '../../js/ibiza/index.js';
import { hoertMan } from '../../js/ibiza/wege.js';
import { SCHICHTEN } from '../../js/ibiza/bild/index.js';
import * as Fas from '../../js/ibiza/bild/fassaden.js';
import { nacht, geh, waehle, kann, laufe, fertig, N } from './nachts-hilfe.mjs';
import { fakeG } from './hilfe.mjs';

const GE = N('geraedert'), ist = (T, z, wer = 'christian') => aktivVon(T.S(), wer).includes(z), N2 = T => T.S().pakete.zimmer.nacht;
const bett = x => { const T = nacht({ karte: 'wing-3000', x: 3.5, y: 21.5, ...x }); T.welt.punkt('zimmer-bett'); return T; };
const wachBis = (T, tag = T.L().tag) => { for (let i = 0; i < 120 && T.L().tag === tag; i++) T.vor(4); T.welt.zu(); };

test('Wecker: am Bett auf eins bis vier, die Nacht geht am selben Tag weiter, der Vorschlaf zählt am Morgen', () => {
  const T = bett({ zeit: '20:30' }), tag = T.L().tag; assert.match(waehle(T, /Wecker stellen/).text, /Von halb eins bis fünf ist das ganze Hotel begehbar\. Heute: .*mond/i); waehle(T, /Wecker auf 02:00/); T.welt.takt(16);
  assert.deepEqual([T.L().zeit, T.L().tag, T.L().phase], ['02:00', tag, 'tief']); assert.equal(T.S().flags[N('vorschlaf')], `${tag}:330`); assert.ok(T.e.gesagt.some(t => /Der Wecker klingelt/.test(t))); T.welt.zu(); geh(T, 'out', 60, 60); wachBis(T, tag);
  assert.equal(N2(T).art, 'durch'); assert.ok(N2(T).muede > 0 && N2(T).muede < 30, `fünfeinhalb Stunden Vorschlaf: ${N2(T).muede}`); T.vor(1); assert.ok(!ist(T, GE), 'müde, aber nicht gerädert'); assert.ok(T.S().buch.some(e => /Nacht in zwei Hälften/.test(JSON.stringify(e))) && !T.S().buch.some(e => /Durchgemacht/.test(JSON.stringify(e))));
  const Z = bett({ zeit: '23:30' }); waehle(Z, /Wecker stellen/); waehle(Z, /Wecker auf 03:00/); T.welt.takt(16); Z.welt.zu(); geh(Z, 'wing-3000', 3.5, 21.5); Z.welt.punkt('zimmer-bett'); waehle(Z, /Schlafen bis morgen/); assert.ok(N2(Z).muede < 15, `dreieinhalb plus zweieinhalb Stunden: ${N2(Z).muede}`);
  const S = bett({ zeit: '03:50' }); assert.ok(!kann(S, /Wecker/), 'zu spät für einen Wecker'); assert.ok(kann(S, /Schlafen bis morgen/));
});

test('Gerädert: nach einer durchgemachten Nacht langsamer, mit Bild und Sprüchen; Kaffee hilft, solange er wirkt, Mittagsschlaf für den Rest', () => {
  const T = nacht({ zeit: '22:00' }); wachBis(T); T.vor(2); assert.ok(N2(T).muede >= 40); assert.ok(ist(T, GE)); const Z = REG.zustaende.get(GE); assert.ok(Z.tempo < 1 && Z.sicht.unscharf && Z.sprueche.alle.length >= 3); assert.match(JSON.stringify(T.welt.hud()), /Gerädert/);
  T.welt.tun({ wirkung: { 'gastro-koffein': 60 } }); T.vor(1); assert.ok(!ist(T, GE), 'Kaffee'); T.welt.stelle({ zeit: '12:00', werte: { 'gastro-koffein': 0 } }); T.vor(1); assert.ok(ist(T, GE), 'und wieder');
  geh(T, 'wing-3000', 3.5, 21.5); T.welt.zu(); T.welt.punkt('zimmer-bett'); waehle(T, /Mittagsschlaf/); fertig(T); T.vor(1); assert.ok(!ist(T, GE), 'Mittagsschlaf');
  const A = nacht({ zeit: '09:00' }); A.vor(2); assert.ok(!ist(A, GE), 'wer schläft, ist nicht gerädert');
});

test('Einnicken am falschen Ort: höchstens zweimal am Tag, mit Folge und nie dauerhaft', () => {
  const T = nacht({ zeit: '22:00', rng: () => 0.01 }); wachBis(T); T.welt.stelle({ zeit: '09:00' }); T.vor(1); let n = 0, satz = 0;
  for (const [karte, x, y] of [['lobby-palace', 28, 20], ['lobby-palace', 28, 20], ['lobby-palace', 28, 20]]) { geh(T, karte, x, y); for (let i = 0; i < 12 && T.welt.akt?.id !== N('weggenickt'); i++) { T.welt.zu(); if (T.welt.akt) T.welt.aktKnopf('ab'); T.vor(1); } if (T.welt.akt?.id === N('weggenickt')) { n++; fertig(T); } satz += T.e.gesagt.filter(t => /Stirn auf der Klingel/.test(t)).length ? 1 : 0; }
  assert.equal(n, 2); assert.ok(satz >= 1); assert.equal(T.welt.akt, null, 'nichts hängt');
});

test('Licht: nach halb eins sind die Fassaden fast dunkel, einzelne Fenster gehen an und wieder aus', () => {
  const T = nacht({ zeit: '22:30' }), zahl = zeit => { T.welt.stelle({ zeit }); return Fas.fenster().filter(f => Fas.licht(f, T.L(), T.S())).length; };
  const abend = zahl('22:30'), n = ['00:45', '01:30', '02:15', '03:00', '03:45', '04:30'].map(zahl); assert.ok(n.every(x => x < abend / 3), `${abend} → ${n}`); assert.ok(n.every(x => x > 0) && new Set(n).size > 1, `einzelne: ${n}`);
});

test('Eigene Schicht: Party flackert innen und unter der Hoftür, Boot, Leuchtmeer, Mondbahn, Bus, Flutlicht, Sprenger; am Tag nichts', () => {
  const S = SCHICHTEN.find(x => x.id === 'nachts'), welt = { x0: 0, y0: 0, x1: 224, y1: 224 }, orte = (T, karte = 'out') => S.licht({ L: T.L(), s: T.S(), karte, t: 100 }).map(q => q.slice(0, 2).map(Math.round).join());
  const malt = (T, view) => { let n = 0; const g = fakeG(), r = g.fillRect; g.fillRect = (...a) => { assert.ok(a.every(Number.isFinite), a.join()); n++; r?.apply(g, a); }; S.boden(g, { L: T.L(), s: T.S(), karte: 'out', t: 100, TILE: 32, view, W: T.welt.figuren }); return n; };
  const P = nacht({ tag: 'mi', m: 2, zeit: '01:30' }); assert.ok(orte(P).includes('67,41') && orte(P, 'personal').length >= 2); assert.ok(!orte(nacht({ tag: 'fr', m: 2, zeit: '01:30' })).includes('67,41'));
  P.welt.tun({ wirkung: { loese: N('flutlicht') } }); P.welt.takt(16); P.vor(1); assert.ok(orte(P).length >= 5, 'Flutlicht'); assert.ok(orte(nacht({ zeit: '02:20', m: 2 })).includes('131,107'), 'Bus');
  const still = malt(nacht({ tag: 'fr', m: 2, zeit: '01:30' }), welt), dunkel = malt(nacht({ tag: 'mi', m: 0, zeit: '01:30' }), welt), voll = malt(nacht({ tag: 'mi', m: 4, zeit: '01:30' }), welt), boot = malt(nacht({ tag: 'di', m: 2, zeit: '02:00' }), welt), tags = nacht({ zeit: '12:00' });
  assert.ok(still > 0 && dunkel > still + 100 && voll > still + 20 && boot > still, JSON.stringify([still, dunkel, voll, boot])); assert.equal(malt(tags, welt), 0); assert.deepEqual(orte(tags), []);
});

test('Hinweise: Tagesprogramm sagt den ganzen Tag, dass die Nacht begehbar ist, abends was los ist; stille Ereignisse sagen sich nicht durch', () => {
  const g = zeit => REG.pakete.get('nachts').gehoert(nacht({ zeit, tag: 'mi' }).welt.kontext()); assert.equal(g('10:00').length, 0); assert.ok(g('21:00').length >= 3);
  const T = nacht({ zeit: '10:00', tag: 'mi' }); T.welt.heute(); const z = T.welt.blatt.punkte.find(p => p.id === N('offen')); assert.deepEqual([z.von, z.bis], ['00:30', '05:00']); assert.match(z.name, /begehbar.*Wecker/); assert.equal(z.ort, 'lobby-palace.eingang', 'wo: am Ereignis'); assert.equal(T.welt.blatt.punkte.filter(p => /^nachts-/.test(p.id)).length, 1, 'Boot und Party stehen nicht im Programm');
  assert.equal(hoertMan({ id: 'x', still: true }, T.L(), 'out', { x: 1, y: 1 }), false); assert.equal(hoertMan({ id: 'x' }, T.L(), 'out', { x: 1, y: 1 }), true);
  for (const E of REG.ereignisse.values()) if (E.paket === 'nachts') assert.ok(E.still, E.id);
});

test('Klang: Nachts klingen Garten, Pool und Strand anders als am Abend', () => {
  const hoert = (zeit, x, y) => { const T = nacht({ zeit, x, y, tag: 'fr' }); laufe(T, 1); return JSON.stringify(T.welt.kulisse); }; for (const [x, y] of [[40, 186], [82, 121], [60, 100]]) assert.notEqual(hoert('23:00', x, y), hoert('02:00', x, y), `${x},${y}`);
});
