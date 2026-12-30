// Park-Welt, Paket „besucher“: die Gäste im Bild. Gerechnet wird in ./menge.js und ./schlangen.js, gefragt wird die Simulation einmal je Parkminute
import * as F from '../../ibiza/figuren.js';
import { park, parkuhr, gaeste, stoerfaelle } from '../simwelt.js';
import { A, VORP, AMPEL } from '../sim/gaeste/netz.js';
import { HOECHST, neueMenge, schritt, zielVon, TORPLATZ, naechsterWeg, geo } from './menge.js';
import { stelleAn, rueckeAuf, anstehend } from './schlangen.js';
import { KARTEN, neuesHaus, zahlen, drinnen } from './drinnen.js';
import { ordne, eng } from './abstand.js';
import { terrasse, HOCKER } from './terrasse.js';
import * as Leben from './leben.js';
import { ROLLPLATZ as R } from '../hafenstadt/hilfe.js';

export let M = neueMenge();
const sicht = { x0: 0, y0: 0, x1: 0, y1: 0 };
let min = -1, gesamt = null, liste = [], N = null, G0 = null, leute = null, fest = null, wo = null, stand = null, sofort = false, besetzt = null, faellig = null, figuren = () => [];
// Die zwei Rollstuhlplätze am Westkai sind für das Publikum kein Boden: Keiner steht darauf, keiner läuft darüber (die Füße sind 0,375 Felder unter dem Punkt gemalt).
// Die Mitte der Gasse liegt genau darauf: Wer geht, schwenkt zwei Felder vorher zur Häuserseite, am Wasser ist kein Platz (menge.js richte)
const freigehalten = (x, y) => !M.haus && x > R[0] - 0.3 && x < R[2] + 0.3 && y > R[1] - 0.6 && y < R[3];
export const frei = (x, y) => N.frei(Math.floor(x), Math.floor(y)) && !freigehalten(x, y), sichtAuf = V => { fest = V; }, neu = () => { M = neueMenge(); min = -1; gesamt = G0 = null; }; // Tests: ein anderer Ausschnitt als der um die Gruppe
frei.um = k => { const v = Math.max(R[1] - 0.6 - k.ty, k.ty - R[3], 0), x = R[0] - 0.45 + v * 1.4; if (!M.haus && v < 2 && k.tx > x && k.tx < R[2] + 0.6) k.tx = x - Math.abs(k.seit); };

// Gedränge. Gerechnet wird es an zwei Stellen: Dichte und Ampel je Abschnitt (gaeste) und der Störfall „Überfüllte Gasse“ der Zentrale (sicherheit), der an sieben von vierzehn Tagen kommt und seine Dichte
// selbst misst: über 4, bis umgeleitet ist, danach je Minute 0,25 weniger (ablaeufe.js „abfluss“). Ist er vorbei, bleibt der Ordner noch eine halbe Stunde stehen
const NACHLAUF = 30, ampelVon = d => (d >= AMPEL[1] ? 'rot' : d >= AMPEL[0] ? 'gelb' : 'gruen'), mal = t => Number(/([\d,]+) Personen pro m²/.exec(t || '')?.[1]?.replace(',', '.')) || AMPEL[1] + 0.2;
// Der Weg der Sicherheit heißt „Schlackengasse“, das Wegenetz teilt ihn in „Schlackengasse 1“ bis „6“: das nächste Stück mit diesem Namen, sonst der nächste Weg überhaupt. Vier Zugänge zu Häusern kennt das Netz nicht
function wegVon(ort) { let b = null, bd = 20; for (const l of geo().kacheln.values()) for (const q of l) if (A[q.ab].n.replace(/ \d+$/, '') === ort.name) { const d = Math.hypot(q.x - ort.x, q.y - ort.y); if (d < bd) { bd = d; b = q.ab; } } if (b != null) return b; const n = naechsterWeg(ort.x, ort.y); return n && Math.hypot(n.x - ort.x, n.y - ort.y) < 5 ? n.ab : null; }
let gasse = null; // die letzte überfüllte Gasse: { id, ab, name, hoch, dichte, bis }
function gedraenge(k, S, G, um) {
  M.voll = new Map(); for (const a of G.abschnitte) if (a.nr !== VORP && a.art !== 'notgasse' && (a.ampel !== 'gruen' || a.sperre !== 'frei')) M.voll.set(a.nr, { ampel: a.ampel, dichte: a.dichte, personen: a.personen, sperre: a.sperre });
  const f = S.lies('sicherheit')?.ablaeufe.find(a => a.art === 'gasse'), ort = f && stoerfaelle(k).find(a => a.id === f.id)?.ort, ab = gasse?.id === f?.id ? gasse?.ab : ort?.karte === 'park' ? wegVon(ort) : null;
  if (ab != null) { const hoch = Math.max(mal(f.verlauf[0]?.text), f.mess.dichteMax || 0); gasse = { id: f.id, ab, name: f.ort.name, hoch, dichte: f.schritt === 'abfluss' ? Math.min(hoch, AMPEL[0] - 0.1 + 0.25 * (f.restMin || 0)) : f.schritt === 'aufheben' ? AMPEL[0] - 0.1 : hoch, bis: um + NACHLAUF, laeuft: true }; }
  else if (gasse && (um > gasse.bis || um < gasse.bis - NACHLAUF - 1)) gasse = null; else if (gasse) gasse = { ...gasse, laeuft: false, dichte: G.abschnitte[gasse.ab].dichte };
  if (gasse) M.voll.set(gasse.ab, { ampel: ampelVon(gasse.dichte), dichte: gasse.dichte, sperre: G.abschnitte[gasse.ab].sperre, gasse });
}
// Was die Simulation in dieser Minute sagt. Auf 1.400 Feldern stehen bei ihr oft null, dann wieder 28 Leute: Darum mittelt das Bild Abschnitt, Welt und die letzten Minuten
function minute(k, x, y) {
  const S = park(k), G = S?.lies('gaeste'), P = parkuhr(k); if (!G || !P) { M.gruppen = []; M.schlangen = null; M.dicht.fill(0); return null; }
  const um = P.tag * 1440 + P.minute; if (gesamt && (um < gesamt.um || um > gesamt.um + 3)) { Leben.vergiss(M, k.s); M = neueMenge(); gesamt = null; sofort = true; } // die Uhr ist gesprungen (Schlaf, Nachholen): neues Bild
  const neu = !gesamt; if (k.karte !== 'park' && !M.haus) neuesHaus(M, k.karte); M.tag = P.tag; M.raus = !!G.raeumung?.laeuft || P.minute >= P.zu || P.minute < 300; M.sturm = !!k.l.wetter.gewitter; M.eilig = G.raeumung?.laeuft || M.sturm ? 1.7 : M.nass ? 1.25 : 1;
  M.sperr = G.abschnitte.some(a => a.sperre !== 'frei') ? G.abschnitte.map(a => (a.sperre === 'gesperrt' ? 2 : a.sperre === 'umleitung' ? 1 : 0)).join('') : ''; M.wege.clear();
  for (const a of G.abschnitte) { const soll = (a.sperre === 'gesperrt' ? 0 : 0.55 * Math.min(a.dichte, 6) + 0.45 * G.bereiche[a.welt].dichte * (a.sperre === 'umleitung' ? 0.3 : 1)); M.dicht[a.nr] += (soll - M.dicht[a.nr]) * (neu ? 1 : 0.3); if (M.dicht[a.nr] < 0.002) M.dicht[a.nr] = 0; }
  gedraenge(k, S, G, um); if (gasse?.laeuft) M.dicht[gasse.ab] = Math.max(M.dicht[gasse.ab], gasse.dichte); M.soll = null;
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
  if (!G0) return; M.view = sicht; const e = { frei, u: leute[0], sofort }, neuDa = sofort; if (faellig) { M.minute = faellig; faellig = null; }
  if (M.haus) { drinnen(M, Math.min(dt, 100), { frei, einheiten: leute, breit: N.w, hoch: N.h, besetzt, sofort, sieht: (x, y) => x > sicht.x0 - 1 && x < sicht.x1 + 1 && y > sicht.y0 - 1 && y < sicht.y1 + 1 }); sofort = false; if (M.minute) { Leben.minute(M, M.minute, G0, e); M.minute = null; } ordnung(neuDa); return; }
  const R = { x0: sicht.x0 - 6, y0: sicht.y0 - 6, x1: sicht.x1 + 6, y1: sicht.y1 + 6 }, um = M.um; dt = Math.min(dt, 100);
  if (!um || um.x0 !== R.x0 || um.y0 !== R.y0 || um.x1 !== R.x1 || um.y1 !== R.y1) { M.um = R; stelleAn(M, G0, R, frei); if (k) Leben.sonderleute(M, k(), G0, e); }
  const e2 = { frei, einheiten: leute }; schritt(M, dt, { view: sicht, frei, einheiten: leute, schlange: anstehend(M) }); terrasse(M, e2, M.drin.get('dampfkessel') || 0, neuDa); rueckeAuf(M, dt, frei, leute); if (M.minute) { Leben.minute(M, M.minute, G0, e); M.minute = null; } sofort = false; ordnung(neuDa);
}
// Dreimal in der Sekunde: Keiner steht in einem anderen (./abstand.js)
function ordnung(neuDa) { if (neuDa || M.takt >= (M.ordAb || 0)) { M.ordAb = M.takt + 330; ordne(M, figuren(), leute, frei, neuDa, g => { if (M.haus) M.haus.hinaus?.(g); else g.bis = 0; }); } }
/** Wer in der Halle bei dieser Bahn ansteht, von vorn: die Köpfe, oder null, wo keiner gezeigt wird. Die Bahn (js/park/bild/bahnen.js) malt dann keine eigene Menge */
export const reihe = id => M.haus?.reihen.find(Q => Q.id === id)?.leute ?? null;
export const AUS = [18, 35, 3]; // halbe Breite, Höhe über und unter den Füßen: Weiter ragt kein Gast hinaus
// Firefox braucht für hundert Bilder aus hundert kleinen Leinwänden dreimal so lang wie für den Zuschnitt aus einer. Darum liegen die fertigen Bilder (figuren.js vorrat) hier auf einem Blatt, je Zelle ein
// Ausschnitt AUS. Der Rand wird nicht nachgemessen: Pixel zurückzulesen hielt das Bild auf einem Handy bis zu 140 ms an. Liefert [x, y auf dem Blatt, Breite, Höhe, Versatz zu den Füßen x, y]
const BLATT = { cv: null, n: 0, wo: new WeakMap() }, BREIT = 2 * AUS[0], HOCH = AUS[1] + AUS[2], JE = 28, ZELLEN = JE * 26;
function zelle(q) {
  let b = BLATT.wo.get(q); if (b) return b; BLATT.cv ||= Object.assign(document.createElement('canvas'), { width: JE * BREIT, height: 26 * HOCH }); const X = Math.max(0, q.ox - AUS[0]), Y = Math.max(0, q.oy - AUS[1]), w = Math.min(q.cv.width - X, BREIT), h = Math.min(q.cv.height - Y, HOCH);
  const px = (BLATT.n % JE) * BREIT, py = Math.floor(BLATT.n++ / JE) * HOCH; BLATT.cv.getContext('2d').drawImage(q.cv, X, Y, w, h, px, py, w, h); BLATT.wo.set(q, b = [px, py, w, h, X - q.ox, Y - q.oy]); return b;
}
export default {
  id: 'besucher', karten: ['park', ...KARTEN],
  geht: neu,
  takt(c, dt) {
    const u = c.u; if (!u || !c.W) return; if (wo !== c.karte || stand !== c.s) { if (stand !== c.s) gasse = null; if (stand) Leben.vergiss(M, stand); neu(); sofort = true; wo = c.karte; stand = c.s; } N = c.W.N.G[wo]; besetzt = (x, y) => c.W && (F.besetztBei(c.W, c.L, wo, [x, y]) || eng(x, y, 0.45, true)); figuren = () => F.sichtbar(c.W, c.L, wo, { x0: sicht.x0 - 7, y0: sicht.y0 - 7, x1: sicht.x1 + 7, y1: sicht.y1 + 7 }, { n: 0 }, leute).filter(o => !o.p.geht && o.p.haltung !== 'schwimmt').map(o => o.p); leute = c.v.st.units;
    const V = fest || (c.view.x1 > c.view.x0 ? c.view : { x0: Math.floor(u.x) - 7, y0: Math.floor(u.y) - 12, x1: Math.floor(u.x) + 7, y1: Math.floor(u.y) + 12 }); sicht.x0 = Math.floor(V.x0); sicht.y0 = Math.floor(V.y0); sicht.x1 = Math.ceil(V.x1); sicht.y1 = Math.ceil(V.y1);
    if (Math.floor(c.L.min) !== min) { min = Math.floor(c.L.min); faellig = c.kx(); G0 = minute(faellig, u.x, u.y); M.um = null; }
    rechne(dt, c.kx); if (!G0) return; const an = !M.haus && Leben.mitlaufen(M, u, Math.min(dt, 100), frei); if (an) Leben.angekommen(M, an, frei, c); Leben.zurufe(M, c, u);
  },
  tipp: (x, y, k) => (G0 ? Leben.tipp(M, x, y, k, leute?.[0], frei) : null),
  tippEng: (x, y, k) => (G0 ? Leben.tipp(M, x, y, k, leute?.[0], frei, true) : null),
  boden(g, c) { // die Hocker der Terrasse am Dampfkessel, auch wenn keiner darauf sitzt
    if (c.karte !== 'park' || c.view.x1 < 241 || c.view.x0 > 254 || c.view.y1 < 308 || c.view.y0 > 324) return; const T = c.TILE, U = T / 32;
    for (const l of HOCKER) for (const [x, y] of l) { const X = Math.round(x * T), Y = Math.round(y * T + 9 * U); g.fillStyle = 'rgba(16,14,20,.35)'; g.fillRect(X - 6 * U, Y + U, 13 * U, 4 * U); g.fillStyle = '#241C1C'; g.fillRect(X - 5 * U, Y - 3 * U, 10 * U, 7 * U); g.fillStyle = '#8A4B2C'; g.fillRect(X - 4 * U, Y - 3 * U, 8 * U, 4 * U); g.fillStyle = '#C98A3C'; g.fillRect(X - 4 * U, Y - 3 * U, 8 * U, U); }
  },
  kronen(g, c) { if (G0) Leben.zeichen(M, g, c, c); },
  figuren(g, c) {
    M.gezeichnet = 0; if (!G0) return; const V = c.view, api = { img: c.v.img, faceFrame: c.v.faceFrame }, nass = !M.haus && c.L.wetter.regen, T = c.TILE; let n = 0;
    const dazu = k => { if (k.x > V.x0 - 1 && k.x < V.x1 + 1 && k.y > V.y0 - 0.5 && k.y < V.y1 + 1.5) liste[n++] = k; };
    for (const x of M.gruppen) if (x.z !== 'weg') for (const k of x.koepfe) dazu(k); for (const S of M.schlangen?.values() || M.haus?.reihen || []) for (const k of S.leute) dazu(k);
    liste.length = n; liste.sort((a, b) => a.y - b.y); M.gezeichnet = Math.min(n, HOECHST);
    if (BLATT.n > ZELLEN - HOECHST) { BLATT.cv.getContext('2d').clearRect(0, 0, BLATT.cv.width, BLATT.cv.height); BLATT.n = 0; BLATT.wo = new WeakMap(); }
    const von = Math.max(0, n - HOECHST), gr = k => c.US * (k.klein ? 0.72 : 1); for (let i = von; i < n; i++) { const k = liste[i], q = c.US > 1 ? null : F.vorrat(k.fig, k.p, c.t, api, gr(k)); k.bild = q && zelle(q); } // erst alle auf das Blatt, dann malen: Jede Änderung daran kostet eine Kopie
    for (let i = von; i < n; i++) { const k = liste[i], b = k.bild, x = k.x * T, y = k.y * T + 12; if (b) g.drawImage(BLATT.cv, b[0], b[1], b[2], b[3], Math.round(x) + b[4], Math.round(y) + b[5], b[2], b[3]); else F.male(g, k.fig, k.p, x, y, c.t, api, gr(k)); if (nass) F.maleSchutz(g, k.fig, k.p, x, y, gr(k)); }
  },
};
