// Park-Welt, Paket „shops“: Spielstand. s.pakete.shops = { regal: [Ding | null × 6] (Plätze in der Suite), wand: [Foto × 4], fotos: [{ b: Bahn, bild }] (Abzüge: bild wie in bahnen/foto.js, cleanBild),
// pakete: [{ d: Ding, n, wo: 'hotel' | 'ausgang', ab: ms der Weltuhr, da }], post: [{ an, t }], heiss: { Ding: ms }, grab: { t, n } }
import { REG } from '../../ibiza/kern.js';
import { cleanBild } from '../bahnen/foto.js';
import { BAHNEN } from '../bahnen/plan.js';

export const PLAETZE = 6, RAHMEN = 4;
const plain = x => x && typeof x === 'object' && !Array.isArray(x), zahl = (v, a, b) => (Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : a), liste = v => (Array.isArray(v) ? v : []), ding = d => typeof d === 'string' && d.startsWith('shops-') && (!REG.dinge.size || REG.dinge.has(d));
const fotos = v => liste(v).filter(f => plain(f) && Object.hasOwn(BAHNEN, f.b)).map(f => ({ b: f.b, bild: cleanBild(f.bild) })).filter(f => f.bild);
export function cleanShops(raw) {
  const r = plain(raw) ? raw : {}, nur = (o, f) => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(f));
  return { regal: Array.from({ length: PLAETZE }, (_, i) => (ding(liste(r.regal)[i]) ? r.regal[i] : null)), wand: fotos(r.wand).slice(0, RAHMEN), fotos: fotos(r.fotos).slice(-24),
    pakete: liste(r.pakete).filter(p => plain(p) && ding(p.d)).slice(-30).map(p => ({ d: p.d, n: Math.round(zahl(p.n, 1, 99)), wo: p.wo === 'ausgang' ? 'ausgang' : 'hotel', ab: zahl(p.ab, 0, 1e15), da: !!p.da })),
    post: liste(r.post).filter(p => plain(p) && typeof p.an === 'string').slice(-10).map(p => ({ an: p.an.slice(0, 12), t: Math.round(zahl(p.t, 0, 1e6)) })),
    heiss: Object.fromEntries(Object.entries(nur(r.heiss, ([d]) => ding(d))).map(([d, m]) => [d, zahl(m, 0, 1e15)])), grab: { t: Math.round(zahl(r.grab?.t, 0, 1e6)), n: Math.round(zahl(r.grab?.n, 0, 9)) } };
}
export const stand = k => (Array.isArray(k.s.pakete.shops?.regal) ? k.s.pakete.shops : (k.s.pakete.shops = cleanShops(k.s.pakete.shops)));
