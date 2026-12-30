// Park-Paket „bahnen“: Was die Welt über die 14 Fahrgeschäfte wissen muss, ohne DOM. Fahrphysik, Fahrplan und Szenentexte kommen aus js/park/sim/bahnen (docs/park/sim-bahnen.md);
// hier steht, wo eine Bahn auf den Karten einsteigt, fotografiert und aussteigt, auf welcher Karte ein Stück Strecke liegt und wie ihre Fahrzeuge aussehen.
//   lage(b, z)         → { karte, x, y, h, rx, ry } eines Punkts der Fahrt in Feldern der Karte; z: { meter, ort, richtung } aus fahrt() oder zuegeBei()
//   wagenBei(b, sek)   → alle Wagen einer Einheit { karte, x, y, h, rx, ry, eng, kopf }
//   echtzeit(b, sek) / fahrzeit(b)  → wie lange eine Fahrt am Bildschirm dauert (Boote, Gondeln und der Turm laufen zwischen den Szenen schneller)
import { PARK } from '../daten.gen.js';
import { FAHRGESCHAEFTE, fahrt, stationen } from '../sim/bahnen/index.js';

export const FELD = 1.28; // Meter je Feld · Karten sind Raster aus Feldern
const grot = (() => { // Fahrrinne der Grotte: Mitte der Wasserfelder, 136 Schritte (docs/park/innen-hafen.md, „Fahrrinne“)
  const e = [[19, 23], [13, 23], [13, 40]]; for (let i = 0; i < 17; i++) e.push([29 + i, 40 - i], [29 + i, 39 - i], [30 + i, 39 - i]);
  return [...e, [46, 5], [36, 5], [36, 23], [20, 23]].map(([x, y]) => [x + 0.5, y + 0.5]);
})();
// innen: [Karte, Ecke in Feldern der Hauptkarte] · drin: bis und ab welchem Meter der Zug in der Halle ist · linie: Meter der Fahrt → Weg im gebackenen Raum, wo er von der Linie der Simulation abweicht
const B = (x, sim, innen, mehr) => { const f = FAHRGESCHAEFTE[sim]; return { x, id: `bahnen-${x}`, sim, name: f.name, art: f.art, plaetze: f.plaetze, takt: f.takt, groesse: f.groesse, daten: f.daten, einheit: f.einheit, g: f.g, mess: f.mess, zuege: f.zuege, halle: innen[0], ecke: innen[1], boot: f.art !== 'schiene' && f.art !== 'seil' && f.art !== 'turm', ...mehr }; };
const LISTE = [
  B('dive', 'bahn-dive', ['park-giesshalle', [135, 269]], { ein: ['park-giesshalle.einstieg'], aus: ['park-giesshalle.ausstieg'], reihe: ['park-giesshalle.schlange', [14.5, 33.5], [1, 0]], drin: [74, 703], tuer: [172, 286], foto: [152, 290], druck: true,
    form: 'presse', wagen: [3, 3], zoom: 0.6, schiene: [228, 312], /* erst wenn der Zug über der Kante steht, sagt es einer */ szene: (nr, z) => (nr === 5 && z.meter < 145.9 ? 4 : nr) }),
  B('mlc', 'bahn-mlc', ['park-turbinenhalle', [296, 353]], { ein: ['park-turbinenhalle.bahnsteig'], aus: ['park-turbinenhalle.bahnsteig', 'ausstieg'], reihe: ['park-turbinenhalle.zugang', [10.5, 10.5], [-1, 0]], drin: [103, 922], tuer: [295, 366], foto: [128, 548], druck: true,
    form: 'lok', wagen: [5, 2.4], zoom: 0.6, schiene: [596, 792] }),
  B('inka', 'bahn-inka', ['park-inka-station', [307, 79]], { ein: ['park-inka-station.einstieg'], aus: ['park-inka-station.ausstieg'], reihe: ['park-inka-station.einstieg', [17.5, 4.5], [-1, 0]], drin: [22, 620], tuer: [323, 92], foto: [136, 385], druck: true,
    form: 'schwinge', wagen: [7, 1.9], zoom: 0.62 }),
  B('familie', 'bahn-familie', ['park-familien-station', [407, 180]], { ein: ['park-familien-station.einstieg'], aus: ['park-familien-station.ausstieg'], reihe: ['park-familien-station.einstieg', [6.5, 7.5], [-1, 0]], drin: [16, 279], tuer: [418, 190], foto: [118, 206], druck: true,
    form: 'lore', wagen: [10, 1.5], zoom: 0.75 }),
  B('schweber', 'bahn-schweber', ['park-schweber-station', [304, 141]], { ein: ['park-schweber-station.einstieg'], aus: ['park-schweber-station.ausstieg', 'ausstieg', 3], reihe: ['park-schweber-station.wartebereich', [7.5, 5.5], [-1, 0]], drin: [12.7, 314.4], tuer: [306, 152], foto: [120],
    form: 'gondel', wagen: [1, 1.2], zoom: 0.7, raffer: 4 }),
  B('flug', 'bahn-flug', ['park-polarhalle', [363, 258]], { ein: ['park-polarhalle.flug-station'], aus: ['park-polarhalle.flug-station', 'ausstieg', 4], reihe: ['park-polarhalle.flug-warte', [6.5, 21.5], [0, 1]], drin: [Infinity, Infinity], tuer: [406, 257], foto: [330, 800], druck: true,
    form: 'flieger', wagen: [5, 2.6], zoom: 0.65 }),
  B('eis', 'bahn-eis', ['park-polarhalle', [363, 258]], { ein: ['park-polarhalle.eis-station'], aus: ['park-polarhalle.eis-station', 'ausstieg', 3], reihe: ['park-polarhalle.eis-station', [5.5, 79.5], [-1, 0]], drin: [Infinity, Infinity], tuer: [406, 257], foto: [156, 92], druck: true,
    form: 'eis', wagen: [7, 1.4], zoom: 0.75 }),
  B('turm', 'leuchtturm', ['park-leuchtturm', [175, 198]], { ein: ['park-leuchtturm.einstieg'], aus: ['park-leuchtturm.einstieg'], reihe: ['park-leuchtturm.einstieg', [10.5, 8.5], [0, -1]], drin: [0, Infinity], tuer: [182, 211], foto: [300], form: 'turm', wagen: [1, 3], zoom: 0.8, raffer: 6, dach: true, /* geschlossene Gondel: Drinnen regnet es nicht (basis.js) */ /* Nebel gibt es erst über den Dächern */ szene: (nr, z) => (nr === 2 && z.ort[2] < 12 ? 1 : nr) }),
  B('rafting', 'sturmbucht', ['park-rafting-station', [150, 228]], { ein: ['park-rafting-station.einstieg'], aus: ['park-rafting-station.einstieg', 'ausstieg'], reihe: ['park-rafting-station.einstieg', [4.5, 5.5], [0, 1]], drin: [0, Infinity], tuer: [158, 237], foto: [74, 128], form: 'rundboot', wagen: [1, 2.6], zoom: 0.9, raffer: 8, wasser: true }),
  B('grotte', 'schmugglergrotte', ['park-schmugglergrotte', [197, 208]], { ein: ['park-schmugglergrotte.einstieg'], aus: ['park-schmugglergrotte.ausstieg'], reihe: ['park-schmugglergrotte.wartebereich', [19.5, 20.5], [1, 0]], drin: [Infinity, Infinity], tuer: [219, 217], foto: [108], druck: true,
    form: 'kahn', wagen: [1, 4.5], zoom: 0.95, raffer: 2.6, wasser: true, linie: { bis: Infinity, weg: grot, anker: [[0, 0], [11, 9], [24, 15], [48, 26], [67, 36], [86, 58], [107, 84], [125, 110], [137.2, 127]] } }),
  B('rundfahrt', 'hafenrundfahrt', ['park-kontorhaus', [196, 165]], { ein: ['park-kontorhaus.anleger'], aus: ['park-kontorhaus.anleger', 'ausstieg'], reihe: ['park-kontorhaus.anleger', [10.5, 8.5], [1, 0]], drin: [0, Infinity], tuer: [201, 177], foto: [200], form: 'barkasse', wagen: [1, 9], zoom: 0.8, raffer: 5, wasser: true }),
  B('grabkammern', 'pyramide-grabkammern', ['park-pyramide', [329, 122]], { ein: ['park-pyramide.grabkammern'], aus: ['park-pyramide.grabkammern', 'ausstieg'], reihe: ['park-pyramide.grabkammern', [7.5, 33.5], [0, 1]], drin: [Infinity, Infinity], tuer: [328, 165], foto: [56], druck: true, form: 'barke', wagen: [1, 3], zoom: 0.95, raffer: 2.4,
    linie: { bis: Infinity, weg: [[10.5, 30.5], [6.95, 30.5], [6.5, 30.05], [6.5, 25.95], [6.95, 25.5], [43.05, 25.5], [43.5, 25.95], [43.5, 30.05], [43.05, 30.5], [10.5, 30.5]], anker: [[0, 0], [17.88, 16], [33.52, 26], [49.16, 37], [64.8, 47.6], [80.44, 57.4], [96.08, 69.9], [111.73, 82.9]] } }),
  B('wildwasser', 'pyramide-wildwasser', ['park-pyramide', [329, 122]], { ein: ['park-pyramide.grabkanal-einstieg'], aus: ['park-pyramide.grabkanal-ausstieg'], reihe: ['park-pyramide.grabkanal-einstieg', [36.5, 40.5], [-1, 0]], drin: [73.55 /* oben im Bootslift, an der Spitze */, 172], tuer: [328, 165], foto: [98, 60], druck: true,
    form: 'einbaum', wagen: [1, 5.5], zoom: 0.8, raffer: 1.4, wasser: true,
    draussen: { weg: [[354.3, 145.2], [354.3, 185.6], [353.5, 188.2], [351.6, 188.8], [349.8, 187.2], [348.7, 184.4], [348.4, 181], [349, 176], [349.2, 170.4]], anker: [[74, 0], [81, 2], [117, 28], [134, 38.5], [172, 64.5]] }, // auf der gemalten Rutsche und durch den gemalten See
    linie: { bis: 74, weg: [[38.5, 42], [45, 42], [45, 37], [26, 37]], anker: [[0, 0], [51.5, 30.5], [74, 30.5]], heim: { ab: 172, weg: [[31, 48.5], [31, 42], [38.5, 42]], anker: [[172, 0], [186.44, 14]] } } }),
  B('nordlicht', 'nordlicht', ['park-polarhalle', [363, 258]], { ein: ['park-polarhalle.legende-einstieg'], aus: ['park-polarhalle.legende-einstieg', 'ausstieg', 2], reihe: ['park-polarhalle.legende-warte', [50.5, 23.5], [-1, 0]], drin: [Infinity, Infinity], tuer: [406, 257], foto: [110], druck: true, form: 'schlitten', wagen: [1, 3], zoom: 0.95, raffer: 2.6,
    linie: { bis: Infinity, weg: [[43.5, 25.5], [62.5, 25.5], [62.5, 30.5], [21.5, 30.5], [21.5, 25.5], [39.5, 25.5]], anker: [[0, 0], [14, 15], [33, 30.5], [52, 43], [71, 57], [90, 71], [109, 84], [118.9, 88]] } }),
];
export const BAHNEN = Object.fromEntries(LISTE.map(b => [b.x, b]));
export const ALLE = LISTE;
/** Wo man aussteigt: neben der Schiene, nicht darauf (aus[2]: das wievielte Feld des Bahnsteigs) */
export const ausstieg = b => ({ ort: b.aus[0], platz: b.aus[1] || (b.x === 'turm' ? 'einstieg' : 'ausstieg'), i: b.aus[2] || 0 });
export const bahnZu = id => BAHNEN[String(id || '').replace(/^bahnen-/, '').replace(/-(fahrt|anstehen)$/, '')] || null;

// ---------- Wo auf welcher Karte ----------
const laengen = new Map();
function aufWeg(weg, s) { // Punkt nach s Feldern auf einem Streckenzug (mit Höhe, wenn die Punkte eine haben)
  let L = laengen.get(weg); if (!L) { let n = 0; laengen.set(weg, L = weg.map((p, i) => (n += i ? Math.hypot(p[0] - weg[i - 1][0], p[1] - weg[i - 1][1], (p[2] || 0) - (weg[i - 1][2] || 0)) : 0))); }
  let i = 1; while (i < weg.length - 1 && L[i] < s) i++;
  const f = Math.max(0, Math.min(1, (s - L[i - 1]) / (L[i] - L[i - 1] || 1))), a = weg[i - 1], b = weg[i], d = Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)) || 1;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (b[0] - a[0]) / d, (b[1] - a[1]) / d];
}
const stufe = (anker, m) => { let i = 1; while (i < anker.length - 1 && anker[i][0] < m) i++; const [a, b] = [anker[i - 1], anker[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (m - a[0]) / (b[0] - a[0] || 1))); };
// Wo die Raumkurve der Simulation die Schiene im Kartenbild verlässt (b.schiene: von, bis Meter; Immelmann des Sturzes, Schrauben von Volldampf), fährt der Zug auf der
// gemalten Linie (PARK.bahnen, daraus malt tools/park/k_bahn.py). Höhe, Tempo und Zeit bleiben die der Simulation → { weg, anker } wie b.linie
const schienen = new Map();
function schiene(b) {
  let S = schienen.get(b.x); if (S) return S;
  const weg = PARK.bahnen.find(q => q.id === b.sim).linie.map(p => p.map(v => v / FELD)); aufWeg(weg, 0); const L = laengen.get(weg);
  const nah = m => { const o = fahrt(b.sim, sekBeiMeter(b, m)).ort, x = o[0] / FELD, y = o[1] / FELD; let r = [1e9, 0]; for (let i = 1; i < weg.length; i++) { const [a, c] = [weg[i - 1], weg[i]], dx = c[0] - a[0], dy = c[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(a[0] + dx * k - x, a[1] + dy * k - y); if (d < r[0]) r = [d, L[i - 1] + k * (L[i] - L[i - 1])]; } return r[1]; };
  schienen.set(b.x, S = { weg, anker: b.schiene.map(m => [m, nah(m)]) }); return S;
}
export const karteBei = (b, meter) => (meter < b.drin[0] || meter >= b.drin[1] ? b.halle : 'park');
export function lage(b, { meter, ort, richtung }) {
  const karte = karteBei(b, meter), h = ort[2], l = karte === 'park' ? b.draussen || b.schiene && meter > b.schiene[0] && meter < b.schiene[1] && schiene(b) : b.linie && (meter < b.linie.bis ? b.linie : b.linie.heim);
  if (l) { // ein Boot dreht sich über seine Länge um die Ecke, nicht auf der Stelle: Mittel über zwei Felder, damit laufen auch die Stufen der Grotte glatt
    const s = stufe(l.anker, meter), q = [-0.75, -0.25, 0.25, 0.75].map(d => aufWeg(l.weg, s + d)), x = q.reduce((n, p) => n + p[0], 0) / 4, y = q.reduce((n, p) => n + p[1], 0) / 4, v = aufWeg(l.weg, s + 1.4), r = aufWeg(l.weg, s - 1.4), d = Math.hypot(v[0] - r[0], v[1] - r[1]) || 1;
    if (karte === 'park' && !b.draussen) { const k = Math.min(1, (meter - b.schiene[0]) / 8, (b.schiene[1] - meter) / 8), X = ort[0] / FELD, Y = ort[1] / FELD; return { karte, x: X + (x - X) * k, y: Y + (y - Y) * k, h, rx: (v[0] - r[0]) / d, ry: (v[1] - r[1]) / d, eng: Math.min(1, d / 2.8) }; } // an beiden Enden weich hinüber
    return { karte, x, y, h, rx: (v[0] - r[0]) / d, ry: (v[1] - r[1]) / d };
  }
  const [ex, ey] = karte === 'park' ? [0, 0] : b.ecke;
  return { karte, x: ort[0] / FELD - ex, y: ort[1] / FELD - ey, h, rx: richtung[0], ry: richtung[1] };
}
// Wagen einer Einheit aus den Punkten von zuegeBei(): Richtung und Verkürzung (eng: 1 = flach, 0 = senkrecht) aus den Nachbarn
export function wagenLage(b, z) {
  if (!z.wagen) return [{ ...lage(b, z), eng: 1, kopf: false, drehung: z.drehung }];
  const [n, l] = b.wagen;
  return z.wagen.map((p, w) => { const v = z.wagen[Math.max(0, w - 1)], r = z.wagen[Math.min(n - 1, w + 1)], dx = v[0] - r[0], dy = v[1] - r[1], d = Math.hypot(dx, dy), lang = Math.hypot(d, v[2] - r[2]) || 1, steil = d < 0.25 * lang;
    return { eng: d / lang, kopf: false, ...lage(b, { meter: z.meter + ((n - 1) / 2 - w) * l, ort: p, richtung: steil && z.richtung ? z.richtung : [dx / (d || 1), dy / (d || 1), 0] }) }; });
}
export function wagenBei(b, sek) {
  if (b.art !== 'schiene') { const f = fahrt(b.sim, sek); return [{ ...lage(b, f), eng: 1, kopf: false }]; }
  return Array.from({ length: b.wagen[0] }, (_, w) => { const f = fahrt(b.sim, sek, w), d = Math.hypot(f.richtung[0], f.richtung[1]) || 1; return { eng: d, ...lage(b, { ...f, richtung: [f.richtung[0] / d, f.richtung[1] / d] }), kopf: f.oben[2] < -0.1, ob: f.oben[2] }; });
}

// ---------- Zeit am Bildschirm ----------
// Rund um den Beginn jeder Szene läuft die Fahrt in ihrem eigenen Tempo, dazwischen b.raffer-mal so schnell. Der Turm fährt gleichmäßig; was er unten steht (je 150 s), dauert zwei Sekunden
const TAFEL = new Map(), S = 0.5;
function tafel(b) {
  let T = TAFEL.get(b.x); if (T) return T;
  const D = fahrt(b.sim, 0).dauer, n = Math.ceil(D / S), wann = szenenZeiten(b), rate = Float32Array.from({ length: n + 1 }, (_, i) => { const s = i * S; if (b.art === 'turm') { const h = fahrt(b.sim, s).ort[2]; return h < 3.2 ? 60 : h > 57.9 ? b.raffer / 2 /* der Blick über die Welten */ : b.raffer; } if (!b.raffer) return b.art === 'schiene' && s > wann.at(-1) - 12 && fahrt(b.sim, s).tempo < 14 ? 2.2 : 1; /* das Ausrollen bis zum Bahnsteig */ const nah = Math.min(...wann.map(w => (s < w ? (w - s) / 3 : Math.max(0, s - w - 5) / 4)), (D - s) / 3); return 1 + (b.raffer - 1) * Math.max(0, Math.min(1, nah)); });
  const t = new Float32Array(n + 1); for (let i = 1; i <= n; i++) t[i] = t[i - 1] + S / ((rate[i] + rate[i - 1]) / 2);
  TAFEL.set(b.x, T = { D, rate, t, zeit: t[n] }); return T;
}
export const szeneBei = (b, z) => b.szene?.(z.szene.nr, z) ?? z.szene.nr; // welche Szene an diesem Punkt der Fahrt gilt
const ZEITEN = new Map();
export function szenenZeiten(b) { // Fahrsekunde, in der jede Szene beginnt
  let l = ZEITEN.get(b.x); if (l) return l;
  l = []; const D = fahrt(b.sim, 0).dauer, n = stationen(b.sim).length;
  for (let s = 0; s <= D && l.length < n; s += 0.25) { const nr = szeneBei(b, fahrt(b.sim, s)); while (l.length < nr) l.push(s); }
  ZEITEN.set(b.x, l); return l;
}
export const rate = (b, sek) => { const T = tafel(b); return T.rate[Math.min(T.rate.length - 1, Math.round(sek / S))]; };
export const fahrzeit = b => tafel(b).zeit;
export const echtzeit = (b, sek) => { const T = tafel(b); return T.t[Math.max(0, Math.min(T.t.length - 1, Math.round(sek / S)))]; };
export const dauer = b => tafel(b).D;
export const sekBeiMeter = (b, m) => { if (b.art === 'turm') return m; const D = dauer(b); let a = 0, z = D; while (z - a > 0.05) { const k = (a + z) / 2; if (fahrt(b.sim, k).meter < m) a = k; else z = k; } return z; };
