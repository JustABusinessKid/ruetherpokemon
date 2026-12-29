// Gemeinsames der Tests des Pakets „parkapp“: Welt mit App, Gespräch durchklicken, Blatt als Text
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';

export const H = { esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), fmt: n => Math.round(n).toLocaleString('de-DE'), kopf: t => `<b>${t}</b>` };
export function los({ zeit = '10:00', n = 3, sats = 500000, ...x } = {}) {
  const T = testWelt({ sats, ...x }); T.v = T.view(undefined, undefined, undefined, n); T.welt.stelle({ zeit }); T.vor(1);
  T.st = () => T.welt.stand.pakete.parkapp; T.kueche = () => T.welt.stand.pakete.kueche; // Bestellungen, Tisch und Zettel führt die Küche
  T.app = (seite = 'start', y = {}) => { T.welt.zu(); T.welt.tun({ wirkung: { blatt: { id: 'parkapp-app', seite, ...y } } }); return T.bild(); };
  T.tu = (was, wert) => { T.welt.eigenTu(was, wert === undefined ? undefined : String(wert)); return T.welt.blatt; };
  T.bild = () => { const b = T.welt.blatt; assert.equal(b?.art, 'eigen', `kein eigenes Blatt offen: ${JSON.stringify(b)?.slice(0, 160)}`); const h = K.REG.blaetter.get(b.form).html(b, H); assert.ok(!/undefined|NaN|\[object|null/.test(h), `${b.form} ${b.seite}: ${h.match(/.{0,80}(undefined|NaN|\[object|null).{0,40}/)?.[0]}`); return h; };
  T.rede = id => { T.welt.zu(); T.welt.sprich(id); assert.equal(T.welt.blatt?.art, 'rede', `${id} sagt nichts`); return T.welt.blatt; };
  T.sag = t => { const i = T.welt.blatt.wahl.findIndex(o => o.text === t); assert.ok(i >= 0, `„${t}“ fehlt in ${T.welt.blatt.wahl.map(o => o.text).join(' | ')}`); T.welt.waehle(i); return T.welt.blatt; };
  T.hin = (ort, platz, was) => { const [x, y] = K.stellen(ort, platz || null, was)[0] ?? []; const o = K.ortDaten(ort); T.welt.versetze({ karte: o.map, at: [x ?? (o.rect[0] + o.rect[2]) / 2, y ?? (o.rect[1] + o.rect[3]) / 2] }); T.v = T.view(o.map, x ?? (o.rect[0] + o.rect[2]) / 2, y ?? (o.rect[1] + o.rect[3]) / 2, n); T.vor(0); };
  return T;
}
