// Gemeinsames der nachts-Tests: eine Nacht nach Wochentag und Mond herstellen, irgendwo stehen, Optionen nach Text wählen, echte Zeit laufen lassen.
import assert from 'node:assert/strict';
import { REG, ORTE, WT } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle, lage } from '../../js/ibiza/uhr.js';
import { mond } from '../../js/ibiza/nachts/nacht.js';
import { testWelt } from './hilfe.mjs';

export const N = n => `nachts-${n}`;
// tag: Wochentag, m: Mond 0 bis 7 (ohne: egal), passt(tag): weitere Bedingung an die Tageszahl. Danach steht die Welt um zeit auf (x, y) der Karte.
export function nacht({ tag, m, passt = () => true, zeit = '00:35', wetter = 'schoen', karte = 'out', x = 60, y = 60, ...rest } = {}) {
  stelle({ versatz: 0 }); let t = Date.UTC(2027, 7, 3, 9, 0);
  for (let i = 0; i < 400; i++, t += 1410 * 5000) { const l = lage(t); if ((!tag || WT[l.wt] === tag) && (m == null || mond(l.tag) === m) && passt(l.tag)) break; }
  const T = testWelt({ t, team: ['christian', 'hildegard'], ...rest, wetter }); T.v = T.view(karte, x, y, 2); T.welt.stelle({ zeit, wetter }); T.welt.takt(16); T.welt.zu();
  T.S = () => T.welt.stand; T.L = () => T.welt.lage; return T;
}
export const geh = (T, karte, x, y) => { T.v = T.view(karte, x, y, 2); T.welt.takt(16); T.welt.takt(16); return T; };
export const zu = (T, id, dx = 1) => { const p = REG.punkte.get(id), s = p.at ? { karte: p.karte || 'out', x: p.at[0], y: p.at[1] } : F.stelleVon(p, ORTE); return geh(T, s.karte, s.x, s.y); };
export const steht = (T, id) => { const W = T.welt.figuren, f = W.figs.find(q => q.def.id === id), p = f && F.stand(W, f, T.L()); return p ? { karte: p.karte, x: p.x, y: p.y, tut: p.e?.tut, ort: p.e?.ort } : null; };
export const neben = (T, id) => { const p = steht(T, id); assert.ok(p, `${id} ist da`); return geh(T, p.karte, p.x + 1, p.y); };
export const kann = (T, re) => !!T.welt.blatt?.wahl?.some(o => re.test(o.text) && !o.aus);
export const waehle = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `Option ${re} fehlt: ${T.welt.blatt?.text} ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt: ${T.welt.blatt.wahl[i].aus}`); T.welt.waehle(i); T.welt.takt(16); return T.welt.blatt; };
export const punkt = (T, id) => { zu(T, id); T.welt.punkt(id); assert.equal(T.welt.blatt?.art, 'rede', `${id}: ${T.e.gesagt.slice(-2)}`); return T.welt.blatt; };
export const sprich = (T, id) => { neben(T, id); T.welt.sprich(T.welt.figuren.figs.find(q => q.def.id === id).id); assert.ok(T.welt.blatt, id); return T.welt.blatt; };
export const laufe = (T, sek, schritt = 100) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } }; // echte Zeit: 5 s = eine Urlaubsminute
export const fertig = T => { assert.ok(T.welt.akt, `es läuft etwas: ${T.e.gesagt.slice(-2)}`); for (let i = 0; i < 600 && T.welt.akt; i++) laufe(T, 0.5); assert.ok(!T.welt.akt); T.welt.zu(); };
export const hatte = (T, sammlung, id) => !!T.S().alben[sammlung]?.[id];
