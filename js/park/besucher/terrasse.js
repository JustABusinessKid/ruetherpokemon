// Park-Welt, Paket „besucher“: die Terrasse am Dampfkessel. Acht Tische stehen dort schon gemalt unter ihren Schirmen (tools/park/v_maschinen_orte.py TERRASSE), je zehn Hocker sind
// die 80 Außenplätze aus Detailbuch D. Es sitzen so viele da, wie die Simulation im Dampfkessel zählt: Wer kommt, kommt von der Theke, wer geht, geht zurück in den Park.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { geo, neueGruppe, setzeWeg, richte, querfeldein, losVon, naechsterWeg, in_, wurf } from './menge.js';

const H = hashStr('besucher-terrasse'), LOKAL = 'dampfkessel', JE = 5;
export const TISCHE = [[243, 317], [246, 319], [243, 313], [249, 321], [245, 316], [248, 318], [244, 310], [252, 322]];
export const HOCKER = TISCHE.map(([x, y]) => Array.from({ length: 10 }, (_, i) => { const a = (i + 0.5) / 10 * 2 * Math.PI; return [x + Math.cos(a) * 0.96, y + Math.sin(a) * 0.82] /* so eng, dass zwischen zwei Tischen 0,5 Felder bleiben */; }));
const plaetze = () => TISCHE.flatMap(([x, y], t) => [0, 1].map(h => ({ x, y, key: LOKAL, rang: rnd(t, h, H), sitze: HOCKER[t].slice(h * JE, h * JE + JE), g: null })));

/** Je Bild, nach menge.js schritt. soll: Personen im Dampfkessel, sofort: neues Bild, gleich voll besetzt */
export function terrasse(M, e, soll, sofort) {
  if (!in_(M.um, 247.5, 316, 6)) { for (const T of M.terrasse || []) if (T.g) T.g.fort = true; M.terrasse = null; return; }
  const frisch = !M.terrasse, L = (M.terrasse ||= plaetze());
  for (const T of L) if (T.g && (T.g.fort || (T.g.z !== 'sitzt' && !T.g.kommt))) { T.g.tisch = null; for (const k of T.g.koepfe) k.sitzt = false; T.g = null; } // weggeschickt oder aufgestanden
  const auf = T => { const { g } = T; g.kommt = false; g.fest = null; if (!losVon(M, g, e.frei, g.x, g.y)) g.fort = true; g.z = 'geht'; };
  for (const T of L) if (T.g?.z === 'sitzt' && e.einheiten?.some(u => T.g.koepfe.some(k => Math.hypot(k.sitz[0] - u.x, k.sitz[1] - u.y) < 0.4))) auf(T); // die Gruppe will durch: Man macht Platz
  if (!frisch && !sofort && M.takt < (M.terrasseAb || 0)) return; M.terrasseAb = M.takt + 1400;
  soll = M.sturm ? 0 : Math.min(80, soll) * (M.nass ? 0.4 : 1); soll = M.terrasseN = frisch || sofort ? soll : M.terrasseN + (soll - M.terrasseN) * 0.08; // die Simulation zählt in Kohorten zu 28: Das Bild geht langsam mit
  const da = () => L.reduce((n, T) => n + (T.g?.koepfe.length || 0), 0), voll = Math.max(2, Math.round(soll / 80 * JE)), tuer = geo().tuer.get(LOKAL);
  if (da() > (soll < 1 ? 0 : soll + JE)) { const T = L.filter(T => T.g?.z === 'sitzt' && T.g.halt <= M.takt).sort((a, b) => a.g.bis - b.g.bis)[0]; if (T) auf(T); return; }
  for (const T of L.filter(T => !T.g).sort((a, b) => a.rang - b.rang)) {
    if (da() + 2 > soll) return;
    const g = neueGruppe(M); while (g.koepfe.length < voll) g.koepfe.push(...neueGruppe(M, 'paar').koepfe); g.koepfe.length = Math.min(g.koepfe.length, voll + 1, JE); g.koepfe.forEach((k, i) => { k.sitz = T.sitze[i]; });
    Object.assign(g, { tisch: T, fest: true, thema: 'teller', mx: T.x, my: T.y, quer: 0, hb: 1, hbZiel: 1, ab: naechsterWeg(T.x, T.y).ab, bis: M.takt + 60_000 * wurf(M) }); g.ziel = { name: 'Der Dampfkessel', ab: g.ab, typ: 'platz' };
    if (frisch || sofort || !in_(M.view, T.x, T.y, 1)) g.z = 'sitzt'; else { const l = querfeldein(e.frei, tuer.tx, tuer.ty + 0.01, ...T.sitze[0]); if (!l) return; setzeWeg(g, l); g.kommt = true; }
    richte(M, g, e.frei, null, 0, true); if (g.z === 'sitzt') richte(M, g, e.frei); T.g = g; M.gruppen.push(g); if (g.kommt) return; // einer nach dem anderen
  }
}
