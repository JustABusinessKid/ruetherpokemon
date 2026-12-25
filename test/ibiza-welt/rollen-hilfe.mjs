// Handgriffe für rollen-*.test.mjs: Rolle anziehen, eine bestimmte Antwort geben, am nächsten Tag weitermachen.
import * as K from '../../js/ibiza/index.js';
import { bei } from './zusammen-hilfe.mjs';
import { ding } from '../../js/ibiza/rollen/rolle.js';

export { K };
export const S = T => T.s.pakete.rollen;
// immer: 0 = jeder Wurf gelingt, 1 = jeder misslingt
export function als(r, { ort = 'pool-palace', zeit = '10:30', immer = 0, team = ['hildegard', 'christian', 'viktor'], ...x } = {}) {
  const W = { wurf: immer ? 0.99 : 0.01 }, T = bei(ort, { zeit, team, rng: () => W.wurf, ...x });
  T.W = W; if (r) zieh(T, r); return T;
}
export function zieh(T, r) { K.gib(T.s, ding(r), 1); K.trage(T.s, ding(r)); T.min(1); return T; }
export function wirke(T, w) { const k = T.welt.kontext(); K.wirke(w, k); return { k, meld: k.meld.map(m => m.text || '').join(' ') }; }
// Antwort mit diesem Text auf das Anliegen <id> (Wache rollen-a-<id> oder rollen-<id>)
export function antwort(T, id, re) {
  const R = K.REG.wachen.get(`rollen-a-${id}`) || K.REG.wachen.get(`rollen-${id}`), k = T.welt.kontext(), l = R.folge.rede.flatMap(e => e.wahl).filter(o => re.test(o.text) && K.gilt(o.wenn, k));
  if (l.length !== 1) throw new Error(`${id} ${re}: ${l.length} Antworten`);
  K.wirke(l[0].wirkung, k); T.min(1); return k.zt || (typeof l[0].sagt === 'function' ? l[0].sagt(k) : l[0].sagt);
}
export function tagWeiter(T, tag, zeit = '09:00') { T.welt.stelle({ zeit, tag }); T.min(1); return T; }
export const punkt = (T, id) => K.gilt(K.REG.punkte.get(`rollen-${id}`).wenn, T.welt.kontext());
export const laeuft = (T, id) => T.welt.lage.ereignisse.includes(`rollen-${id}`);
export const texte = T => T.e.gesagt.splice(0).join('\n');
