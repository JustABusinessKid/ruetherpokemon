// Paket „bekannte“: Stefan und die Rubberts stehen überall zuerst an, Krämers belegen die erste Reihe und wissen, was alles normalerweise kostet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spiel, K, F } from './bekannte-hilfe.mjs';
import { ORTE } from './hilfe.mjs';
import { setSimulation } from '../../js/park/simwelt.js';
import { KAI, REIHE } from '../../js/park/bekannte/kraemers.js';
import { stuehle } from '../../js/park/bekannte/leute.js';

const warte = T => { for (let i = 0; i < 120 && T.welt.akt; i++) T.lauf(250); assert.ok(!T.welt.akt, 'fertig'); };
const sim = lies => setSimulation(() => ({ tick() {}, lies: m => lies[m] ?? null, befehl: () => ({ ok: true }), speichern: () => ({}) }));

test('Von neun bis fünf steht an mindestens zwei Fahrgeschäften ein Rubbert auf dem ersten Platz der Schlange, und Stefan übernimmt den Platz seines Vaters', () => {
  const T = spiel({ zeit: '09:30' }), vorn = id => { const p = T.fig(id), s = p && ORTE[p.e.ort]?.spots.schlange?.[0]; return s && Math.hypot(p.x - s[0], p.y - s[1]) < 0.6 ? p.e.ort : null; };
  for (const z of ['09:40', '10:30', '12:30', '13:30', '16:30']) { T.zeit(z); const l = ['stefan', 'vater', 'mutter'].map(vorn).filter(Boolean); assert.ok(l.length >= 2 && new Set(l).size === l.length, `${z}: ${l}`); }
  const tag = id => K.REG.figuren.get(`bekannte-${id}`).tag.map(e => e.ort);
  assert.ok(['stefan', 'vater'].every(q => tag(q).includes('park.warte-mlc')) && ['stefan', 'mutter'].every(q => tag(q).includes('park.inka-station')));
  assert.equal(K.REG.figuren.get('bekannte-stefan').tag.filter(e => e.platz === 'einstieg' && e.als.ansicht === 'buegel').length, 3);
});
test('Stefan: Training am Bügel dreimal, danach Anerkennung; vor ihn kommt man eher mit Bügelfest; er weiß aus der Simulation, wo es leer ist', () => {
  const T = spiel({ zeit: '10:40', karte: 'park-giesshalle', x: 12, y: 37 });
  for (let i = 0; i < 2; i++) { T.sprich('stefan'); T.wahl(/an den Bügel/); T.welt.weiter(); assert.equal(T.welt.akt.id, 'bekannte-buegel'); warte(T); }
  assert.ok(T.zustaende().includes('bekannte-buegelfest')); T.sprich('stefan'); assert.ok(!T.kann(/an den Bügel/), 'zweimal am Tag reicht');
  T.nacht('10:40'); T.sprich('stefan'); T.wahl(/an den Bügel/); T.welt.weiter(); warte(T); const sats = T.e.sats; assert.match(T.sprich('stefan'), /Dreimal neunzig/); assert.equal(T.e.sats, sats + 240); assert.ok(T.album('buegel'));
  T.zeit('12:15'); T.sprich('stefan'); assert.match(T.wahl(/Darf ich vor/), /Kollektiv/); assert.ok(T.album('platz')); T.sprich('stefan'); assert.match(T.wahl(/am leersten/), /Minuten|steht keiner/); assert.ok(ORTE[T.s().flags['ziel-ort']], 'er zeigt den Weg');
  assert.match(T.sprich('vater'), /Mittag|Parken|vorn/i); assert.match(T.wahl(/Lohnt/), /zum 33\. Mal/);
});
test('Vater Rubbert reagiert auf den Preis der Jahreskarte, Stefan auch; ohne Simulation bieten sie nichts davon an', () => {
  try {
    setSimulation(null); const O = spiel({ zeit: '10:40' }); O.sprich('stefan'); assert.ok(!O.kann(/am leersten/), 'ohne Simulation weiß er nichts');
    sim({ leitung: { preise: { jahreskarte: 190 }, listenpreise: { jahreskarte: 150 } } }); let T = spiel({ zeit: '10:40' }); assert.match(T.sprich('vater'), /190.*ALTEN PREIS/s); assert.match(T.sprich('stefan'), /190/);
    sim({ leitung: { preise: { jahreskarte: 99 }, listenpreise: { jahreskarte: 150 } } }); T = spiel({ zeit: '10:40' }); T.sprich('vater'); T.wahl(/billiger/); const sats = T.e.sats; T.wahl(/schönen Tag/); assert.equal(T.e.sats, sats - 120);
    T = spiel({ zeit: '10:40' }); T.sprich('vater'); T.wahl(/billiger/); T.wahl(/Gekauft ist/); assert.equal(T.s().ruf.gaeste, -2);
  } finally { setSimulation(null); }
});
test('Mutter Rubberts Kissen: es liegt vorn, wer es einsteckt, hört davon, und gegen eine Stulle ist alles gut', () => {
  const T = spiel({ zeit: '13:00', x: 323, y: 95 }), a = F.ablagen(T.welt.figuren, T.welt.lage, 'park').find(q => q.name === 'Sitzkissen der Rubberts'); assert.ok(a, 'das Kissen hält den Platz, während sie weiter ist');
  T.welt.tun({ nimm: a }); assert.equal(T.hat('bekannte-kissen'), 1); assert.match(T.sprich('mutter'), /unter dem Arm/); assert.match(T.wahl(/Ihr Kissen/), /Seebrücke/); assert.equal(T.hat('bekannte-stulle'), 1); assert.doesNotMatch(T.sprich('mutter'), /ist weg/);
});
test('Maita belegt die erste Reihe: sechs Stühle, vier Krämers sitzen; fragen, drängeln, zusehen; am nächsten Tag sind es acht Stühle', () => {
  const T = spiel({ zeit: '19:10', x: 184, y: 175 }); for (let i = 0; i < 20; i++) T.lauf(100);
  for (const [i, id] of ['maita', 'jana', 'finn', 'joerg'].entries()) { const p = T.fig(id); assert.ok(p.haltung === 'sitzt' && Math.abs(p.x - REIHE.x - 0.5 - i) < 0.1 && p.y === REIHE.y + 0.5, `${id} auf Stuhl ${i + 1} (${p.haltung} ${p.x}/${p.y} ${p.e?.tut})`); }
  T.wuerfel(0.99); T.sprich('maita'); assert.match(T.wahl(/noch frei/), /Ich hatte reserviert/); T.sprich('maita'); assert.ok(!T.kann(/noch frei/)); T.wuerfel(0); assert.match(T.wahl(/Taschen hochheben/), /Alle gucken/);
  T.zeit('19:27'); T.sprich('maita'); T.wahl(/Hinsetzen und zusehen/); T.welt.weiter(); assert.equal(T.welt.akt?.id, 'bekannte-reihe'); warte(T); assert.ok(T.album('reihe')); assert.ok(T.buch(/Jörg und einer Tasche/));
  T.zeit('20:40'); T.geh('park', 300, 200); assert.notEqual(T.fig('maita')?.haltung === 'sitzt' && T.fig('maita').karte === 'park', true, 'nach der Show sind sie weg');
  T.nacht('18:50'); T.geh('park', 184, 175); assert.equal(stuehle({ s: T.s(), l: T.welt.lage }), 8); assert.match(T.sprich('maita'), /acht Stühle|saß jemand/); assert.match(T.sprich('maita'), /acht Stühle|erste|Mitte|spät|vier/i);
  const R = spiel({ zeit: '19:10', wetter: 'regen', x: 184, y: 175 }); assert.equal(stuehle({ s: R.s(), l: R.welt.lage }), 0); assert.equal(R.fig('maita').karte, 'park-hafenhotel', 'bei Regen sitzt sie innen am Fenster'); assert.equal(K.REG.figuren.get('bekannte-maita').tag.some(e => e.ort === KAI), true);
});
test('Jörg: Eine Suite, die einem gehört, hat keinen Preis; eingeladen steht er abends drin, versetzt erzählt er es am nächsten Tag', () => {
  const T = spiel({ zeit: '09:20', karte: 'park-hafenhotel', x: 32, y: 62 }), suite = ORTE['park-hafenhotel-og5.suite-wohnraum'].rect; T.sprich('joerg'); assert.match(T.wahl(/Was kostet denn/), /765|5\.000/); T.wahl(/eigenem Aufzug/); assert.match(T.wahl(/gehört uns/), /Maita, komm mal/); assert.ok(T.album('suite'));
  T.sprich('joerg'); T.wahl(/Was kostet denn/); assert.ok(!T.kann(/eigenem Aufzug/)); assert.match(T.wahl(/ansehen/), /Zollstock/);
  T.zeit('20:50'); T.geh('park-hafenhotel-og5', suite[0] + 3, suite[1] + 2); assert.equal(T.fig('joerg').karte, 'park-hafenhotel-og5'); const sats = T.e.sats; assert.match(T.sprich('joerg'), /Globus: 900/); assert.equal(T.e.sats, sats + 350); T.wahl(/Globus drehen/);
  T.zeit('22:10'); T.geh('park', 184, 175); { const p = T.fig('joerg'); assert.ok(p.y < suite[1] - 6 || p.x > suite[2] + 1, `nicht mehr in der Suite (${p.x}/${p.y})`); assert.equal(p.e.ort, 'park-hafenhotel-og5.zimmer-527'); }
  const V = spiel({ zeit: '09:20' }); V.sprich('joerg'); V.wahl(/Was kostet denn/); V.wahl(/ansehen/); V.nacht('09:20'); assert.match(V.sprich('joerg'), /Vierzig Minuten/);
});
test('Störfälle und Preise kommen bei allen an', () => {
  try { sim({ leitung: { preise: { vip: 320 }, listenpreise: { vip: 200 } }, sicherheit: { ablaeufe: [{ id: 1, art: 'gewitter', name: 'Gewitter', schwere: 2, ort: { x: 9, y: 9, name: 'Park', sektor: 'dschungel' }, schritt: 'x', schrittNr: 1, schritte: 2 }] } });
    const T = spiel({ zeit: '13:20' }); assert.match(T.sprich('joerg'), /320.*Schnäppchen/s); assert.match(T.sprich('maita'), /Mit dem Wetter/); assert.match(T.sprich('stefan'), /Bügel ja frei/); assert.match(T.sprich('vater'), /Wir auch/); assert.match(T.sprich('moshe'), /hört zu/);
  } finally { setSimulation(null); }
});
