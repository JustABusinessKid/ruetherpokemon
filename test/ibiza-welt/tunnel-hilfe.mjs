// Gemeinsames der tunnel-Tests: Welt an einer Stelle aufstellen, Punkte antippen, Optionen nach Text wählen, nach versetze die Karte nachladen.
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { testWelt, ohneZufall } from './hilfe.mjs';
ohneZufall();

export const N = n => `tunnel-${n}`, ICH = 'christian';
export const S = T => T.welt.stand, M = T => S(T).pakete.tunnel || (S(T).pakete.tunnel = K.REG.pakete.get('tunnel').clean(null));
export function los({ team = [ICH, 'hildegard'], zeit = '12:00', karte = 'tunnel', at = [23, 34], rng = () => 0.1, tag = 'mi', wetter = 'schoen' } = {}) {
  stelle({ versatz: 0 }); const T = testWelt({ team, rng, wetter }); T.n = team.length; T.v = T.view(karte, at[0] + 0.5, at[1] + 0.5, T.n); T.welt.stelle({ zeit, tag, neu: true }); T.welt.takt(16); T.welt.zu(); return T;
}
export const geh = (T, karte, x, y) => { T.v = T.view(karte, x + 0.5, y + 0.5, T.n); T.e.t += 16; T.welt.takt(16); T.welt.takt(16); return T; };
export const ort = id => { const p = K.REG.punkte.get(id); assert.ok(p, `Punkt ${id} gibt es`); return p.at ? { karte: p.karte || 'out', x: p.at[0], y: p.at[1] } : F.stelleVon(p, K.ORTE); };
export const zu = (T, id) => { const s = ort(id); return geh(T, s.karte, Math.floor(s.x), Math.floor(s.y)); };
export const punkt = (T, id) => { zu(T, id); T.welt.zu(); T.welt.punkt(id); return T.welt.blatt; };
export const kann = (T, re) => !!T.welt.blatt?.wahl?.some(o => re.test(o.text) && !o.aus);
export const nimm = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)) ?? -1; assert.ok(i >= 0, `Option ${re} fehlt: ${T.welt.blatt?.text} ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt`); T.welt.waehle(i); T.e.t += 16; T.welt.takt(16); return T.welt.blatt; };
// nach versetze lädt im Spiel die App die Karte: hier von Hand
export const an = T => { const o = T.e.versetzt.at(-1); assert.ok(o, 'es wurde versetzt'); T.v = T.view(o.karte, o.x + 0.5, o.y + 0.5, T.n); T.e.t += 16; T.welt.takt(16); return o; };
export const hatte = (T, id) => S(T).alben['tunnel-unter-tage']?.[N(id)] != null;
export const laufe = (T, sek, schritt = 100) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } };
export const gesagt = T => T.e.gesagt.join(' | ');
export { K, F };
