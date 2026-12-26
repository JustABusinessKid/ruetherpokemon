// Gemeinsames der stadtleute-Tests: eine Welt in der Stadt, Figuren finden, Optionen nach Text wählen, echte Zeit laufen lassen.
import assert from 'node:assert/strict';
import { REG, ORTE, installiere } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { testWelt } from './hilfe.mjs';

export const S = n => `stadtleute-${n}`, O = n => `stadt.${n}`;
// Das Paket hafen baut den Kreuzfahrttag (hafen-kreuzfahrt). Solange es in diesem Arbeitsbaum fehlt, steht hier ein Platzhalter mit nur diesem Ereignis,
// damit Verweise darauf geprüft und Kreuzfahrttage gestellt werden können. Nach dem Zusammenführen gilt das echte Paket.
if (!REG.pakete.has('hafen')) installiere({ id: 'hafen', ereignisse: [{ id: 'hafen-kreuzfahrt', name: 'Kreuzfahrtschiff im Hafen', tage: [], um: '08:30', dauer: 600, still: true }] });

export function stadt({ zeit = '11:10', tag = 'di', wetter = 'schoen', ort = 'obelisk', team = ['christian', 'hildegard'], ereignis = null, ...rest } = {}) {
  stelle({ versatz: 0 });
  const T = testWelt({ team, ...rest, wetter }), sp = ORTE[O(ort)].spots.treff[0];
  T.v = T.view('stadt', sp[0], sp[1], Math.min(3, team.length)); T.welt.stelle({ zeit, tag, wetter, ...(ereignis && { ereignis }) }); T.welt.takt(16); T.welt.zu();
  T.S = () => T.welt.stand; T.L = () => T.welt.lage; T.P = () => (T.S().pakete.stadtleute);
  return T;
}
export const geh = (T, x, y, karte = 'stadt') => { T.v = T.view(karte, x, y, T.v.st.units.length); T.welt.takt(16); T.welt.takt(16); return T; };
export const fig = (T, id) => T.welt.figuren.figs.find(q => q.def.id === id || q.id === id);
export const steht = (T, id) => { const W = T.welt.figuren, f = fig(T, id), p = f && F.stand(W, f, T.L()); return p ? { karte: p.karte, x: p.x, y: p.y, tut: p.e?.tut, ort: p.e?.ort } : null; };
export const neben = (T, id, dx = 1) => { const p = steht(T, id); assert.ok(p, `${id} ist da (${T.L().zeit})`); return geh(T, p.x + dx, p.y, p.karte); };
export const sprich = (T, id) => { neben(T, id); T.welt.sprich(fig(T, id).id); assert.ok(T.welt.blatt, `${id}: ${T.e.gesagt.slice(-2)}`); return T.welt.blatt; };
export const kann = (T, re) => !!T.welt.blatt?.wahl?.some(o => re.test(o.text) && !o.aus);
export const waehle = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `Option ${re} fehlt: ${T.welt.blatt?.text} ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt: ${T.welt.blatt.wahl[i].grund}`); T.welt.waehle(i); T.welt.takt(16); return T.welt.blatt; };
export const punkt = (T, id) => { const p = REG.punkte.get(id), s = p.at ? { karte: p.karte || 'out', x: p.at[0], y: p.at[1] } : F.stelleVon(p, ORTE); geh(T, s.x, s.y, s.karte); T.welt.punkt(id); return T.welt.blatt; };
export const laufe = (T, sek, schritt = 100) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } }; // echte Zeit: 5 s = eine Urlaubsminute
export const fertig = T => { assert.ok(T.welt.akt, `es läuft etwas: ${T.e.gesagt.slice(-2)}`); for (let i = 0; i < 600 && T.welt.akt; i++) laufe(T, 0.5); assert.ok(!T.welt.akt); T.welt.zu(); };
export const hatte = (T, id) => !!T.S().alben[S('leute')]?.[S(`a-${id}`)];
// Wie viele Figuren des Pakets stehen gerade auf der Karte der Stadt?
export const zaehle = (T, f = () => true) => { const W = T.welt.figuren, L = T.L(); let n = 0; for (const q of W.figs) if (q.def.paket === 'stadtleute' && f(q)) { const p = F.stand(W, q, L); if (p && p.karte === 'stadt') n++; } return n; };
