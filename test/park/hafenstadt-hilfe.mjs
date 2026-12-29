// Paket „hafenstadt“: gemeinsamer Spielhelfer der Tests hafenstadt-*.test.mjs
import assert from 'node:assert/strict';
import { testWelt, fakeG } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';

export { K, F };
export const H = s => `hafenstadt-${s}`;
export function spiel({ zeit = '11:00', karte = 'park', x = 181.5, y = 217.5, r = 0, n = 1, wetter = 'schoen', team = ['viktor', 'christian'], ...rest } = {}) {
  stelle({ versatz: 0 });
  const w = { r }, T = testWelt({ team, sats: 20_000, wetter, ...rest, rng: () => w.r });
  T.wuerfel = v => { w.r = v; };
  T.v = T.view(karte, x, y, n); T.welt.stelle({ zeit, wetter }); T.lauf = (ms = 100) => { T.e.t += ms; T.welt.takt(ms); }; T.lauf();
  T.s = () => T.welt.stand; T.hat = d => K.hat(T.s(), H(d)); T.flag = f => T.s().flags[H(f)]; T.album = (e, a = 'entdeckungen') => T.s().alben[H(a)]?.[H(e)] != null;
  T.geh = (k, a, b) => { T.v.ebene.verlaesst(); T.v = T.view(k, a, b, n); T.lauf(); };
  T.text = () => T.welt.blatt?.text || '';
  T.sprich = f => { T.welt.zu(); T.welt.sprich(H(f)); return T.text(); };
  T.punkt = p => { T.welt.zu(); T.welt.punkt(H(p)); return T.text(); };
  T.wahl = re => { const b = T.welt.blatt; assert.ok(b?.wahl, `kein Gespräch offen (${re})`); const i = b.wahl.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `${re} fehlt in: ${b.wahl.map(o => o.text).join(' | ')} (${b.text})`); assert.ok(!b.wahl[i].aus, `${b.wahl[i].text} ist gesperrt: ${b.wahl[i].grund}`); T.welt.waehle(i); return T.text(); };
  T.kann = re => !!T.welt.blatt?.wahl?.some(o => re.test(o.text) && !o.aus);
  T.zeit = (z, x = {}) => { T.welt.zu(); T.welt.stelle({ zeit: z, ...x }); T.lauf(); };
  T.fig = (id, i = 0) => { const f = F.figur(T.welt.figuren, i ? `${H(id)}#${i}` : H(id)), p = f && F.stand(T.welt.figuren, f, T.welt.lage, { n: 99 }); return p?.karte ? p : null; };
  T.da = e => T.welt.lage.ereignisse.includes(H(e));
  T.malt = (ebene = 'boden') => { const u = T.v.st.units[0]; T.v.st.objs ||= []; T.v.ebene.male(ebene, fakeG(), { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }, T.e.t); }; // ein Bild: Die goldene Spur läuft und endet beim Zeichnen
  T.gesagt = re => T.e.gesagt.some(t => re.test(t)); T.buch = re => T.s().buch.some(e => re.test(e.text));
  return T;
}
