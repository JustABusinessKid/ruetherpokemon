// Park-Welt, Paket „parkapp“: die Kamerafahrt. 90 Sekunden durch alle vier Welten, dann durch eine Kulissentür unter die Erde und zurück. Eine Bildschicht führt die Kamera
// (blick mit zoom), unten erzählt ein Blatt, was man sieht. Wo die Gruppe vorher stand, liegt im Stand: Auch nach einem Abbruch oder Neuladen steht sie wieder dort.
import { wirke } from '../../ibiza/kern.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { st, parkname } from './daten.js';

export const DAUER = 90, UNTEN = 60; // Sekunden: die ganze Fahrt, ab hier unter der Erde
// [Sekunde, Ort oder Feld, Ausschnitt (kleiner = weiter weg)]
const OBEN = [[0, 'park.tor', 0.95], [4, 'park.tor', 0.42], [9, 'park.kesselplatz', 0.4], [14.5, 'park.giesshalle', 0.38], [17, 'park.tor-hafen', 0.42], [20.5, 'park.hafenbecken', 0.38], [23, 'park.leuchtturm', 0.5], [28.5, 'park.hansaplatz', 0.38], [37, 'park.pyramide', 0.32], [41.5, 'park.inka-station', 0.4], [52.5, 'park.polarhalle', 0.32], [56.5, 'park.dorfplatz', 0.5], [60, 'park.kulissentuer-polarlichterhalle', 1.3]]; // nirgends schneller als rund 25 Felder je Sekunde
// unten den Gängen nach, sonst flöge die Kamera durch die Erde
const TIEF = [[60, 'park-gaenge.zugang-polarlichterhalle', 1.3], [62, [386, 303], 0.6], [64, 'park-gaenge.lift-polar', 0.45], [66.5, 'park-gaenge.kreuzung-b1', 0.45], [69, 'park-gaenge.zentrallager', 0.45], [71.5, 'park-gaenge.kreuzung-m5', 0.42], [73.5, 'park-gaenge.kreuzung-m4', 0.42], [75, 'park-gaenge.kreuzung-m3', 0.42], [77.5, 'park-gaenge.kreuzung-m2', 0.45], [79, 'park-gaenge.bahnwerkstatt', 0.55], [81.5, 'park-gaenge.kreuzung-m1', 0.42], [83, [199, 246], 0.42], [85, [223, 204], 0.42], [86, 'park-gaenge.kreuzung-h3', 0.45], [88, 'park-gaenge.sicherheitszentrale', 0.6], [90, 'park-gaenge.buero', 0.8]];
export const KAPITEL = [
  [0, k => `Willkommen in ${parkname(k)}. Durch dieses Tor kommen bis zu 1.800 Menschen in der Stunde.`], [5, () => 'Das Reich der Maschinen. Es dampft, es hämmert, es riecht nach Burger.'], [10.5, () => 'Die Gießhalle. Durch das Dach fährt der Sturz der Maschine nach oben, und dann nicht mehr nach oben.'],
  [16, () => 'Durch das Schmugglertor in den Hafen. Unterwegs wird es zwei Jahrhunderte feuchter.'], [19.5, () => 'Das Hafenbecken, abends die Bühne der Show. Daneben der Leuchtturm, 65 Meter.'], [25, () => 'Der Hansaplatz. Hier streiten sich Möwen und Fischbrötchen.'],
  [31, () => 'Das Dschungelabenteuer. In der Pyramide fahren zwei Bahnen, darunter mixt jemand Cocktails.'], [43, () => 'Die Polarlichterwelt. Draußen Schnee, in der Halle 13 Grad, immer Nacht und immer Nordlicht.'], [57, () => 'Und jetzt dorthin, wo sonst keiner hinkommt.'],
  [61, () => 'Unter dem Park: 14 Brandabschnitte, eigene Straßen. Hier kommt die Kälte für die Polarwelt her.'], [66.5, () => 'Das Zentrallager. Alles, was oben auf einem Teller liegt, lag vorher hier.'], [72, () => 'Eigene Kreuzungen, eigene Schilder. Die Karts haben hier Vorfahrt, sagen die Karts.'], [77, () => 'Die Achterbahnwerkstatt. Jeder Zug wird jede Nacht angefasst.'],
  [83.5, () => 'Die Sicherheitszentrale. Hier sieht man jeden, auch die, die gerade in der Nase bohren.'], [87, () => 'Und das Büro des Eigentümers. Der Stuhl ist noch warm.'],
];
const mitte = o => (Array.isArray(o) ? o : (r => [(r[0] + r[2] + 1) / 2, (r[1] + r[3] + 1) / 2])(ORTE[o].rect));
const bahn = (P, i, u, a) => { // weich durch jeden Punkt: das Tempo an einem Punkt ist die Strecke über beide Nachbarn durch die Zeit dafür
  const q = n => P[Math.max(0, Math.min(P.length - 1, n))], v = n => (mitte(q(n + 1)[1])[a] - mitte(q(n - 1)[1])[a]) / (q(n + 1)[0] - q(n - 1)[0]), d = q(i + 1)[0] - q(i)[0], w = u * u;
  return (2 * w * u - 3 * w + 1) * mitte(q(i)[1])[a] + (w * u - 2 * w + u) * d * v(i) + (3 * w - 2 * w * u) * mitte(q(i + 1)[1])[a] + (w * u - w) * d * v(i + 1);
};
/** Kamera zur Sekunde t: { karte, x, y, zoom } */
export function kamera(t) {
  const unten = t >= UNTEN, P = unten ? TIEF : OBEN; let i = 0; while (i < P.length - 2 && t >= P[i + 1][0]) i++;
  const u = Math.max(0, Math.min(1, (t - P[i][0]) / (P[i + 1][0] - P[i][0]))), e = u * u * (3 - 2 * u); // der Ausschnitt geht sanft mit; in Zehnerpotenzen, sonst rast er beim Herausziehen
  const zoom = Math.exp(Math.log(P[i][2]) * (1 - e) + Math.log(P[i + 1][2]) * e);
  return { karte: unten ? 'park-gaenge' : 'park', x: bahn(P, i, u, 0), y: bahn(P, i, u, 1) + 1.8 / zoom, zoom }; // 1.8 / zoom: Unten liegt das Blatt, die Mitte des freien Bilds sitzt höher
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
  if (lauf) { lauf.aus = 700; lauf.t = -1; lauf.wartet = null; lauf.fehlt = 0; lauf.heim = f?.karte ?? 'park'; lauf.ganz = ganz; }
  if (f) wirke({ versetze: { karte: f.karte, at: [f.x, f.y], fest: true } }, k);
  if (ganz) wirke({ zaehle: 'parkapp-flug', laune: 8, tagebuch: 'Den ganzen Park von oben gesehen. Und von unten.', sagt: 'Neunzig Sekunden, vier Welten, ein Keller.' }, k);
}
const imBild = k => { const T = k.gerade?.() || []; return T.some(q => q.blatt?.form === 'parkapp-flug'); };
export const schicht = {
  id: 'parkapp-flug',
  takt(c, dt) {
    if (!lauf) { if (c.s.pakete.parkapp?.flug && c.v) { const k = c.kx(); ende(k); c.fertig(k); } return; } // die Seite wurde mitten im Flug neu geladen
    lauf.u = c.u;
    if (lauf.t < 0) { // gelandet: erst wieder daheim, dann der Ausschnitt von vorher und das letzte Wort
      if (c.karte !== lauf.heim) { lauf.fehlt += dt; if (lauf.fehlt > 10000) lauf = null; return; }
      if (lauf.ganz) { lauf.ganz = false; const k = c.kx(); wirke({ blatt: { id: 'parkapp-flug', zu: true } }, k); c.fertig(k); }
      lauf.aus -= dt; if (lauf.aus <= 0) lauf = null; return;
    }
    if (!lauf.zoom && c.v) { lauf.zoom = c.v.zoom || 1; c.v.waehle?.(c.v.st.units.map((_, i) => i).slice(0, 1)); } // Kamera folgt wieder, auch wenn man die Karte gerade verschoben hatte
    if (lauf.wartet) { if (c.karte !== lauf.wartet) return; lauf.wartet = null; lauf.kap = -1; }
    const k = c.kx();
    if (lauf.kap >= 0 && !imBild(k)) { lauf.fehlt += dt; if (lauf.fehlt > 400) { ende(k); c.fertig(k); } return; } // Blatt zugemacht: Schluss
    lauf.fehlt = 0; lauf.t += Math.min(250, dt) / 1000;
    if (lauf.t >= DAUER) { ende(k, true); c.fertig(k); return; }
    if (lauf.t >= UNTEN && c.karte === 'park') { auf('park-gaenge', k); c.fertig(k); return; }
    const n = kapitel(lauf.t); if (n !== lauf.kap) { lauf.kap = n; wirke({ blatt: { id: 'parkapp-flug', n } }, k); c.fertig(k); }
  },
  blick(karte) { if (!lauf || lauf.wartet) return null; if (lauf.t < 0) return lauf.u && lauf.zoom ? { x: lauf.u.x, y: lauf.u.y, zoom: lauf.zoom } : null; /* zuletzt wieder der Ausschnitt von vorher */ const q = kamera(lauf.t); return q.karte === karte ? q : null; },
};
