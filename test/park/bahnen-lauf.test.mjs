// Paket bahnen: Fahrplanuhren und eigene Fahrt (js/park/bahnen/plan.js, lauf.js, szenen.js), ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KARTEN, ORTE, testWelt } from './hilfe.mjs';
import { gitter } from '../../js/ibiza/figuren.js';
import * as probe from './probe/modul.mjs';
import { setzeZusammen } from './probe/verbund.mjs';
import { setSimulation } from '../../js/park/simwelt.js';
import * as P from '../../js/park/bahnen/plan.js';
import * as L from '../../js/park/bahnen/lauf.js';
import { ANSAGE, SPRUCH, STRECKE } from '../../js/park/bahnen/szenen.js';
import { stationen } from '../../js/park/sim/bahnen/index.js';

const stellen = ([id, platz], art) => ORTE[id]?.spots?.[platz || art] || [];
const weltK = lage => { const T = testWelt(); T.view('park', 280, 420, 1); const k = T.welt.kontext(); return { ...k, l: { ...k.l, ...lage } }; };
const durch = (b, { haltBei = null, steg = false, art = () => 'faehrt' } = {}) => { const F = L.neueFahrt(b, ['christian']), post = []; let karte = F.karte, s = 0; for (; s < 4000 && !F.fertig; s++) { L.fahre(F, 100, { karte, art: art(F, s) }); for (const p of F.post.splice(0)) { post.push(p); if (p.art === 'karte') karte = p.karte; if (p.art === 'team' && steg) L.aussteigen(F); } } return { F, post, sek: s / 10, karte }; };

test('Plan: Alle 14 Bahnen haben Station, Schlange, Ausgang und eine begehbare Außentür', () => {
  assert.equal(P.ALLE.length, 14); const G = gitter(KARTEN.park);
  for (const b of P.ALLE) {
    assert.ok(stellen(b.ein, 'einstieg').length, `${b.x}: Einstieg`); assert.ok(stellen(b.aus, b.x === 'turm' ? 'einstieg' : 'ausstieg').length, `${b.x}: Ausstieg`); assert.ok(ORTE[b.reihe[0]], `${b.x}: Schlange`);
    assert.ok(G.frei(...b.tuer), `${b.x}: vor der Tür steht man`);
  }
});
test('Fahrrinne der Grotte: Die Linie liegt auf den Feldern aus docs/park/innen-hafen.md', () => {
  const felder = new Set(readFileSync(new URL('../../docs/park/innen-hafen.md', import.meta.url), 'utf8').split('```fahrlinie')[1].split('```')[0].trim().split(/\s+/)), b = P.BAHNEN.grotte;
  for (let s = 0; s <= P.dauer(b); s += 0.5) { const w = P.wagenBei(b, s)[0]; assert.ok([[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].some(([x, y]) => felder.has(`${Math.floor(w.x + x)},${Math.floor(w.y + y)}`)), `Sekunde ${s}: ${w.x.toFixed(1)},${w.y.toFixed(1)}`); }
});
test('Fahrt: Jede Bahn kommt an, jede Szene und jedes Foto genau einmal und der Reihe nach', () => {
  for (const b of P.ALLE) {
    const { F, post, sek, karte } = durch(b), sz = post.filter(p => p.art === 'szene').map(p => p.nr);
    assert.equal(F.fertig, 'ziel', b.x); assert.equal(karte, P.karteBei(b, 1e9), `${b.x}: endet auf der Karte der Station`);
    assert.deepEqual(sz, sz.map((_, i) => i + 1)); assert.equal(sz.length, P.szenenZeiten(b).length, `${b.x}: alle Szenen`);
    assert.deepEqual(post.filter(p => p.art === 'foto').map(p => p.nr).sort(), b.foto.map((_, i) => i), `${b.x}: Fotos`);
    assert.ok(sek > 45 && sek < 160, `${b.x}: ${sek} s am Bildschirm`); assert.ok(Math.abs(sek - P.fahrzeit(b)) < 3, `${b.x}: Anzeige und Lauf stimmen überein`);
  }
});
test('Jede Szene hat ihren Augenblick an der Strecke, jeder Spruch eine Szene', () => {
  for (const b of P.ALLE) {
    assert.equal(ANSAGE[b.x].length, stationen(b.sim).length, `${b.x}: eine Ansage je Szene`);
    assert.ok(STRECKE[b.x]?.length, `${b.x}: es passiert etwas`); const ende = b.art === 'turm' ? P.dauer(b) : b.mess.laenge;
    STRECKE[b.x].forEach(([m]) => assert.ok(m >= 0 && m <= ende + 1, `${b.x}: ${m} liegt auf der Strecke (${ende})`));
    for (const nr of Object.keys(SPRUCH[b.x])) assert.ok(+nr <= P.szenenZeiten(b).length, `${b.x}: Szene ${nr}`);
  }
});
test('Kartenwechsel: Die Fahrt wartet, bis die Welt drüben ist', () => {
  const b = P.BAHNEN.dive, F = L.neueFahrt(b, ['christian']), n = () => F.post.filter(p => p.art === 'karte').length; for (let i = 0; i < 1500 && !n(); i++) L.fahre(F, 100, { karte: b.halle });
  const vor = F.sek; assert.ok(F.post.some(p => p.art === 'karte' && p.karte === 'park')); L.fahre(F, 3000, { karte: b.halle }); assert.equal(n(), 1, 'fragt einmal'); L.fahre(F, 40_000, { karte: b.halle }); assert.ok(n() > 1 && n() <= 12, `${n()} Wünsche in 43 Sekunden: höchstens alle vier einer`); assert.equal(F.sek, vor);
  L.fahre(F, 1000, { karte: 'park' }); assert.ok(F.sek > vor);
});
test('Halt: Der Zug rollt bis zum Haltepunkt der Blocksicherung, das Team kommt, über den Steg hinunter', () => {
  const b = P.BAHNEN.mlc, { F, post } = durch(b, { steg: true, art: F => (F.sek > 12 ? 'steht' : 'faehrt') }), arten = post.map(p => p.art).filter(a => !['szene', 'foto', 'karte'].includes(a));
  assert.deepEqual(arten, ['halt', 'steht', 'team', 'steg', 'ende']); assert.equal(F.fertig, 'steg');
  assert.ok(L.haltepunkte(b).some(m => Math.abs(m - F.z.meter) < 1.5), `steht an einem Haltepunkt (${F.z.meter.toFixed(0)} m)`); assert.ok(L.hoehe(F) < F.z.ort[2] + 0.01);
});
test('Halt: Wer sitzen bleibt, fährt weiter, sobald die Bahn wieder läuft; Seil und Turm haben einen Notantrieb', () => {
  const t0 = {}, a = durch(P.BAHNEN.inka, { art: (F, s) => { if (F.sek > 15) t0.s ??= s; return t0.s != null && s < t0.s + 340 ? 'steht' : 'faehrt'; } });
  assert.equal(a.F.fertig, 'ziel'); assert.ok(a.post.some(p => p.art === 'weiter')); assert.ok(a.F.stand0 > 5);
  for (const x of ['schweber', 'turm']) { const r = durch(P.BAHNEN[x], { art: F => (F.sek > 40 ? 'steht' : 'faehrt') }); assert.equal(r.F.fertig, 'not', x); assert.ok(r.post.some(p => p.art === 'notfahrt')); assert.ok(!r.post.some(p => p.art === 'team')); }
});
test('Fahrplanuhr: fährt, steht mit allen Zügen, fährt am selben Ort weiter, kommt heim', () => {
  const b = P.BAHNEN.dive; L.vergiss(); L.stelleUhr(b, 'faehrt'); L.laufe(b, 20); const v = L.einheiten(b); assert.ok(v.length >= 2); L.laufe(b, 5); assert.notDeepEqual(L.einheiten(b).map(z => z.meter), v.map(z => z.meter));
  L.stelleUhr(b, 'steht'); L.laufe(b, 60); const s = L.einheiten(b).map(z => z.meter); L.laufe(b, 30); assert.deepEqual(L.einheiten(b).map(z => z.meter), s, 'steht');
  L.stelleUhr(b, 'faehrt'); assert.deepEqual(L.einheiten(b).map(z => z.meter), s, 'springt nicht'); L.laufe(b, 40); assert.ok(L.einheiten(b).some((z, i) => z.meter !== s[i]), 'fährt wieder');
  L.stelleUhr(b, 'heim'); L.laufe(b, 600); assert.ok(L.einheiten(b).every(z => !z.faehrt), 'alle Züge sind heim');
  L.stelleUhr(b, 'faehrt'); const nr = L.naechsteAbfahrt(b), z = L.einheiten(b).find(q => q.nr === nr); assert.ok(z.faehrt && z.meter < 5, `Zug ${nr} fährt gerade ab`); L.vergiss();
});
test('artVon in drei Lagen: ohne Simulation nach der Uhr, mit Simulation nach ihrem Stand, bei Störung steht die Bahn', () => {
  const b = P.BAHNEN.mlc, sim = (status, x = {}) => setSimulation(ctx => setzeZusammen(ctx, { bahnen: { ...probe, lage: () => ({ fahrgeschaefte: { [b.sim]: { status, ...x } } }) } }));
  try {
    setSimulation(ctx => setzeZusammen(ctx, { probe })); const k = weltK({}); assert.equal(L.artVon({ ...k, l: { ...k.l, min: 700, ereignisse: [] } }, b), 'faehrt'); assert.equal(L.artVon({ ...k, l: { ...k.l, min: 1300, ereignisse: [] } }, b), 'heim'); assert.equal(L.artVon({ ...k, l: { ...k.l, min: 700, ereignisse: [L.stopp('mlc')] } }, b), 'steht');
    const spaet = () => { const n = weltK({}); return { ...n, l: { ...n.l, min: 1300, ereignisse: [] } }; }; let l; // je Lage eine neue Welt: Die Brücke rechnet nur bis zur wirklichen Minute, eine schon gerechnete fragt sie nicht noch einmal
    sim('offen'); l = spaet(); assert.equal(L.artVon(l, b), 'faehrt', 'die Simulation entscheidet, nicht die Uhr'); assert.ok(L.faehrt(l, b));
    sim('stillstand', { anBord: 24 }); l = spaet(); assert.equal(L.artVon(l, b), 'steht'); sim('stoerung'); l = spaet(); assert.equal(L.artVon(l, b), 'heim'); sim('evakuierung'); l = spaet(); assert.equal(L.artVon(l, b), 'raeumt'); sim('pruefung', { phase: 'Leerfahrt' }); l = spaet(); assert.equal(L.artVon(l, b), 'leer'); sim('wettersperre'); l = spaet(); assert.equal(L.artVon(l, b), 'heim');
  } finally { setSimulation(); }
});
