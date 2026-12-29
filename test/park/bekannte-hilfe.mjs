// Paket „bekannte“: gemeinsamer Spielhelfer der Tests bekannte-*.test.mjs (Muster: test/ibiza-welt/familie-geschichten.test.mjs)
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';

export { K, F };
export function spiel({ zeit = '11:00', karte = 'park', x = 288, y = 196, r = 0, n = 1, wetter = 'schoen', team = ['micha'], ...rest } = {}) {
  stelle({ versatz: 0 });
  const w = { r }, T = testWelt({ team, sats: 20_000, wetter, ...rest, rng: () => w.r });
  T.wuerfel = v => { w.r = v; };
  T.v = T.view(karte, x, y, n); T.welt.stelle({ zeit, wetter }); T.lauf = (ms = 100) => { T.e.t += ms; T.welt.takt(ms); }; T.lauf();
  T.s = () => T.welt.stand; T.z = () => T.s().pakete.bekannte; T.merk = f => T.s().merk[`bekannte-${f}`] || {}; T.hat = d => K.hat(T.s(), d); T.album = e => T.s().alben['bekannte-album']?.[`bekannte-a-${e}`] != null;
  T.geh = (k, a, b) => { if (T.v) T.v.ebene.verlaesst(); T.v = T.view(k, a, b, n); T.lauf(); };
  T.sprich = f => { T.welt.zu(); T.welt.sprich(`bekannte-${f}`); return T.text(); };
  T.text = () => T.welt.blatt?.text || '';
  T.wahl = re => { const b = T.welt.blatt; assert.ok(b?.wahl, `kein Gespräch offen (${re})`); const i = b.wahl.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `${re} fehlt in: ${b.wahl.map(o => o.text).join(' | ')} (${b.text})`); assert.ok(!b.wahl[i].aus, `${b.wahl[i].text} ist gesperrt: ${b.wahl[i].grund}`); T.welt.waehle(i); return T.text(); };
  T.kann = re => T.welt.blatt.wahl.some(o => re.test(o.text) && !o.aus);
  T.zeit = (z, x = {}) => { T.welt.zu(); T.welt.stelle({ zeit: z, ...x }); T.lauf(); };
  T.nacht = (z = '09:00') => { const t = T.welt.lage.tag; T.welt.zu(); T.welt.tun({ wirkung: { schlafe: true } }); assert.equal(T.welt.lage.tag, t + 1); T.zeit(z); };
  T.fig = id => { const f = F.figur(T.welt.figuren, `bekannte-${id}`), p = f && F.stand(T.welt.figuren, f, T.welt.lage, { n: 99 }); return p?.karte ? p : null; };
  T.gesagt = re => T.e.gesagt.some(t => re.test(t)); T.buch = re => T.s().buch.some(e => re.test(e.text)); T.zustaende = () => { T.lauf(6000); return [...K.aktivVon(T.s())]; };
  return T;
}
