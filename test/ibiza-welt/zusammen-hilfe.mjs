// Handgriffe für zusammen.test.mjs: die Gruppe an einem Ort zu einer Zeit, mit kurzen Wegen zu Zeit, Karte und Auswahl.
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { testWelt, ohneZufall } from './hilfe.mjs';

ohneZufall('weltlauf'); // Pannen kommen hier nur, wenn ein Test sie ruft (gestern liest das Programm: siehe dort)
export const THEMEN = Object.entries(K.REG.themen).map(([tag, t]) => ({ tag, id: t.id }));
export function bei(ort, { zeit = '12:00', tag = 'di', wetter = 'schoen', ...x } = {}) {
  stelle({ versatz: 0 });
  const T = testWelt({ ...x, wetter }), id = ort === '@zimmer' ? 'wing-3000.zimmer-3102' : ort, O = K.ORTE[id];
  T.karte = (k, a, b, n = 1) => { T.v?.ebene?.verlaesst(); T.v = T.view(k, a, b, n); T.welt.takt(16); return T.v; };
  T.v = T.view(O.map, 1, 1); T.welt.stelle({ zeit, tag });
  const G = T.welt.figuren.N.G[O.map], f = F.naheFrei(G, (O.rect[0] + O.rect[2] + 1) / 2, (O.rect[1] + O.rect[3] + 1) / 2, 14);
  for (const u of T.v.st.units) { u.x = f[0] + 0.5; u.y = f[1] + 0.5; }
  Object.defineProperty(T, 's', { get: () => T.welt.stand });
  T.sek = n => { for (let i = 0; i < n * 4; i++) { T.e.t += 250; T.welt.takt(250); } };
  T.min = n => { for (let i = 0; i < n; i++) T.vor(1); };
  T.waehle = re => { const b = T.welt.blatt, i = b?.wahl?.findIndex(o => re.test(o.text)); if (!(i >= 0)) throw new Error(`${re} fehlt: ${b?.name} „${b?.text}“ [${b?.wahl?.map(o => o.text).join(' | ')}]`); T.welt.waehle(i); if (T.welt.blatt?.dann) T.welt.weiter(); return T.welt.blatt; };
  T.welt.takt(16);
  return T;
}
