// Gemeinsames der ausflug-Tests: an einen Punkt stellen, Optionen nach Text wählen, echte Zeit laufen lassen, der Karte folgen, wenn die Welt versetzt.
import assert from 'node:assert/strict';
import { REG, ORTE } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { testWelt } from './hilfe.mjs';

export const A = n => `ausflug-${n}`;
export function welt({ zeit = '10:40', wetter = 'schoen', team = ['christian', 'hildegard', 'viktor'], n = team.length, karte = 'out', x = 136, y = 100, ...rest } = {}) {
  const T = testWelt({ team, wetter, ...rest }); T.n = n; T.v = T.view(karte, x, y, n); T.welt.stelle({ zeit, wetter }); T.welt.takt(16); T.welt.zu();
  T.S = () => T.welt.stand; T.L = () => T.welt.lage; T.m = () => T.S().pakete.ausflug; return T;
}
export const geh = (T, karte, x, y) => { T.v = T.view(karte, x, y, T.n); T.welt.takt(16); T.welt.takt(16); return T; };
export const zu = (T, id) => { const p = REG.punkte.get(id), s = F.stelleVon(p, ORTE); return geh(T, s.karte, s.x, s.y); };
export const punkt = (T, id) => { zu(T, id); T.welt.punkt(id); assert.equal(T.welt.blatt?.art, 'rede', `${id}: ${T.e.gesagt.slice(-2)}`); return T.welt.blatt; };
export const kann = (T, re) => !!T.welt.blatt?.wahl?.some(o => re.test(o.text) && !o.aus);
export const waehle = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `Option ${re} fehlt: ${T.welt.blatt?.text} ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt: ${T.welt.blatt.wahl[i].grund}`); T.welt.waehle(i); T.welt.takt(16); return T.welt.blatt; };
export const laufe = (T, sek, schritt = 100) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } }; // echte Zeit: 5 s = eine Urlaubsminute
// Die Welt hat die Gruppe auf eine andere Karte gestellt (env.versetze): Die Ansicht folgt, wie js/app.js es tut
export const folge = T => { const o = T.e.versetzt.at(-1); assert.ok(o, `versetzt: ${T.e.gesagt.slice(-3)}`); T.e.versetzt.length = 0; T.v = T.view(o.karte, o.x + 0.5, o.y + 0.5, T.n); T.welt.takt(16); T.welt.takt(300); return o; };
export const hatte = (T, e) => !!T.S().alben[A('album')]?.[A(`s-${e}`)];
export const dabei = T => T.welt.kontext().team;
// Nur den gesteuerten Trupp an einen Punkt stellen (zu() betritt die Karte neu, und dabei sind alle wieder beisammen)
export const stell = (T, id) => { const p = REG.punkte.get(id), s = F.stelleVon(p, ORTE); for (const i of T.welt.ich.ids) { const u = T.v.st.units[i]; u.x = s.x; u.y = s.y; u.path = []; } T.welt.takt(16); T.welt.takt(16); return T; };
