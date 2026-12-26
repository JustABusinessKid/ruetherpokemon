// Ibiza-Welt, Paket „nachtleben“: Bauhilfen für nachtleben-*.test.mjs. Alles geht durch die Laufzeit: hinstellen, ansprechen, wählen, bestellen, Uhr laufen lassen.
import assert from 'node:assert/strict';
import { REG, ORTE, installiere } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import nachtleben from '../../js/ibiza/nachtleben/index.js';
import { ohneZufall, testWelt } from './hilfe.mjs';

if (!REG.pakete.has('nachtleben')) installiere(nachtleben); // bis die Paketliste des Rahmens die Zeile hat
ohneZufall(); // gewöhnliche Tage: kein Stromausfall, kein Alarm, kein Sturm
export const N = n => `nachtleben-${n}`, ALBUM = N('nacht');
// Eine Nacht in der Stadt: steht um zeit am Treffpunkt von ort (Vorgabe: Hippiemarkt)
export function nacht({ zeit = '21:00', tag = 'fr', ort = 'stadt.hippiemarkt', platz = 'treff', n = 3, ...rest } = {}) {
  const T = testWelt({ sats: 20000, rng: () => 0.1, ...rest }), [x, y] = ORTE[ort].spots[platz][0];
  T.v = T.view(ORTE[ort].map, x, y, n); T.welt.stelle({ zeit, tag }); T.welt.takt(16); T.welt.zu();
  T.S = () => T.welt.stand; T.L = () => T.welt.lage; return T;
}
export const geh = (T, karte, x, y) => { T.welt.zu(); if (T.v.st.mission.id !== (karte === 'out' ? 'ibiza-preview' : `ibiza-${karte}`)) T.v = T.view(karte, x, y, T.v.st.units.length); for (const u of T.v.st.units) { u.x = x; u.y = y; u.path = []; } T.welt.takt(16); T.welt.takt(16); return T; };
export const nach = (T, ort, platz = 'treff', i = 0) => { const p = ORTE[ort].spots[platz][i]; return geh(T, ORTE[ort].map, p[0], p[1]); };
export const zu = (T, id) => { const p = REG.punkte.get(id), s = F.stelleVon(p, ORTE); return geh(T, s.karte, s.x, s.y); };
export const steht = (T, id) => { const W = T.welt.figuren, f = W.figs.find(q => q.def.id === id), p = f && F.stand(W, f, T.L()); return p ? { karte: p.karte, x: p.x, y: p.y, tut: p.e?.tut, ort: p.e?.ort, fig: f } : null; };
export const texte = T => (T.welt.blatt?.wahl || []).map(o => o.text);
export const kann = (T, re) => !!T.welt.blatt?.wahl?.some(o => re.test(o.text) && !o.aus);
export const waehle = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `Option ${re} fehlt: ${T.welt.blatt?.text} ${JSON.stringify(texte(T))}`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt: ${T.welt.blatt.wahl[i].grund}`); T.welt.waehle(i); T.welt.takt(16); return T.welt.blatt; };
export const punkt = (T, id) => { zu(T, id); T.welt.punkt(id); return T.welt.blatt; };
export const sprich = (T, id) => { const p = steht(T, id); assert.ok(p, `${id} ist nicht da (${T.L().zeit})`); geh(T, p.karte, p.x + 1, p.y); T.welt.sprich(p.fig.id); assert.ok(T.welt.blatt, `${id} sagt nichts`); return T.welt.blatt; };
export const laufe = (T, sek, schritt = 100) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } }; // echte Zeit: 5 s = eine Urlaubsminute
export const fertig = T => { assert.ok(T.welt.akt, `es läuft nichts: ${T.e.gesagt.slice(-2)}`); for (let i = 0; i < 900 && T.welt.akt; i++) laufe(T, 0.5); assert.ok(!T.welt.akt, 'Aktivität endet'); T.welt.zu(); };
export const hatte = (T, id) => !!T.S().alben[ALBUM]?.[N(`s-${id}`)];
export const gesagt = T => T.e.gesagt.map(x => (typeof x === 'string' ? x : x?.text || '')).join('\n');
// An der Theke bestellen: Karte öffnen, Posten nach Namen, warten, bis serviert ist
export function bestelle(T, karte, name) {
  T.welt.zu(); T.welt.oeffneKarte(karte); const b = T.welt.blatt; assert.equal(b?.art, 'karte', `${karte}: ${gesagt(T).split('\n').slice(-2)}`);
  const q = b.posten.find(p => name.test(p.name)); assert.ok(q, `${name} steht nicht auf ${karte}: ${b.posten.map(p => p.name)}`); assert.ok(!q.aus, `${q.name}: ${q.grund}`);
  T.welt.bestelle(q.id); for (let i = 0; i < 900 && T.welt.warte; i++) laufe(T, 0.5); laufe(T, 1); T.welt.zu(); return q;
}
