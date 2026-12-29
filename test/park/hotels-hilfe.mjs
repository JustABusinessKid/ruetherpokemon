// Park-Welt, Paket „hotels“: Handgriffe für die eigenen Tests. Alles läuft durch die echte Laufzeit (createWelt), nur die Ansicht ist eine Attrappe.
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import { stelle } from '../../js/ibiza/uhr.js';

export { K };
export const S = T => T.welt.stand, PH = T => S(T).pakete.hotels;
export function frisch(zeit, wo, { n = 1, tag, ...x } = {}) { stelle({ versatz: 0 }); const T = testWelt({ team: ['christian', 'hildegard'], ...x }); steh(T, wo, n); T.welt.stelle({ zeit, ...(tag != null && { tag }), wetter: x.wetter || 'schoen' }); return T; }
export function steh(T, wo, n = 1) { // [Karte, x, y] oder [Ort, Platz, i]
  T.welt.zu?.();
  const z = typeof wo[1] === 'string' ? K.stellen(wo[0], wo[1])[wo[2] || 0] : [wo[1] + 0.5, wo[2] + 0.5], karte = typeof wo[1] === 'string' ? wo[0].split('.')[0] : wo[0];
  T.v = T.view(karte, z[0], z[1], n); T.welt.takt(16); return T;
}
export const wahl = T => (T.welt.blatt?.wahl || []).map(o => o.text);
export function waehle(T, re) { const l = T.welt.blatt?.wahl, i = l?.findIndex(o => re.test(o.text)); assert.ok(i >= 0 && !l[i].aus, `${re} in ${wahl(T).join(' | ')}${l?.[i]?.grund ? ` (${l[i].grund})` : ''}`); T.welt.waehle(i); }
export const punkt = (T, id) => { T.welt.zu(); const b = T.welt.punkt(id); return b || T.welt.akt; };
export const buch = (T, re) => S(T).buch.some(e => re.test(e.text));
export const hat = (T, id) => K.hat(S(T), id);
export const zustand = (T, id) => K.aktivVon(S(T), 'christian').includes(id);
export function fertig(T, id) { assert.equal(T.welt.akt?.id, id); for (let i = 0; i < 2000 && T.welt.akt; i++) T.vor(1); assert.ok(!T.welt.akt, `${id} geht zu Ende`); }
export const bis = (T, zeit) => { const z = K.minuten(zeit), d = T.welt.lage.tag; while (T.welt.lage.min < z && T.welt.lage.tag === d) T.vor(2); };
