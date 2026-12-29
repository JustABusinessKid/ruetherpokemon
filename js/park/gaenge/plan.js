// Ebenen im Parkplan: Gänge, Strom, Wasser, Wärme, Daten, Sicherheit, Rettung. Leitungen kommen lebend aus dem Rechenkern (js/park/sim/netze linien), Defektes steht als Punkt.
import { PARK } from '../daten.gen.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { hat } from '../../ibiza/kern.js';
import { linien } from '../sim/netze/index.js';
import { park, stoerfaelle } from '../simwelt.js';
import { KNOTEN, KANTEN, ZUGAENGE, TORE, FELD } from './netz.js';
import { gesperrt, torGrund, lies, stelleVon } from './stand.js';

const f = p => [p[0] / FELD, p[1] / FELD], mitte = o => [(o.rect[0] + o.rect[2]) / 2, (o.rect[1] + o.rect[3]) / 2];
const raeume = art => Object.entries(ORTE).filter(([id, o]) => id.startsWith('park-gaenge.') && o.kind === art).map(([, o]) => mitte(o));
const NETZE = [['strom', 'Strom', '#ffe14d', ['strom']], ['wasser', 'Wasser', '#43b7ff', ['wasser', 'trinkwasser']], ['waerme', 'Wärme', '#ff7a4d', ['waerme', 'kaelte']], ['daten', 'Daten', '#b48cff', ['daten']]];
/** Welche Ebene welche Netze zeigt; die Linien hat linien() */
export function planEbenen(karte, k) {
  if (karte !== 'park' || !hat(k.s, 'generalschluessel')) return []; // Gäste sehen auf dem Plan keine Servicegänge
  const S = park(k), zu = gesperrt(k); let L = null; try { L = S?.z?.m?.netze ? linien(S.z.m.netze, { PARK, lies: S.lies }) : null; } catch { /* ohne Netze bleiben die Ebenen aus */ }
  const E = [{ id: 'gaenge-gaenge', name: 'Gänge', farbe: '#e8d3a0', linien: KANTEN.filter((_, i) => !zu.includes(i)).map(q => [KNOTEN[q.a], KNOTEN[q.b]]), punkte: ZUGAENGE.map(z => z.at) }];
  if (L) for (const [id, name, farbe, netze] of NETZE) { const l = netze.flatMap(n => L[n]); E.push({ id: `gaenge-${id}`, name, farbe, linien: l.filter(q => q.art !== 'anschluss' && q.zustand !== 'defekt').map(q => q.punkte.map(f)), punkte: l.filter(q => q.zustand === 'defekt').map(q => { const [a, b] = q.punkte.map(f); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }) }); }
  const fall = stoerfaelle(k);
  E.push({ id: 'gaenge-sicherheit', name: 'Sicherheit', farbe: '#6fb1ff', linien: zu.map(i => [KNOTEN[KANTEN[i].a], KNOTEN[KANTEN[i].b]]), punkte: [...PARK.sicherheit.sektortore.map(t => f(t.at)), ...TORE.filter(t => torGrund(k, t.nr)).map(t => t.at), ...raeume('zentrale'), ...raeume('bereitschaft')] });
  E.push({ id: 'gaenge-rettung', name: 'Rettung', farbe: '#ff5a5a', linien: PARK.sicherheit.notausgaenge.map(p => { const q = f(p), z = ZUGAENGE.reduce((a, b) => (Math.hypot(b.at[0] - q[0], b.at[1] - q[1]) < Math.hypot(a.at[0] - q[0], a.at[1] - q[1]) ? b : a)); return [q, z.at]; }).filter(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 60),
    punkte: [...PARK.sicherheit.notausgaenge.map(f), ...PARK.sicherheit.sammelplaetze.map(p => f(p.at)), ...PARK.sicherheit.defibrillatoren.map(f), mitte(ORTE['park.heli']), ...['park.medizin-1', 'park.medizin-2', 'park.sanitaet'].filter(id => ORTE[id]).map(id => mitte(ORTE[id])), ...fall.map(a => [a.ort.x, a.ort.y])] });
  const kaputt = (lies(k, 'netze')?.wartung?.schaeden || []).map(s => ({ at: stelleVon(s.kante).at, l: s.kante.split('-').map(p => f(p.split('/').map(Number))) })); // eigene Ebene in Rot, zuletzt und damit obenauf: In der Farbe der Leitung fiele der Punkt nicht auf
  if (kaputt.length) E.push({ id: 'gaenge-schaden', name: `Schaden (${kaputt.length})`, farbe: '#ff2a1f', linien: kaputt.map(q => q.l), punkte: kaputt.map(q => q.at) });
  return E;
}
