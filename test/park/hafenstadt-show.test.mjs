// Hafenstadt: die Abendshow (Akte, Bild, Kamera, Zusehen), die Lichtbilder danach und die Absage
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { fakeG } from './hilfe.mjs';
import { spiel } from './hafenstadt-hilfe.mjs';
import { setWetter } from '../../js/ibiza/uhr.js';
import { setSimulation } from '../../js/park/simwelt.js';
import schicht, { AKTE, akt, duesen, showMinute, motivVon, FASSADEN, KAMERA } from '../../js/park/bild/hafenstadt-show.js';
import { SHOW, KURZ, H } from '../../js/park/hafenstadt/hilfe.js';
import { STEG, KAI } from '../../js/park/hafenstadt/show.js';
after(() => { setWetter(null); setSimulation(); });

const betrieb = aus => setSimulation(() => ({ tick() { }, lies: m => (m === 'betrieb' ? { minute: 1175, abendshow: !aus } : null), befehl: () => ({ ok: true }), speichern: () => ({}) }));
const karte = p => Math.abs(p.x - STEG[0] - 0.5) < 0.6 && Math.abs(p.y - STEG[1] - 0.5) < 0.6;
const amKai = T => [...Array(36).keys()].filter(i => { const p = T.fig(`zuschauer#${i}`); return p && KAI.some(([x, y]) => Math.hypot(p.x - x - 0.5, p.y - y - 0.5) < 0.6); }).length;

test('Akte: lückenlos 15 Minuten, jede Düse hat Höhe und Farbe, die Kamera sieht das Becken', () => {
  let m = 0; for (const [id, ab, dauer] of AKTE) { assert.equal(ab, m, id); m += dauer; assert.ok(KAMERA[id].every(Number.isFinite)); } assert.equal(m, 15); assert.equal(akt(15), null);
  for (let s = 0; s < 75; s += 0.25) { const a = akt(s / 5), D = duesen(a, s); if (a.id === 'stille') assert.equal(D, null); else if (D) { assert.equal(D.length, 12); for (const [h, f] of D) assert.ok(h >= 0 && h < 12 && f, `${a.id} ${h}`); } }
  assert.ok(Math.max(...duesen(akt(6), 30).map(d => d[0])) > 4, 'mittendrin stehen hohe Säulen');
  for (const p of FASSADEN) for (const [x, y] of p) assert.ok(x > 143 && x < 212 && y > 163 && y < 191);
  assert.equal(motivVon({ ereignisse: [H('wintertraum')], tag: 1 }, 1200), 'flocken'); assert.notEqual(motivVon({ ereignisse: [], tag: 1 }, 1200), motivVon({ ereignisse: [], tag: 1 }, 1215));
});

test('Bild: jeder Akt zeichnet, dunkelt das Viertel ab und schaltet den Turm aus, danach ist alles wie vorher', () => {
  const L = (min, ...e) => ({ min, tag: 2, ereignisse: e, wetter: {} }), view = { x0: 160, y0: 168, x1: 204, y1: 222 };
  for (let min = 1170; min < 1186; min += 0.5) for (const e of [[SHOW], [KURZ], []]) {
    const l = L(min, ...e), c = { L: l, t: 1e6, echt: 1e6 + min * 5000, view, TILE: 32, karte: 'park', s: { flags: {} }, u: { x: 180, y: 220 }, v: { st: { units: [] }, zoom: 1.4, loadImg() { }, img: () => ({}) }, hell: {} };
    schicht.takt(c, 1000); schicht.kronen(fakeG(), c); assert.ok(Array.isArray(schicht.licht(c)));
    const h = schicht.hell({ lampen: 1, fenster: 1 }, l, 'park'); if (e[0] === SHOW && min > 1171 && min < 1183) assert.ok(h.lampen < 0.2 && h.turmAus, `${min}`);
    if (!e.includes(SHOW)) { assert.equal(showMinute(l), null); assert.equal(h.lampen, 1); assert.ok(!h.turmAus); }
  }
});


test('Der Abend: Ab fünf nach sieben füllt sich der Kai, der Kapitän geht auf den Steg, wer wartet, sieht zu und steht im Hafenbuch', () => {
  setSimulation(null);
  const T = spiel({ zeit: '18:50' }); assert.match(T.punkt('show-kai#3'), /19:30 Uhr/); assert.equal(amKai(T), 0);
  T.zeit('19:06'); for (let i = 0; i < 280; i++) T.lauf(250); assert.ok(T.da('einlass')); const p = T.fig('sturmwind'); assert.ok(p.karte === 'park' && karte(p), JSON.stringify([p.x, p.y]));
  assert.ok(amKai(T) >= 20, `${amKai(T)} Zuschauer am Wasser`);
  T.punkt('show-kai#3'); T.wahl(/warten/i); T.welt.weiter(); for (let i = 0; i < 600 && !T.da('show'); i++) T.lauf(250); assert.ok(T.da('show'), T.welt.lage.zeit); assert.ok(amKai(T) >= 34, `${amKai(T)} Zuschauer am Wasser`);
  T.punkt('show-jetzt#3'); assert.equal(T.welt.akt?.id, H('zuschauen'));
  const sah = []; for (let i = 0; i < 700 && T.welt.akt; i++) { T.lauf(150); if (T.welt.blatt?.wahl) { sah.push(T.text()); T.wahl(sah.length === 1 ? /WIII/ : /Kante/); T.welt.weiter(); } }
  assert.equal(sah.length, 2, sah.join('\n')); assert.match(sah[0], /WIND/); assert.ok(T.album('e-show')); assert.ok(T.buch(/Schiff fährt über die Dächer/)); assert.ok(T.s().leib.viktor.werte.nass > 0 || T.s().werte.nass > 0, 'an der Kante wird man nass');
  assert.ok(T.gesagt(/geht wieder an/)); T.zeit('20:00'); T.sprich('sturmwind'); assert.match(T.text(), /Ihr wart das/);
  T.zeit('20:01'); assert.ok(T.da('projektion')); T.zeit('20:05'); assert.ok(!T.da('projektion')); T.zeit('20:16'); assert.ok(T.da('projektion'));
});

test('Absage: bei Gewitter und wenn die Zentrale absagt, fällt sie sichtbar aus; ohne und mit ruhiger Simulation läuft sie', () => {
  for (const [sim, wetter, laeuft] of [[null, 'schoen', true], [false, 'schoen', true], [true, 'schoen', false], [null, 'gewitter', false]]) {
    if (sim == null) setSimulation(null); else betrieb(sim);
    const T = spiel({ zeit: '19:29', wetter }); for (let i = 0; i < 70; i++) T.lauf(200);
    assert.equal(T.da('show-aus'), !laeuft, `${sim} ${wetter} ${T.welt.lage.zeit}`); assert.equal(showMinute(T.welt.lage) != null, laeuft);
    T.zeit('19:40'); if (laeuft) { assert.ok(karte(T.fig('sturmwind'))); T.punkt('show-jetzt#3'); assert.ok(T.welt.akt); }
    else { assert.equal(T.fig('sturmwind').karte, 'park-hafenkneipe'); assert.match(T.sprich('sturmwind'), /Schutzbereich/); assert.match(T.punkt('show-aus-schild#3'), /Heute keine Abendshow/); for (let i = 0; i < 40; i++) T.lauf(250); assert.ok([...Array(36).keys()].every(i => !/Wasser|Kapuze/.test(T.fig(`zuschauer#${i}`)?.e?.tut || '')), 'keiner wartet mehr'); }
  }
});

test('Der Kapitän erzählt seinen Sturm in vier Teilen, danach steht er im Hafenbuch', () => {
  setSimulation(null); const T = spiel({ zeit: '13:00' }); const teile = [];
  for (let i = 0; i < 4; i++) { teile.push(T.sprich('sturmwind')); T.welt.waehle(0); }
  assert.equal(new Set(teile).size, 4); assert.ok(T.album('e-sturm')); assert.match(T.sprich('sturmwind'), /Wind/);
});
