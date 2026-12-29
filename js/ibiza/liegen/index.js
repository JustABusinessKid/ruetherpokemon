// Ibiza-Welt, Paket „liegen“ (Punkte 25, 27, 28): „Liege frei!“ (auch zwischen zwei Spielern), Trinkgeld und Ruf, Hildegard hamstert.
// Dieses Paket gehört einem Agenten: liegen.js (25), online.js (Art ibiza-liege), ruf.js (27), hamstern.js (28), hilfe.js. Übergabe: docs/ibiza/liegen.md.
// Kein DOM und kein window auf oberster Ebene.
import { liegen, LIEGEN_ORTE, ART, liegeInfo, minute as liegenMinute, ortBetreten } from './liegen.js';
import { ruf, ZAHLT, minute as rufMinute } from './ruf.js';
import { hamstern, LAGERBAR, MAHL, altern, minute as hamsterMinute } from './hamstern.js';
import { minute as schirmMinute, clean as schirmClean, SPRUECHE } from './schirm.js'; // der Sonnenschirm an der eigenen Liege
import { liegeArt } from './online.js';
import { gib } from '../kern.js';
import { P, plain, sag, flPlus } from './hilfe.js';

const fin = v => typeof v === 'number' && Number.isFinite(v);
const zahl = (v, a, b, d = 0) => (fin(v) ? Math.max(a, Math.min(b, v)) : d);
const zeiten = o => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(([key, v]) => liegeInfo(key) && fin(v)).slice(0, 40));
// Eigener Teil im Spielstand: lg = wann an der eigenen Liege zuletzt ein Gast war · ol = „Liege frei!“ gerufen · post = letzte gelesene Notiz · jetzt = Liege,
// auf der die Gruppe liegt · auf = Hildegards Auftrag · lager = [[Ding, Anzahl, Urlaubstag]] · zk, st, std, best, tratsch = Stand der Gerüchte (ruf.js) · kl = Liegen mit Krämers Klammer
// tw = nur aus Ständen bis zum 28.12.2026 (damals wi): so viele eigene Handtücher hatte der Wind, zurueckVomWind gibt sie heraus
export function clean(raw) {
  const r = plain(raw) ? raw : {}, a = r.auf, wi = plain(r.wi) ? r.wi : {}, tw = Math.floor(zahl(r.tw, 0, 12)) || (Array.isArray(wi.weg) ? wi.weg : []).filter(x => Array.isArray(x) && x[1] === '').length;
  return {
    lg: zeiten(r.lg), ol: zeiten(r.ol), post: zahl(r.post, 0, 1e14), jetzt: typeof r.jetzt === 'string' && liegeInfo(r.jetzt) ? r.jetzt : '',
    auf: plain(a) && fin(a.tag) && Object.hasOwn(MAHL, String(a.mahl)) ? { tag: a.tag, mahl: a.mahl, ok: !!a.ok, ist: Object.fromEntries(LAGERBAR.filter(d => plain(a.ist) && a.ist[d] > 0 && fin(a.ist[d])).map(d => [d, Math.min(99, Math.floor(a.ist[d]))])) } : null,
    lager: (Array.isArray(r.lager) ? r.lager : []).filter(e => Array.isArray(e) && LAGERBAR.includes(e[0]) && fin(e[1]) && e[1] >= 1 && fin(e[2])).slice(-40).map(e => [e[0], Math.min(99, Math.floor(e[1])), Math.floor(e[2])]),
    zk: Object.fromEntries(ZAHLT.map(([key]) => [key, plain(r.zk) ? zahl(r.zk[key], 0, 1e9) : 0])), st: Math.round(zahl(r.st, -2, 3)), std: Math.floor(zahl(r.std, 0, 25)), best: Math.floor(zahl(r.best, 0, 1e6)),
    tratsch: (Array.isArray(r.tratsch) ? r.tratsch : []).filter(x => ZAHLT.some(z => z[0] === x)).slice(-4),
    kl: [...new Set([...(Array.isArray(r.kl) ? r.kl : []), ...Object.entries(plain(wi.mit) ? wi.mit : {}).filter(([, v]) => v === 'klammer').map(([key]) => key)])].filter(key => typeof key === 'string' && liegeInfo(key)).slice(0, 40), ...(tw && { tw }), ...schirmClean(r),
  };
}

function zurueckVomWind(k) {
  const n = P(k).tw;
  if (!n) return;
  delete P(k).tw;
  const d = gib(k.s, 'handtuch', n);
  if (d < n) flPlus(k, 'liegen-abgabe', n - d); // mehr als drei trägt keiner
  sag(k, `${n > 1 ? 'Deine Handtücher sind' : 'Dein Handtuch ist'} wieder da${d < n ? ', der Rest liegt an der Handtuchausgabe' : ''}. Gewaschen. Keiner fragt, wo es war.`);
}

const alle = (...teile) => { // Daten der drei Teile zusammensetzen: Listen hintereinander, Objekte zusammen
  const out = {};
  for (const t of teile) for (const [key, v] of Object.entries(t)) out[key] = Array.isArray(v) ? [...(out[key] || []), ...v] : { ...out[key], ...v };
  return out;
};
export default {
  id: 'liegen',
  ...alle(liegen, ruf, hamstern, { sprueche: SPRUECHE }),
  clean,
  online: { kinds: { [ART]: liegeArt({ orte: LIEGEN_ORTE }) } },
  on: { minute(k) { zurueckVomWind(k); schirmMinute(k); liegenMinute(k); hamsterMinute(k); rufMinute(k); }, ort: ortBetreten, tag: altern },
};
