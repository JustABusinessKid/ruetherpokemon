// Park-Welt, Paket „besucher“: die Gäste im Bild. Gerechnet wird in ./menge.js und ./schlangen.js, gefragt wird die Simulation einmal je Parkminute
import * as F from '../../ibiza/figuren.js';
import { park, parkuhr, gaeste } from '../simwelt.js';
import { A } from '../sim/gaeste/netz.js';
import { HOECHST, neueMenge, schritt, zielVon, TORPLATZ } from './menge.js';
import { stelleAn, rueckeAuf, anstehend } from './schlangen.js';
import { KARTEN, neuesHaus, zahlen, drinnen } from './drinnen.js';
import * as Leben from './leben.js';
import { stand as merkzettel } from './reden.js';

export let M = neueMenge();
const sicht = { x0: 0, y0: 0, x1: 0, y1: 0 };
let min = -1, gesamt = null, liste = [], N = null, G0 = null, leute = null, fest = null, wo = null, stand = null, sofort = false, besetzt = null, faellig = null;
export const frei = (x, y) => N.frei(Math.floor(x), Math.floor(y)), sichtAuf = V => { fest = V; }, neu = () => { M = neueMenge(); min = -1; gesamt = G0 = null; }; // Tests: ein anderer Ausschnitt als der um die Gruppe

// Was die Simulation in dieser Minute sagt. Auf 1.400 Feldern stehen bei ihr oft null, dann wieder 28 Leute: Darum mittelt das Bild Abschnitt, Welt und die letzten Minuten
function minute(k, x, y) {
  const S = park(k), G = S?.lies('gaeste'), P = parkuhr(k); if (!G || !P) { M.gruppen = []; M.schlangen = null; M.dicht.fill(0); return null; }
  const um = P.tag * 1440 + P.minute; if (gesamt && (um < gesamt.um || um > gesamt.um + 3)) { Leben.vergiss(M, k.s); M = neueMenge(); gesamt = null; sofort = true; } // die Uhr ist gesprungen (Schlaf, Nachholen): neues Bild
  const neu = !gesamt; if (k.karte !== 'park' && !M.haus) neuesHaus(M, k.karte); M.tag = P.tag; M.raus = !!G.raeumung?.laeuft || P.minute >= P.zu || P.minute < 300; M.sturm = !!k.l.wetter.gewitter; M.eilig = G.raeumung?.laeuft || M.sturm ? 1.7 : M.nass ? 1.25 : 1;
  M.sperr = G.abschnitte.some(a => a.sperre !== 'frei') ? G.abschnitte.map(a => (a.sperre === 'gesperrt' ? 2 : a.sperre === 'umleitung' ? 1 : 0)).join('') : ''; M.wege.clear();
  for (const a of G.abschnitte) { const soll = (a.sperre === 'gesperrt' ? 0 : 0.55 * Math.min(a.dichte, 6) + 0.45 * G.bereiche[a.welt].dichte * (a.sperre === 'umleitung' ? 0.3 : 1)); M.dicht[a.nr] += (soll - M.dicht[a.nr]) * (neu ? 1 : 0.3); if (M.dicht[a.nr] < 0.002) M.dicht[a.nr] = 0; }
  const nah = gaeste(k, x, y, 60), n = { familie: 5, paar: 3, gruppe: 2 }; M.ziele = [];
  for (const f of nah.figuren) { n[f.art] += f.gruppen; const z = f.tut === 'geht' || f.tut === 'räumt' ? zielVon(f.ziel) : null; if (z && (!z.aus || M.raus || P.minute > 960)) M.ziele.push(z); }
  const s = n.familie + n.paar + n.gruppe; M.arten = [n.familie / s, n.paar / s, n.gruppe / s];
  M.drin = new Map(); M.zu = new Set(); for (const o of G.orte) { const z = zielVon(o.name); if (z?.key) M.drin.set(z.key, (M.drin.get(z.key) || 0) + o.drin); if (!o.offen) M.zu.add(o.name); }
  // Strom durchs Tor, Leute je Parkminute. Der erste Wert ist geschätzt, die nächsten Minuten zählen
  const st = gesamt && G.tag === gesamt.tag ? [G.gekommen - gesamt.gekommen, G.gegangen - gesamt.gegangen] : gesamt ? [0, 0] : [G.vorDemTor ? 25 : G.einlass.offen ? 12 : 0, G.imPark < 500 ? 0 : P.minute > P.zu - 40 ? 45 : P.minute > 960 ? 20 : 0];
  M.strom = M.strom.map((v, i) => Math.min(70, neu ? st[i] : v + (st[i] - v) * 0.25)); M.dicht[TORPLATZ] += (M.strom[0] + M.strom[1]) * 0.15 / A[TORPLATZ].fl;
  gesamt = { gekommen: G.gekommen, gegangen: G.gegangen, tag: G.tag, um }; M.nass = !!k.l.wetter.regen; if (M.haus) zahlen(M, k, G); return G;
}
export const lageJetzt = () => G0;

export function rechne(dt, k = null) {
  if (!G0) return; M.view = sicht; const e = { frei, u: leute[0], sofort }; if (faellig) { M.minute = faellig; faellig = null; }
  if (M.haus) { drinnen(M, Math.min(dt, 100), { frei, einheiten: leute, breit: N.w, hoch: N.h, besetzt, sofort, sieht: (x, y) => x > sicht.x0 - 1 && x < sicht.x1 + 1 && y > sicht.y0 - 1 && y < sicht.y1 + 1 }); sofort = false; if (M.minute) { Leben.minute(M, M.minute, G0, e); M.minute = null; } return; }
  const R = { x0: sicht.x0 - 6, y0: sicht.y0 - 6, x1: sicht.x1 + 6, y1: sicht.y1 + 6 }, um = M.um; dt = Math.min(dt, 100);
  if (!um || um.x0 !== R.x0 || um.y0 !== R.y0 || um.x1 !== R.x1 || um.y1 !== R.y1) { M.um = R; stelleAn(M, G0, R, frei); if (k) Leben.sonderleute(M, k(), G0, e); }
  schritt(M, dt, { view: sicht, frei, einheiten: leute, schlange: anstehend(M) }); rueckeAuf(M, dt, frei, leute); if (M.minute) { Leben.minute(M, M.minute, G0, e); M.minute = null; } sofort = false;
}
export const AUS = [18, 35, 3]; // halbe Breite, Höhe über und unter den Füßen eines gezeichneten Gasts
export default {
  id: 'besucher', karten: ['park', ...KARTEN],
  geht: neu,
  takt(c, dt) {
    const u = c.u; if (!u || !c.W) return; if (wo !== c.karte || stand !== c.s) { if (stand) Leben.vergiss(M, stand); neu(); sofort = true; wo = c.karte; stand = c.s; } N = c.W.N.G[wo]; besetzt = (x, y) => c.W && F.besetztBei(c.W, c.L, wo, [x, y]); leute = c.v.st.units;
    const V = fest || (c.view.x1 > c.view.x0 ? c.view : { x0: Math.floor(u.x) - 7, y0: Math.floor(u.y) - 12, x1: Math.floor(u.x) + 7, y1: Math.floor(u.y) + 12 }); sicht.x0 = Math.floor(V.x0); sicht.y0 = Math.floor(V.y0); sicht.x1 = Math.ceil(V.x1); sicht.y1 = Math.ceil(V.y1);
    if (Math.floor(c.L.min) !== min) { min = Math.floor(c.L.min); faellig = c.kx(); G0 = minute(faellig, u.x, u.y); M.um = null; }
    rechne(dt, c.kx); if (!G0) return; const an = !M.haus && Leben.mitlaufen(M, u, Math.min(dt, 100), frei); if (an) Leben.angekommen(M, an, frei, c); Leben.zurufe(M, c, u);
  },
  tipp: (x, y, k) => (G0 ? Leben.tipp(M, x, y, k, leute?.[0], frei) : null),
  kronen(g, c) { if (G0) Leben.zeichen(M, g, c, merkzettel(c.kx()).bus.was === 'sucht'); },
  figuren(g, c) {
    M.gezeichnet = 0; if (!G0) return; const V = c.view, api = { img: c.v.img, faceFrame: c.v.faceFrame }, nass = !M.haus && c.L.wetter.regen, T = c.TILE; let n = 0;
    const dazu = k => { if (k.x > V.x0 - 1 && k.x < V.x1 + 1 && k.y > V.y0 - 0.5 && k.y < V.y1 + 1.5) liste[n++] = k; };
    for (const x of M.gruppen) if (x.z !== 'weg') for (const k of x.koepfe) dazu(k); for (const S of M.schlangen?.values() || M.haus?.reihen || []) for (const k of S.leute) dazu(k);
    liste.length = n; liste.sort((a, b) => a.y - b.y); M.gezeichnet = Math.min(n, HOECHST);
    for (let i = Math.max(0, n - HOECHST); i < n; i++) { const k = liste[i], x = k.x * T, y = k.y * T + 12, gr = c.US * (k.klein ? 0.72 : 1); const q = F.vorrat(k.fig, k.p, c.t, api, gr); if (q) { const w = Math.ceil(AUS[0] * gr), h = Math.ceil(AUS[1] * gr), b = h + Math.ceil(AUS[2] * gr); /* nur der Teil des fertigen Bilds, auf dem jemand ist: ein Drittel der Punkte */ g.drawImage(q.cv, q.ox - w, q.oy - h, 2 * w, b, Math.round(x) - w, Math.round(y) - h, 2 * w, b); } else F.male(g, k.fig, k.p, x, y, c.t, api, gr); if (nass) F.maleSchutz(g, k.fig, k.p, x, y, gr); }
  },
};
