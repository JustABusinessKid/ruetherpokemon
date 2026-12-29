// Park-Welt, Paket „besucher“: die Gäste in den Häusern. An den Tischen sitzen so viele, wie die Simulation dort zählt, in den Wartebereichen steht die Schlange der Bahn,
// in den Läden stöbern sie, auf den Toiletten ist Durchgang. Wer kommt, kommt durch die Tür, wer geht, geht durch die Tür. Hotels und Unterkünfte gehören dem Paket „hotels“.
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { KARTEN as ZUSATZKARTEN } from '../karten/index.js';
import { dichte, schlange, offen, licht } from '../simwelt.js';
import { findPath } from '../../quest/path.js';
import { neueGruppe, setzeWeg, richte, ruecke, wurf } from './menge.js';
import { stelleIn } from './abstand.js';
import { hashStr, rnd } from '../../ibiza/kern.js';

const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), NICHT = /^park$|gaenge|^park-(u-|zentrale|werkstatt|lager|energie|kantine|sanitaet|lounge$|eiskiosk|leuchtturm-(gondel|og1)|info-|medizin-)|hotel/, HINTEN = /\.(lager|kueche|spuel|kuehl|technik|personal|pause)/;
// Welche Bahn in welchem Raum wartet: [Kennung, wie viele der Schlange schon weiter vorn im nächsten Haus stehen, Reihenfolge der Stellen (-1: die höchste Nummer ist vorn), welche Stellen]
const REIHE = {
  'park-giesshalle': [['bahnen-dive', 0, -1]], 'park-warte-dive': [['bahnen-dive', 50, -1]], 'park-turbinenhalle': [['bahnen-mlc', 0, -1]], 'park-warte-mlc': [['bahnen-mlc', 36, -1]], 'park-inka-station': [['bahnen-inka', 0, 1]], 'park-familien-station': [['bahnen-familie', 0, 1]],
  'park-schweber-station': [['bahnen-schweber', 0, 1]], 'park-rafting-station': [['bahnen-rafting', 0, 1]], 'park-schmugglergrotte': [['bahnen-grotte', 0, 1]], 'park-kontorhaus': [['bahnen-rundfahrt', 0, 1]], 'park-leuchtturm': [['bahnen-turm', 0, 1]],
  'park-pyramide': [['bahnen-grabkammern', 0, 1, s => s[3] === 'grabkammern'], ['bahnen-wildwasser', 0, 1, s => s[3] === 'wildwasserbahn']],
  'park-polarhalle': [['bahnen-flug', 0, 1, (s, o) => /\.flug/.test(o)], ['bahnen-eis', 0, 1, (s, o) => /\.eis-/.test(o)], ['bahnen-nordlicht', 0, 1, (s, o) => /\.legende/.test(o)]],
};
const EINSTIEG = { 'bahnen-flug': /\.flug/, 'bahnen-eis': /\.eis-/, 'bahnen-nordlicht': /\.legende/, 'bahnen-grabkammern': /\.grabkammern/, 'bahnen-wildwasser': /\.grabkanal/ };
export const KARTEN = Object.keys(ZUSATZKARTEN).filter(k => !NICHT.test(k));

const PLAENE = new Map();
/** Was es in einem Haus für Gäste gibt: { tische: [{ wo, plaetze }], steher: [{ wo, x, y }], reihen: [{ id, ab, plaetze, ziel }], tueren, wo: [Räume mit eigener Zahl] } */
export function planVon(karte) {
  if (PLAENE.has(karte)) return PLAENE.get(karte);
  const l = Object.entries(ORTE).filter(([k, o]) => o.map === karte && !HINTEN.test(k) && !o.tags?.some(t => t === 'nur-personal' || t === 'verboten' || t === 'personal')), R = REIHE[karte] || [], alle = was => l.flatMap(([k, o]) => (o.spots?.[was] || []).map(s => [s, k]));
  const eigen = k => (dichteWo.has(k) ? k : karte), P = { tische: [], steher: [], reihen: [], tueren: alle('tuer').map(([s]) => [s[0], s[1]]), wc: alle('wc').map(([s]) => s), becken: alle('geraet').filter(([s]) => s[2] === 'waschbecken').map(([s]) => s) };
  for (const [k, o] of l) {
    const frei = (o.spots?.sitz || []).map(s => [s[0], s[1]]), nimm = (x, y, r) => { const t = frei.filter(s => Math.hypot(s[0] - x, s[1] - y) < r).sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y)).slice(0, 5); for (const s of t) frei.splice(frei.indexOf(s), 1); return t; };
    for (const t of o.spots?.tisch || []) { const p = nimm(t[0], t[1], 1.45); if (p.length) P.tische.push({ wo: eigen(k), x: t[0], y: t[1], plaetze: p }); }
    while (frei.length) { const [x, y] = frei[0]; P.tische.push({ wo: eigen(k), x, y: y + 0.6, plaetze: nimm(x, y, 1.3) }); }
    for (const was of ['regal', 'verkauf', 'aussicht', ...(R.length || karte === 'park-kassen' ? [] : ['theke'])]) for (const s of o.spots?.[was] || []) P.steher.push({ wo: eigen(k), x: s[0], y: s[1], was });
  }
  for (const [id, ab, vorn, mit] of R) {
    const s = alle('schlange').filter(([s, k]) => !mit || mit(s, k)).map(([s]) => s).sort((a, b) => ((a[2] ?? 0) - (b[2] ?? 0)) * vorn), e = alle('einstieg').filter(([, k]) => !EINSTIEG[id] || EINSTIEG[id].test(k)).map(([s]) => s);
    if (s.length) P.reihen.push({ id, ab, plaetze: s.map(q => [q[0], q[1]]), ziel: e.map(q => [q[0], q[1]]) });
  }
  if (!R.length) { const je = new Map(); for (const [s, k] of alle('schlange')) { const key = eigen(k); if (!je.has(key)) je.set(key, []); je.get(key).push(s); } for (const [wo, s] of je) P.reihen.push({ id: null, wo, ab: 0, plaetze: s.sort((a, b) => (a[2] ?? 0) - (b[2] ?? 0)).map(q => [q[0], q[1]]), ziel: [] }); }
  if (karte === 'park-kassen') P.reihen.push({ id: 'kassen', ab: 0, plaetze: [[6, 4.4], [4, 4.4], [6, 3.5], [4.6, 3.5], [6, 2.6], [5, 2.6], [7.4, 3], [7.4, 2.2]], ziel: [] });
  if (karte === 'park-polarhalle') { const s = ORTE['park-polarhalle.eisbar'].spots.schlange; P.reihen.push({ id: null, wo: 'park-polarhalle.eisbar', ab: 0, plaetze: s.map(q => [q[0], q[1]]), ziel: [] }); }
  PLAENE.set(karte, P); return P;
}
const dichteWo = new Set(['park-pyramide.tempelsaal', 'park-pyramide.tempelwaechter', 'park-polarhalle.eisbar', 'park-polarhalle.eiswand', 'park-polarhalle.forschungslager']); // Räume, die die Simulation für sich zählt
const wcTuer = her => Object.entries(ORTE).find(([k, o]) => k.startsWith('park.wc-') && her?.karte === 'park' && her.x >= o.rect[0] && her.x < o.rect[2] + 1 && her.y >= o.rect[1] && her.y < o.rect[3] + 1)?.[0] || 'park.wc-ma';

/** Zustand eines Hauses. zahlen(k): einmal je Parkminute, schritt: je Bild */
export function neuesHaus(M, karte) { const plan = planVon(karte); for (const T of [...plan.tische, ...plan.steher]) T.g = null; M.haus = { karte, plan, voll: new Map(), reihen: [], ab: 0, strom: 0 }; return M.haus; }
export function zahlen(M, k, G) {
  const H = M.haus, P = H.plan, voll = wo => { if (!H.voll.has(wo)) { const o = wo === 'park-wc' ? wcTuer(k.s.her) : wo, d = dichte(k, o), an = d && (offen(k, o)?.offen ?? true), da = d?.personen; let f = !d ? 0 : d.frei == null ? da / 120 : da / Math.max(1, d.personen + d.frei);
    if (wo === 'park-wc') { const l = G.orte.filter(q => q.typ === 'wc'); f = 0.4 * f + 0.6 * l.reduce((n, q) => n + q.drin, 0) / l.reduce((n, q) => n + q.plaetze, 0) * 2.5; } // die Simulation schickt 28 auf einmal, dann wieder keinen: das Mittel aller Toiletten dazu
    f = klemm(f); H.voll.set(wo, d ? { f: H.alt.has(wo) ? H.alt.get(wo) * 0.6 + f * 0.4 : f, n: da, an } : null); } return H.voll.get(wo); };
  H.alt = new Map([...H.voll].filter(([, v]) => v).map(([w, v]) => [w, v.f])); H.voll.clear(); H.dunkel = licht(k, H.karte)?.licht === 'aus';
  for (const t of [...P.tische, ...P.steher]) voll(t.wo); voll(H.karte);
  P.reihen.forEach((r, i) => {
    const Q = (H.reihen[i] ||= { ...r, leute: [], naechst: M.takt + 1200, soll: 0, typ: r.id ? 'fahrt' : 'gastro', key: `${H.karte}#${i}`, drin: true }); let soll, je = 2600, zu = false;
    if (r.id === 'kassen') { soll = G.vorDemTor / 20; zu = !G.einlass.offen; }
    else if (r.id) { const S = schlange(k, r.id); soll = S ? Math.max(0, S.wartende - r.ab) : 0; je = klemm(2_400_000 / (S?.proStunde || 600), 900, 5000); zu = !(offen(k, r.id)?.offen ?? false); Q.minuten = S?.minuten; Q.app = S?.app; }
    else { const v = voll(r.wo); soll = v?.an ? klemm((v.f - (H.karte === 'park-wc' ? 0.15 : 0.35)) / 0.5) * r.plaetze.length : 0; }
    Q.soll = Math.min(r.plaetze.length, Math.round(soll)); Q.je = je; Q.zu = zu;
  });
  if (H.karte === 'park-wc') H.strom = klemm((H.voll.get('park-wc')?.f || 0) * 3, 0, 1.5);
}
const wege = (frei, a, b, B, Hh) => { const l = findPath(B, Hh, frei, Math.floor(a[0]), Math.floor(a[1]), Math.floor(b[0]), Math.floor(b[1]), 1); return l && [[a[0], a[1]], ...l.map(q => [q.x + 0.5, q.y + 0.5]), [b[0], b[1]]]; };

export function drinnen(M, dt, e) { // e = { frei, einheiten, breit, hoch, besetzt(x, y), sieht(x, y): im Bild?, sofort }
  const H = M.haus, P = H.plan; M.takt += dt; if (!P.tueren.length) return;
  const tuer = (x, y) => P.tueren.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? b : a)), weg = (a, b) => wege(e.frei, a, b, e.breit, e.hoch);
  const setz = (T, g) => { g.tisch = T; T.g = g; g.mx = T.x; g.my = T.y; g.koepfe = g.koepfe.slice(0, T.plaetze.length); g.koepfe.forEach((k, i) => { k.sitz = T.plaetze[i]; }); g.dann = 'sitzt'; };
  const stelle = (S, g) => { g.platz = S; S.g = g; g.mx = S.x; g.my = S.y; g.dann = 'steht'; };
  const herein = (ziel, g) => { let l = weg(tuer(...ziel), ziel); if (!l) return false; if (l.length > 9) { let i = l.length - 1; while (i > 0 && e.sieht(l[i][0], l[i][1])) i--; l = l.slice(i); } // große Halle: Es genügt, kurz vor dem Bildrand loszugehen
    g.quer = 0; g.hb = 1; g.hbZiel = 1; setzeWeg(g, l); richte(M, g, e.frei, null, 0, true); M.gruppen.push(g); return true; };
  const hinaus = g => { if (g.tisch) g.tisch.g = null; if (g.platz) g.platz.g = null; g.tisch = g.platz = null; const l = e.sieht(g.x, g.y) && weg([g.x, g.y], tuer(g.x, g.y)); g.dann = 'raus'; g.fest = null; if (!l) { g.fort = true; return; } g.z = 'geht'; g.quer = 0; g.hb = g.hbZiel = 1; for (const k of g.koepfe) k.sitzt = false; setzeWeg(g, l); };
  H.hinaus = hinaus;
  const frei = l => l.filter(T => !T.g && !(T.plaetze || [[T.x, T.y]]).some(p => e.besetzt?.(p[0], p[1]))), stufe = (l, i) => rnd(i, l.length, hashStr(H.karte)); // welcher Tisch zuerst voll wird: fest, sonst flackert die Verteilung
  for (const g of M.gruppen) {
    if (g.spricht > M.takt && e.einheiten?.some(u => Math.hypot(u.x - g.x, u.y - g.y) < 2.8)) g.halt = Math.max(g.halt, M.takt + 1200);
    if (g.halt > M.takt) { /* spricht gerade */ }
    else if (g.z === 'geht') {
      g.s += g.v * 0.85 * dt / 1000; if (g.dann === 'raus' && !e.sieht(g.x, g.y)) g.fort = true;
      if (g.s >= g.laenge) {
        if (g.dann === 'raus' || g.dann === 'ein') g.fort = true;
        else if (g.dann === 'reihe') { g.reihe.leute.push(...g.koepfe); g.koepfe = []; g.fort = true; }
        else if (g.dann === 'wc') { g.weg = M.takt + 5000 + 9000 * wurf(M); g.z = 'weg'; }
        else if (g.dann === 'becken') { g.z = 'steht'; g.mx = g.pts.at(-1)[0]; g.my = g.pts.at(-1)[1]; g.bis = M.takt + 2500; }
        else { g.z = g.dann; g.bis = M.takt + (g.z === 'steht' ? 15_000 + 25_000 * wurf(M) : 90_000 + 200_000 * wurf(M)); }
      }
    }
    else if (g.z === 'weg' && M.takt > g.weg) { const b = P.becken[Math.floor(wurf(M) * P.becken.length)], l = b && weg([g.x, g.y], [b[0], b[1] + 0.7]); if (l) { g.z = 'geht'; g.dann = 'becken'; setzeWeg(g, l); } else hinaus(g); } // Kabine auf, Hände waschen
    else if ((g.z === 'steht' || g.z === 'sitzt') && !g.fest && M.takt > g.bis) hinaus(g);
    if (g.tisch && e.einheiten?.some(u => g.koepfe.some(k => Math.hypot(k.sitz[0] - u.x, k.sitz[1] - u.y) < 0.4))) hinaus(g); // die Gruppe setzt sich dorthin: Man macht Platz
    if (g.halt <= M.takt || g.z !== 'geht') richte(M, g, e.frei); for (const k of g.koepfe) ruecke(k, g.v, dt, g.z === 'sitzt' ? null : e.einheiten);
  }
  M.gruppen = M.gruppen.filter(g => { if (g.fort) { if (g.tisch) g.tisch.g = null; if (g.platz) g.platz.g = null; } return !g.fort; });
  for (const Q of H.reihen) {
    const stell = n => { for (const k of neueGruppe(M).koepfe) if (n-- > 0) { const p = stelleIn(Q, Q.leute.length); k.x = p[0]; k.y = p[1]; Q.leute.push(k); } };
    if (e.sofort) while (Q.leute.length < Math.min(Q.soll, Q.plaetze.length)) stell(Math.min(Q.soll, Q.plaetze.length) - Q.leute.length);
    if (!Q.zu && Q.leute.length && M.takt >= Q.naechst) { // vorn geht es weiter: zum Einstieg, zu einem freien Tisch oder mit der Tüte hinaus
      Q.naechst = M.takt + Q.je * (0.7 + 0.6 * wurf(M)); const g = neueGruppe(M, 'paar'), k = g.koepfe = Q.leute.splice(0, Math.min(Q.leute.length, Q.id && Q.id !== 'kassen' ? 2 : 1)); k.forEach((q, i) => { q.seit = i * 0.3; q.hinten = i * 0.5; }); g.quer = 0;
      const T = Q.typ === 'gastro' && H.karte !== 'park-wc' && frei(P.tische).find(T => T.wo === Q.wo), z = T ? [T.x, T.y] : Q.ziel.length ? Q.ziel[Math.floor(wurf(M) * Q.ziel.length)] : tuer(k[0].x, k[0].y), l = e.sieht(k[0].x, k[0].y) && weg([k[0].x, k[0].y], z);
      if (l) { if (T) setz(T, g); else g.dann = Q.ziel.length ? 'ein' : 'raus'; setzeWeg(g, l); M.gruppen.push(g); }
    }
    const hin = M.gruppen.reduce((n, g) => n + (g.reihe === Q ? g.koepfe.length : 0), 0), fehlt = Q.soll - Q.leute.length - hin;
    if (M.takt >= (Q.ruf || 0)) { Q.ruf = M.takt + 1200 + 900 * wurf(M);
      if (fehlt > 0 && Q.leute.length + hin < Q.plaetze.length) { const p = Q.plaetze[Q.leute.length], g = neueGruppe(M); if (!e.sieht(p[0], p[1])) stell(fehlt); else { g.koepfe = g.koepfe.slice(0, fehlt); g.dann = 'reihe'; g.reihe = Q; herein(p, g); } }
      else if (Q.leute.length && (fehlt < -3 || Q.leute.length > Q.plaetze.length)) { const g = neueGruppe(M, 'paar'); g.koepfe = Q.leute.splice(-2); g.koepfe.forEach((q, i) => { q.seit = i * 0.4; q.hinten = 0; }); g.x = g.koepfe[0].x; g.y = g.koepfe[0].y; hinaus(g); if (!g.fort) M.gruppen.push(g); } // gibt auf
    }
    Q.leute.forEach((k, i) => { const p = stelleIn(Q, i), v = Q.plaetze[klemm(i - 1, 0, Q.plaetze.length - 1)]; k.tx = p[0]; k.ty = p[1]; k.schaut = v[0] - p[0]; ruecke(k, 1.5, dt, e.einheiten); });
  }
  if (M.takt < H.ab && !e.sofort) return; H.ab = M.takt + 900;
  const fuelle = (l, teil, tu) => { const nach = new Map(); for (const T of l) { if (!nach.has(T.wo)) nach.set(T.wo, []); nach.get(T.wo).push(T); }
    for (const [wo, t] of nach) { const v = H.voll.get(wo), soll = v?.an === false && v.n < 5 ? 0 : Math.round(klemm((v?.f || 0) * teil) * t.length), da = t.filter(T => T.g).length; let n = soll - da;
      if (n < 0 && !e.sofort) { const T = t.filter(T => T.g && !T.g.fest && T.g.z !== 'geht').sort((a, b) => a.g.bis - b.g.bis)[0]; if (T) hinaus(T.g); }
      for (const T of frei(t).sort((a, b) => stufe(t, t.indexOf(a)) - stufe(t, t.indexOf(b)))) { if (n <= 0) break; if (tu(T)) n--; if (!e.sofort) break; } } };
  fuelle(P.tische, 1.05, T => { const g = neueGruppe(M, T.plaetze.length < 3 ? 'paar' : null); setz(T, g); if (e.sofort || !e.sieht(T.x, T.y)) { g.z = 'sitzt'; g.bis = M.takt + 20_000 + 250_000 * wurf(M); richte(M, g, e.frei, null, 0, true); richte(M, g, e.frei); M.gruppen.push(g); return true; } if (herein([T.x, T.y], g)) return true; T.g = null; return false; });
  if (H.karte !== 'park-wc') fuelle(P.steher, 0.8, T => { const g = neueGruppe(M, 'paar'); if (wurf(M) < 0.4) g.koepfe.length = 1; stelle(T, g); const v = T.v ??= [[0, 0.9], [0.9, 0.4], [-0.9, 0.4], [0, 0], [0, -0.9]].map(q => [T.x + q[0], T.y + q[1]]).find(q => e.frei(...q) && weg(tuer(...q), q)) || false; if (!v) { T.g = null; return false; } g.mx = v[0]; g.my = v[1]; if (e.sofort || !e.sieht(...v)) { g.z = 'steht'; g.bis = M.takt + 30_000 * wurf(M); richte(M, g, e.frei, null, 0, true); M.gruppen.push(g); return true; } if (herein(v, g)) return true; T.g = null; return false; });
  else if (wurf(M) < H.strom * 0.5) { const z = P.wc[Math.floor(wurf(M) * P.wc.length)], g = neueGruppe(M, 'paar'); g.koepfe.length = 1; g.dann = 'wc'; if (!M.gruppen.some(q => q.kabine === z)) { g.kabine = z; herein([z[0], z[1] + 0.9], g); } }
}
