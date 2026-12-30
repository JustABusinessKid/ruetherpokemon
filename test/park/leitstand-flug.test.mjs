// Der Investorenflug (js/park/leitstand/flug.js): neunzig Sekunden über alle vier Welten und unter die Erde, danach steht die Gruppe, wo sie vorher stand
import test from 'node:test';
import assert from 'node:assert/strict';
import { ORTE } from './hilfe.mjs';
import { welt, laufe } from './nacht-hilfe.mjs';
import { REG } from '../../js/park/index.js';
import { FLUG, SEK, lage } from '../../js/park/leitstand/flug.js';

const S = REG.pakete.get('leitstand').schichten.find(s => s.id === 'leitstand-flug'), start = T => { T.welt.tun({ aktivitaet: FLUG }); T.welt.takt(16); };
const folge = T => { for (const o of T.e.versetzt.splice(0)) T.v = T.view(o.karte, o.x, o.y, T.n); }; // die Ansicht folgt, wohin die Welt die Gruppe stellt

// Was der Flug nicht anfassen darf: Ort, bekannte Orte und das Fach der Gänge (unten schaltet den Röntgenblick frei)
const rest = T => structuredClone({ ort: T.S().ort, kennt: T.S().kennt, gaenge: T.S().pakete.gaenge });

test('Investorenflug: 90 Sekunden, alle vier Welten und die Gänge, die Kamera springt nie, am Ende steht die Gruppe wieder dort, wo sie stand', () => {
  const T = welt({ zeit: '14:00', x: 200.5, y: 176.5 }); laufe(T, 1); const vorher = rest(T); start(T); assert.equal(T.welt.akt?.id, FLUG); const orte = new Set(), karten = new Set(); let vor = null, sek = 0;
  for (; T.welt.akt && sek < 200; sek += 0.1) { laufe(T, 0.1); folge(T); const b = S.blick(T.welt.karte); if (!b) continue; if (vor?.karte === T.welt.karte) assert.ok(Math.hypot(b.x - vor.x, b.y - vor.y) < 2, `Sprung bei ${sek.toFixed(1)} s`); vor = { ...b, karte: T.welt.karte }; karten.add(T.welt.karte); for (const w of ['maschinen', 'hafen', 'dschungel', 'polar']) { const r = ORTE[`park.${w}`]?.rect; if (r && b.x > r[0] && b.x < r[2] && b.y > r[1] && b.y < r[3]) orte.add(w); } }
  assert.ok(Math.abs(sek - SEK) < 2, `${sek.toFixed(1)} s`); assert.deepEqual([...karten], ['park', 'park-gaenge']);
  const namen = new Set(Array.from({ length: SEK }, (_, t) => lage(t).S[2])); for (const n of ['Reich der Maschinen', 'Hafenstadt', 'Dschungel', 'Polarlichterwelt', 'Servicegänge', 'Sicherheitszentrale']) assert.ok(namen.has(n), n);
  folge(T); laufe(T, 1); assert.equal(T.welt.karte, 'park'); assert.deepEqual([T.v.u.x, T.v.u.y], [200.5, 176.5], 'auf dem Feld von vorher'); assert.deepEqual(rest(T), vorher); assert.equal(S.blick('park'), null); assert.equal(T.e.gesagt.filter(q => /Moshe, über Funk/.test(q)).length, 8);
});
test('Investorenflug: Landen geht jederzeit, auch von unten; bei Gewitter fliegt keiner', () => {
  const T = welt({ zeit: '14:00', x: 200.5, y: 176.5 }); laufe(T, 1); const vorher = rest(T); start(T); for (let i = 0; i < 700; i++) { laufe(T, 0.1); folge(T); } assert.equal(T.welt.karte, 'park-gaenge'); assert.equal(!!T.S().pakete.gaenge?.unten, false, 'auch wer mitten im Flug schließt, war nicht unten'); T.welt.aktKnopf('ab'); T.welt.takt(16); folge(T); laufe(T, 1);
  assert.ok(!T.welt.akt); assert.equal(T.welt.karte, 'park'); assert.deepEqual([T.v.u.x, T.v.u.y], [200.5, 176.5]); assert.deepEqual(rest(T), vorher); assert.equal(S.blick('park'), null);
  const G = welt({ zeit: '14:00', wetter: 'gewitter' }); start(G); assert.ok(!G.welt.akt);
});
