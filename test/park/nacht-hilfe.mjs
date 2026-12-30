// Gemeinsames der Tests von nacht, jahreszeit und phase2: eine Uhrzeit herstellen, irgendwo stehen, Optionen nach Text wählen, echte Zeit laufen lassen
import assert from 'node:assert/strict';
import { ORTE, testWelt, fakeG } from './hilfe.mjs';
import { REG } from '../../js/park/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { ortDaten } from '../../js/ibiza/kern.js';

export const N = n => `nacht-${n}`;
export function welt({ zeit = '20:30', wetter = 'schoen', karte = 'park', x = 253.5, y = 299.5, n = 2, tag, ...rest } = {}) {
  const T = testWelt({ team: ['christian', 'hildegard', 'viktor'], ...rest, wetter }); T.n = n; T.v = T.view(karte, x, y, n); T.welt.stelle({ zeit, wetter, ...(tag && { tag }) }); T.welt.takt(16); T.welt.zu();
  T.S = () => T.welt.stand; T.L = () => T.welt.lage; return T;
}
export const um = (T, zeit) => { T.welt.zu(); T.welt.stelle({ zeit }); T.welt.takt(16); T.welt.zu(); return T; };
export const naechste = (T, zeit) => { const t = T.L().tag; um(T, zeit); if (T.L().tag === t) { T.e.t += 1410 * 5000; T.welt.takt(16); um(T, zeit); } return T; }; // in der nächsten Nacht
export const bild = T => { T.v.st.objs ||= []; T.v.st.legend ||= {}; const u = T.v.u, r = { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }; for (const e of ['boden', 'figuren', 'oben', 'ganz-oben']) T.v.ebene.male(e, fakeG(), r, T.e.t); };
export const geh = (T, karte, x, y) => { T.v = T.view(karte, x, y, T.n); T.welt.takt(16); T.welt.takt(16); return T; };
export const steht = (T, id) => { const W = T.welt.figuren, f = W.figs.find(q => q.def.id === id), p = f && F.stand(W, f, T.L()); return p ? { karte: p.karte, x: p.x, y: p.y, tut: p.e?.tut, ort: p.e?.ort } : null; };
export const waehle = (T, re) => { const w = T.welt.blatt?.wahl, i = w?.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `Option ${re} fehlt: ${T.welt.blatt?.text} ${JSON.stringify(w?.map(o => o.text))}`); assert.ok(!w[i].aus, `Option ${re} gesperrt: ${w[i].aus}`); T.welt.waehle(i); T.welt.takt(16); if (T.welt.blatt?.dann) { T.welt.weiter(); T.welt.takt(16); } return T.welt.blatt; }; // wählen und auf „Weiter“ tippen, wenn danach etwas beginnt
export const kann = (T, re) => !!T.welt.blatt?.wahl?.some(o => re.test(o.text) && !o.aus);
export const punkt = (T, id, i = 0) => { const p = REG.punkte.get(id), at = p.ort ? F.stelleVon(p, ORTE) : null, q = at ? [at.x, at.y] : Array.isArray(p.at[0]) ? p.at[i] : p.at; geh(T, at?.karte || p.karte, q[0], q[1]); T.welt.punkt(id); assert.equal(T.welt.blatt?.art, 'rede', `${id} um ${T.L().zeit}: ${T.e.gesagt.slice(-2)}`); return T.welt.blatt; };
export const sprich = (T, id) => { const p = steht(T, id); assert.ok(p, `${id} ist da`); geh(T, p.karte, p.x + 1, p.y); T.welt.sprich(T.welt.figuren.figs.find(q => q.def.id === id).id); assert.ok(T.welt.blatt, id); return T.welt.blatt; };
export const laufe = (T, sek, schritt = 100) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } };
// Die Fahrten der Bahnen wechseln unterwegs die Karte: Die Ansicht folgt, wohin die Welt die Gruppe stellt
export const folge = T => { for (const o of T.e.versetzt.splice(0)) T.v = T.view(o.karte, o.x, o.y, T.n); };
export const fertig = T => { assert.ok(T.welt.akt, `es läuft etwas: ${T.e.gesagt.slice(-2)}`); for (let i = 0; i < 400 && T.welt.akt; i++) { laufe(T, 0.5); if (T.welt.akt?.fahrt) folge(T); } assert.ok(!T.welt.akt); T.welt.zu(); };
// Bild auf dem Telefon (412 x 780, Ausschnitt 1): sechs Felder nach links und rechts, acht nach oben (darüber liegt der Horizont) und nach unten
export const imBlick = ([x, y], q) => Math.abs(q.x - x) <= 6 && q.y - y >= -8 && q.y - y <= 8;
export const treff = ort => { const O = ortDaten(ort), l = O.spots.treff || [[(O.rect[0] + O.rect[2] + 1) / 2, (O.rect[1] + O.rect[3] + 1) / 2]]; return { karte: O.map, x: l[l.length >> 1][0], y: l[l.length >> 1][1] }; }; // dorthin läuft, wer „Hin“ antippt
export const hatte = (T, sammlung, id) => !!T.S().alben[sammlung]?.[id];
export const schicht = (paket, id) => REG.pakete.get(paket).schichten.find(s => s.id === id);
