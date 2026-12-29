// Park-Welt, Paket „parkapp“: die Kamerafahrt. 90 Sekunden durch alle vier Welten, dann durch eine Kulissentür unter die Erde und zurück. Eine Bildschicht führt die Kamera
// (blick mit zoom), unten erzählt ein Blatt, was man sieht. Wo die Gruppe vorher stand, liegt im Stand: Auch nach einem Abbruch oder Neuladen steht sie wieder dort.
import { wirke } from '../../ibiza/kern.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { st, parkname } from './daten.js';

export const DAUER = 90, UNTEN = 64; // Sekunden: die ganze Fahrt, ab hier unter der Erde
// [Sekunde, Ort oder Feld, Ausschnitt (kleiner = weiter weg)]
const OBEN = [[0, 'park.tor', 0.95], [5, 'park.tor', 0.42], [12, 'park.kesselplatz', 0.4], [16, 'park.giesshalle', 0.36], [23, 'park.tor-hafen', 0.4], [28, 'park.hafenbecken', 0.36], [34, 'park.leuchtturm', 0.5], [40, 'park.hansaplatz', 0.36], [46, 'park.pyramide', 0.3], [51, 'park.inka-station', 0.4], [57, 'park.polarhalle', 0.32], [61, 'park.dorfplatz', 0.5], [64, 'park.kulissentuer-polarlichterhalle', 1.3]];
const TIEF = [[64, 'park-gaenge.zugang-polarlichterhalle', 1.3], [68, 'park-gaenge.kaeltezentrale', 0.55], [73, 'park-gaenge.zentrallager', 0.5], [78, 'park-gaenge.bahnwerkstatt', 0.5], [83, 'park-gaenge.sicherheitszentrale', 0.6], [87, 'park-gaenge.buero', 0.8], [90, 'park-gaenge.buero', 1.1]];
export const KAPITEL = [
  [0, k => `Willkommen in ${parkname(k)}. Durch dieses Tor kommen bis zu 1.800 Menschen in der Stunde.`], [7, () => 'Das Reich der Maschinen. Es dampft, es hämmert, es riecht nach Burger.'], [14, () => 'Die Gießhalle. Durch das Dach fährt der Sturz der Maschine nach oben, und dann nicht mehr nach oben.'],
  [22, () => 'Durch das Schmugglertor in den Hafen. Unterwegs wird es zwei Jahrhunderte feuchter.'], [30, () => 'Das Hafenbecken, abends die Bühne der Show. Daneben der Leuchtturm, 65 Meter.'], [38, () => 'Der Hansaplatz. Hier streiten sich Möwen und Fischbrötchen.'],
  [43, () => 'Das Dschungelabenteuer. In der Pyramide fahren zwei Bahnen, darunter mixt jemand Cocktails.'], [54, () => 'Die Polarlichterwelt. 13 Grad, immer Nacht, immer Nordlicht.'], [62, () => 'Und jetzt dorthin, wo sonst keiner hinkommt.'],
  [66, () => 'Unter dem Park: 14 Brandabschnitte, eigene Straßen. Hier kommt die Kälte für die Polarwelt her.'], [73, () => 'Das Zentrallager. Alles, was oben auf einem Teller liegt, lag vorher hier.'], [78, () => 'Die Achterbahnwerkstatt. Jeder Zug wird jede Nacht angefasst.'],
  [83, () => 'Die Sicherheitszentrale. Hier sieht man jeden, auch die, die gerade in der Nase bohren.'], [87, () => 'Und das Büro des Eigentümers. Der Stuhl ist noch warm.'],
];
const mitte = o => (Array.isArray(o) ? o : (r => [(r[0] + r[2] + 1) / 2, (r[1] + r[3] + 1) / 2])(ORTE[o].rect));
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); // Catmull-Rom: weich durch jeden Punkt
/** Kamera zur Sekunde t: { karte, x, y, zoom } */
export function kamera(t) {
  const unten = t >= UNTEN, P = unten ? TIEF : OBEN; let i = 0; while (i < P.length - 2 && t >= P[i + 1][0]) i++;
  const q = n => P[Math.max(0, Math.min(P.length - 1, n))], u = Math.max(0, Math.min(1, (t - P[i][0]) / (P[i + 1][0] - P[i][0]))), [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)].map(p => mitte(p[1]));
  const e = u * u * (3 - 2 * u); // der Ausschnitt geht sanft mit; in Zehnerpotenzen, sonst rast er beim Herausziehen
  return { karte: unten ? 'park-gaenge' : 'park', x: cr(a[0], b[0], c[0], d[0], u), y: cr(a[1], b[1], c[1], d[1], u), zoom: Math.exp(Math.log(q(i)[2]) * (1 - e) + Math.log(q(i + 1)[2]) * e) };
}
export const kapitel = t => KAPITEL.findLastIndex(q => t >= q[0]);

let lauf = null; // { t (Sekunden), kap, zoom, wartet (Karte, auf die es gerade geht), fehlt (ms ohne Blatt), aus (ms, die der Ausschnitt noch zurückfährt) }
export const fliegt = () => !!lauf;
export const stelle = t => { if (lauf) { lauf.t = t; lauf.kap = -1; } }; // Tests: an eine Stelle springen
export function start(k) {
  if (lauf) return '';
  if (k.team.length < k.alle.length) return 'Für die Kamerafahrt müssen alle zusammenstehen. „Alle“ am rechten Rand holt sie.';
  const u = k.stehen()[0]; if (!u) return '';
  st(k).flug = { karte: k.karte, x: Math.floor(u[0]), y: Math.floor(u[1]) };
  lauf = { t: 0, kap: -1, zoom: 0, wartet: null, fehlt: 0, aus: 0 };
  if (k.karte !== 'park') auf('park', k);
  return '';
}
const auf = (karte, k) => { lauf.wartet = karte; wirke({ versetze: karte === 'park' ? { karte: 'park', at: [280, 420] } : { ort: 'park-gaenge.kreuzung-p1', platz: 'treff' } }, k); };
export function ende(k, ganz = false) { // zurück an die alte Stelle; ganz: bis zum Schluss gesehen
  const f = st(k).flug; st(k).flug = null;
  if (lauf) { lauf.aus = 700; lauf.t = -1; lauf.wartet = null; }
  if (f) wirke({ versetze: { karte: f.karte, at: [f.x, f.y], fest: true } }, k);
  if (ganz) wirke({ zaehle: 'parkapp-flug', laune: 8, tagebuch: 'Den ganzen Park von oben gesehen. Und von unten.', sagt: 'Neunzig Sekunden, vier Welten, ein Keller.' }, k);
}
const imBild = k => { const T = k.gerade?.() || []; return T.some(q => q.blatt?.form === 'parkapp-flug'); };
export const schicht = {
  id: 'parkapp-flug',
  takt(c, dt) {
    if (!lauf) { if (c.s.pakete.parkapp?.flug && c.v) { const k = c.kx(); ende(k); c.fertig(k); } return; } // die Seite wurde mitten im Flug neu geladen
    lauf.u = c.u;
    if (lauf.t < 0) { lauf.aus -= dt; if (lauf.aus <= 0) lauf = null; return; }
    if (!lauf.zoom && c.v) { lauf.zoom = c.v.zoom || 1; c.v.waehle?.(c.v.st.units.map((_, i) => i).slice(0, 1)); } // Kamera folgt wieder, auch wenn man die Karte gerade verschoben hatte
    if (lauf.wartet) { if (c.karte !== lauf.wartet) return; lauf.wartet = null; lauf.kap = -1; }
    const k = c.kx();
    if (lauf.kap >= 0 && !imBild(k)) { lauf.fehlt += dt; if (lauf.fehlt > 400) { ende(k); c.fertig(k); } return; } // Blatt zugemacht: Schluss
    lauf.fehlt = 0; lauf.t += Math.min(250, dt) / 1000;
    if (lauf.t >= DAUER) { wirke({ blatt: { id: 'parkapp-flug', zu: true } }, k); ende(k, true); c.fertig(k); return; }
    if (lauf.t >= UNTEN && c.karte === 'park') { auf('park-gaenge', k); c.fertig(k); return; }
    const n = kapitel(lauf.t); if (n !== lauf.kap) { lauf.kap = n; wirke({ blatt: { id: 'parkapp-flug', n } }, k); c.fertig(k); }
  },
  blick(karte) { if (!lauf || lauf.wartet) return null; if (lauf.t < 0) return lauf.u && lauf.zoom ? { x: lauf.u.x, y: lauf.u.y, zoom: lauf.zoom } : null; /* zuletzt wieder der Ausschnitt von vorher */ const q = kamera(lauf.t); return q.karte === karte ? q : null; },
};
