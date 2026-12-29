// Park-Welt, Paket „besucher“: die Schlangen vor den Türen. Wie viele anstehen, sagt die Simulation (Bahnen, Kiosk, Stände, Vorplatz); für Tische und Toiletten rechnet sie
// nur Köpfe im Haus, dort steht erst jemand draußen, wenn es drinnen eng wird. Gezeigt wird ein Teil: Der Rest einer Bahn steht drinnen im Wartebereich (./drinnen.js).
// Schlange = { key, stelle (Ort der Simulation), plaetze: [[x, y] …] vom Anfang her, leute: [Kopf …], soll, je (ms je Aufrücken), zu, naechst }
import { rnd } from '../../ibiza/kern.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { ORTE as STELLEN } from '../sim/gaeste/index.js';
import { geo, in_, neueGruppe, setzeWeg, wurf, ruecke, schicke, zielVon, zielNeu, losVon, VORP, ACHSEN } from './menge.js';
import { stelleIn } from './abstand.js';

const LANG = { fahrt: 24, theke: 14, stand: 8, gastro: 8, wc: 6, shop: 4, info: 3, einlass: 0 /* so lang wie seine Reihe */ };                  // so viele Köpfe stehen draußen höchstens
const TEIL = { fahrt: 0.22, theke: 0.5, stand: 0.5 };                                              // Anteil der Wartenden, der draußen steht
const REIHEN = Object.fromEntries(Object.entries(ACHSEN).map(([key, { reihe }]) => [key, reihe.flatMap(([x, y], i) => { // je Feld ein Paar, von Knick zu Knick
  if (!i) return [[x, y]]; const [a, b] = reihe[i - 1], n = Math.round(Math.hypot(x - a, y - b)); return Array.from({ length: n }, (_, q) => [a + (x - a) * (q + 1) / n, b + (y - b) * (q + 1) / n]);
})]));
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));

const PLAETZE = new Map();
// Die gebackenen Stellen (ein bis acht), danach so lange geradeaus weiter, wie frei ist; stößt sie an, knickt sie ab. Zwei stehen nebeneinander
function plaetze(key, start, n, frei, weg = [0, 1]) {
  if (PLAETZE.has(key)) return PLAETZE.get(key);
  const mitte = start.map(p => [p[0], p[1]]), da = new Set(mitte.map(p => `${Math.floor(p[0])},${Math.floor(p[1])}`)), out = []; let [dx, dy] = mitte.length > 1 ? [Math.sign(mitte.at(-1)[0] - mitte.at(-2)[0]), Math.sign(mitte.at(-1)[1] - mitte.at(-2)[1])] : weg;
  while (mitte.length < n / 2) {
    const [x, y] = mitte.at(-1), r = [[dx, dy], [dy, dx], [-dy, -dx]].find(([a, b]) => (a || b) && frei(x + a, y + b) && !da.has(`${Math.floor(x + a)},${Math.floor(y + b)}`)); if (!r) break;
    [dx, dy] = r; mitte.push([x + dx, y + dy]); da.add(`${Math.floor(x + dx)},${Math.floor(y + dy)}`);
  }
  mitte.forEach(([x, y], i) => { const [a, b] = mitte[i + 1] || mitte[i - 1] || [x, y + 1], qx = Math.abs(b - y) > 0.1 ? 0.3 : 0, qy = Math.abs(a - x) > 0.1 ? 0.3 : 0, w = (rnd(i, x, y) - 0.5) * 0.24; for (const s of [-1, 1]) { const px = x + s * qx + (qy ? w : 0), py = y + s * qy + (qx ? w : 0); out.push(frei(px, py) ? [px, py] : [x, y]); } });
  PLAETZE.set(key, out); return out;
}

/** Je Parkminute: welche Schlangen es im Ausschnitt R gibt und wie lang sie sein sollen. G = lies('gaeste'), zu(name): steht die Stelle gerade? */
export function stelleAn(M, G, R, frei, zu = () => false) {
  M.schlangen ??= new Map(); const neu = new Set();
  const auf = (key, ziel, start, typ, soll, steht, je, weg) => {
    const p0 = start[0]; if (!in_(R, p0[0], p0[1])) return; neu.add(key); let S = M.schlangen.get(key);
    const pl = plaetze(key, start, LANG[typ] ?? 40, frei, weg); soll = Math.min(pl.length, Math.round(soll));
    if (!S) { M.schlangen.set(key, S = { key, typ, ziel, plaetze: pl, leute: [], naechst: M.takt + 1500, je }); while (S.leute.length < soll) stell(M, S, neueGruppe(M).koepfe, true); }
    S.soll = Math.min(soll, S.plaetze.length); S.zu = steht; S.je = je;
  };
  for (const T of geo().tueren) {
    const l = T.stellen.map(o => G.orte[o.i]).filter(Boolean), start = ORTE[`park.${T.key}`].spots.schlange, o = l.reduce((a, b) => (b.schlange > (a?.schlange ?? -1) ? b : a), null), typ = T.stellen.find(s => s.i === o?.nr)?.typ; if (!o) continue;
    const voll = o.plaetze ? 1 - o.frei / o.plaetze : 0, minuten = o.proStunde || 600;
    const soll = typ === 'fahrt' ? l.reduce((n, q) => n + (q.typ === 'fahrt' ? q.schlange : 0), 0) * TEIL.fahrt : typ === 'theke' ? o.schlange * TEIL.theke : typ === 'info' ? Math.min(3, G.zufriedenheit.unzufrieden * 12) : o.offen && typ !== 'hotel' && typ !== 'lounge' ? klemm((voll - (typ === 'wc' ? 0.3 : 0.8)) / 0.2, 0, 1) * LANG[typ] : 0;
    auf(T.key, zielVon(o.name), start, typ, typ === 'fahrt' || o.offen ? soll : 0, !o.offen || o.steht || zu(o.name), klemm(2_400_000 / minuten, 1100, 5000));
  }
  for (const o of G.staende || []) { const s = STAND.get(o.nr), z = s && STELLEN.find(q => q.typ === 'stand' && q.name === `Mobiler Stand ${o.nr}`); if (!s || z?.ab !== o.abschnitt) continue; const r = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => [a, b, [1, 2, 3].filter(i => frei(s[0] + a * i, s[1] + b * i)).length]).sort((a, b) => b[2] - a[2])[0]; if (r[2]) auf(`stand-${o.nr}`, zielVon(z.name), [[s[0] + r[0] * 1.1, s[1] + r[1] * 1.1]], 'stand', o.schlange * TEIL.stand, false, 2600, r); }
  const vor = G.vorDemTor; // vor dem Stahltor: Kassen und drei Achsen. Ist der Einlass zu, steht alles
  auf('kassen', { name: 'Tageskassen', ab: VORP, typ: 'kasse' }, ORTE['park.kassen'].spots.schlange, 'kasse', G.einlass.offen || vor ? klemm(vor / 25, vor ? 2 : 0, 14) : 0, vor === 0, 3200);
  for (const [key, { teil }] of Object.entries(ACHSEN)) auf(key, { name: 'Einlass', ab: VORP, typ: 'einlass' }, REIHEN[key], 'einlass', Math.max(vor / 5 * teil, vor ? 2 : 0), !G.einlass.offen, 600 / teil);
  for (const [k, S] of M.schlangen) if (!neu.has(k)) M.schlangen.delete(k);
}
const STAND = new Map(Object.entries(ORTE).filter(([k]) => k.startsWith('park.')).flatMap(([, o]) => (o.spots?.stand || []).map(s => [s[3], s])));

function stell(M, S, koepfe, sofort = false) { for (const k of koepfe) { const p = S.plaetze[Math.min(S.leute.length, S.plaetze.length - 1)]; k.hinten = 0; k.schaut = 0; if (sofort) { k.x = p[0]; k.y = p[1]; } S.leute.push(k); } }
/** Je Bild: aufrücken, wer dran ist, geht hinein; hinten kommt jemand dazu oder gibt auf */
export function rueckeAuf(M, dt, frei, einheiten, einlass = null) {
  for (const S of M.schlangen?.values() || []) {
    if (!S.zu && S.leute.length && M.takt >= S.naechst) {
      S.naechst = M.takt + S.je * (0.7 + 0.6 * wurf(M)); const n = Math.min(S.leute.length, S.typ === 'fahrt' || S.typ === 'einlass' ? 2 : 1), koepfe = S.leute.splice(0, n), T = geo().tuer.get(S.key), g = neueGruppe(M, 'paar'); g.koepfe = koepfe; koepfe.forEach((k, i) => { k.seit = i ? 0.35 : -0.35; }); g.quer = 0;
      if (S.typ === 'einlass') { g.ab = VORP; g.ziel = zielNeu(M, VORP); setzeWeg(g, [[koepfe[0].x, koepfe[0].y], ...ACHSEN[S.key].durch]); M.gruppen.push(g); einlass?.(g); }
      else if (T) { g.ab = T.ab; g.ziel = S.ziel; g.dann = 'rein'; setzeWeg(g, [[koepfe[0].x, koepfe[0].y], [T.tx, T.ty]]); M.gruppen.push(g); }
      else if (losVon(M, g, frei, koepfe[0].x, koepfe[0].y)) { for (const k of koepfe) { k.fig.def = { look: { ...k.fig.def.look, hand: 'tuete' } }; k.fig.look = k.fig.vorrat = null; } M.gruppen.push(g); } // am Stand: mit etwas in der Hand weiter
    }
    if (M.takt >= (S.ruf || 0)) { S.ruf = M.takt + 1600 + 1200 * wurf(M);
      if (S.leute.length < Math.min(S.soll, S.plaetze.length)) { const [x, y] = S.plaetze[Math.min(S.leute.length, S.plaetze.length - 1)], g = S.typ === 'einlass' || S.typ === 'kasse' ? null : M.gruppen.filter(g => !g.fest && !g.dann && !g.draussen && !g.wartet && g.ab >= 0 && Math.hypot(g.x - x, g.y - y) < 16).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (g) { g.wartet = true; if (!schicke(M, g, S.ziel.key ? S.ziel : { ...S.ziel, key: S.key }, frei)) g.wartet = false; } }
      else if ((S.leute.length > S.soll + 4 || S.leute.length > S.plaetze.length) && S.typ !== 'einlass') { const g = neueGruppe(M, 'paar'); g.koepfe = S.leute.splice(-2); g.koepfe.forEach((k, i) => { k.seit = i ? 0.35 : -0.35; }); if (losVon(M, g, frei, g.koepfe[0].x, g.koepfe[0].y)) M.gruppen.push(g); } // gibt auf
    }
    S.leute.forEach((k, i) => { const p = stelleIn(S, i); k.tx = p[0]; k.ty = p[1]; const v = S.plaetze[klemm(i - 2, 0, S.plaetze.length - 1)]; k.schaut = i > 1 && Math.abs(v[0] - p[0]) > 0.3 ? v[0] - p[0] : 0; ruecke(k, 1.5, dt, einheiten); });
  }
}
export const anstehend = M => { let n = 0; for (const S of M.schlangen?.values() || []) n += S.leute.length; return n; };
