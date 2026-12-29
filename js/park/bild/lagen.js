// Park-Welt, Bildschicht „lagen“: Bildstücke, die über und unter der gebackenen Karte liegen, vom Browser gelegt wie die Karte selbst (js/quest/boden.js) und
// deshalb ohne Arbeit je Bild: das Umland neben der Karte, nasses Pflaster mit Pfützen, schwarzes Nachtwasser, liegender Schnee am Boden und auf den Kronen, kalte Feuerschalen,
// leuchtende Fenster, Lampen und Flammen über der Nacht; auf den beiden Dachkarten der Schnee und die Stadt ringsum.
// Gebacken von tools/park/wetterkarte.py. Dazu das Polarlicht, eine kleine Zeichenfläche wie die Lichtkarte (js/ibiza/licht.js).
import { kartenEbene } from '../../quest/boden.js';
import { SCHNEE, UMLAND, NACHT, NAESSE, KALT, DACH, UMFELD, RAND } from './karten.gen.js';
import { nordlicht, polarnah } from './himmel.js';
import { hoehen } from './hoehen.js';

const T = 32, UM = [UMFELD, UMFELD], daecher = Object.keys(DACH), dach = (ebene, vor, an, rand) => daecher.map(k => ({ id: `dach-${ebene}`, karte: k, bake: DACH[k], ebene, vor, an, rand }));
const unter = b => b.karten[0], auf = b => b.auf, kronen = b => b.licht, nacht = b => b.himmel, decke = c => c.L.wetter.decke || 0;
// id · bake · Ebene darin · vor welchem Element des Bilds es liegt (unter der Karte, auf dem Boden, über den Kronen, über der Nacht; in der Reihenfolge der Liste) · Felder über den Kartenrand ·
// Deckkraft 0..1 aus dem Kontext der Schicht · Karte (sonst die Außenkarte)
const LAGEN = [
  { id: 'land', bake: UMLAND, ebene: 'land', vor: unter, rand: RAND, an: () => 1 },
  { id: 'land-schnee', bake: UMLAND, ebene: 'schnee', vor: unter, rand: RAND, an: decke },
  { id: 'nass', bake: NAESSE, ebene: 'nass', vor: auf, an: c => c.L.wetter.naesse || 0 },
  { id: 'wasser', bake: NAESSE, ebene: 'wasser', vor: auf, an: c => c.hell.ruhe || 0 },
  { id: 'schnee-unten', bake: SCHNEE, ebene: 'unten', vor: auf, an: decke },
  { id: 'saison-unten', bake: SCHNEE, ebene: 'unten', vor: auf, an: c => c.hell.schnee?.k || 0, feld: c => c.hell.schnee.feld }, // hell().schnee = { k, feld }: Schnee nur in einem Umriss, auch ohne Schneewetter
  { id: 'kalt-unten', bake: KALT, ebene: 'unten', vor: auf, an: c => 1 - (c.hell.feuer || 0) },
  { id: 'schnee-oben', bake: SCHNEE, ebene: 'oben', vor: kronen, an: decke },
  { id: 'saison-oben', bake: SCHNEE, ebene: 'oben', vor: kronen, an: c => c.hell.schnee?.k || 0, feld: c => c.hell.schnee.feld },
  { id: 'kalt-oben', bake: KALT, ebene: 'oben', vor: kronen, an: c => 1 - (c.hell.feuer || 0) },
  { id: 'fenster', bake: NACHT, ebene: 'fenster', vor: nacht, an: c => c.hell.fenster || 0 },
  { id: 'lampen', bake: NACHT, ebene: 'lampen', vor: nacht, an: c => c.hell.lampen || 0 },
  { id: 'feuer', bake: NACHT, ebene: 'feuer', vor: nacht, an: c => c.hell.feuer || 0 },
  ...dach('schnee', auf, decke), ...dach('tag', auf, () => 1, UM), ...dach('weiss', auf, decke, UM), ...dach('licht', nacht, c => Math.max(c.hell.lampen || 0, c.hell.fenster || 0), UM),
];
export const umriss = (feld, zoom) => `polygon(${feld.map(([x, y]) => `${(x * T * zoom).toFixed(1)}px ${(y * T * zoom).toFixed(1)}px`).join(',')})`; // CSS-Ausschnitt der Ebene: Felder in Punkten des Ausschnitts
let B = null; // das Bild, in dem die Lagen hängen: { el, karten, licht, himmel, lagen: [{ el, E, k }], polar }
function haenge(licht, karte) {
  const el = licht.licht.parentNode; if (B?.el === el) return B;
  B = { el, karten: [...el.querySelectorAll('.q-karte')], licht: licht.licht, himmel: licht.himmel }; B.auf = B.karten[0].nextSibling;
  const neu = (cls, vor) => { const d = document.createElement(cls === 'q-karte' ? 'div' : 'canvas'); d.className = cls; d.setAttribute('aria-hidden', 'true'); el.insertBefore(d, vor); return d; };
  B.lagen = LAGEN.filter(l => (l.karte || 'park') === karte).map(l => { const d = neu('q-karte', l.vor(B)); d.dataset.lage = l.id; return { l, el: d, E: kartenEbene(d, l.ebene), k: 0 }; });
  B.polar = neu('q-himmel pk-polar', licht.himmel);
  el.style.background = karte === 'park' ? '#1F4A2C' : '#1B2430'; // bis das Umland geladen ist: Wald statt Meer (view.js setzt die Farbe bei jeder Karte neu)
  return B;
}
const lage = /translate\((-?[\d.]+(?:e-?\d+)?)px, ?(-?[\d.]+(?:e-?\d+)?)px\)/;

export default {
  id: 'park-lagen', karten: ['park', ...daecher],
  boden(g, c) { // läuft im selben Bild nach der Karte: Ihre Verschiebung gilt auch hier, sonst zittern die Lagen gegeneinander
    if (!c.v?.lichtEl?.licht?.parentNode) return;
    const b = haenge(c.v.lichtEl, c.karte), [, tx, ty] = (lage.exec(b.karten[0].style.transform) || []).map(Number), zoom = c.v.zoom, w = c.v.st.w * T, h = c.v.st.h * T, v = c.view;
    if (!Number.isFinite(tx)) return;
    const s = { tx, ty, zoom, dpr: window.devicePixelRatio || 1, x0: v.x0 * T, y0: v.y0 * T, x1: v.x1 * T, y1: v.y1 * T }, frei = s.x0 < 0 || s.y0 < 0 || s.x1 > w || s.y1 > h;
    for (const q of b.lagen) {
      const { l } = q, [RX, RY] = (l.rand || [0, 0]).map(n => n * T), k = l.rand === RAND && !frei ? 0 : Math.round(Math.max(0, Math.min(1, l.an(c))) * 50) / 50;
      if (k !== q.k) { q.el.style.opacity = k; if (!k) { q.E.weg(); } q.k = k; }
      if (!k) continue;
      if (l.feld && q.z !== zoom) { q.z = zoom; q.el.style.clipPath = umriss(l.feld(c), zoom); }
      q.E.zeige(l.bake, l.rand ? { w: w + 2 * RX, h: h + 2 * RY } : { w, h }, l.rand ? { ...s, tx: tx - RX * zoom, ty: ty - RY * zoom, x0: s.x0 + RX, y0: s.y0 + RY, x1: s.x1 + RX, y1: s.y1 + RY } : s);
    }
    if (c.karte !== 'park') return;
    if (c.L.wetter.gewitterKm != null) hoehen(c.view); // geladen, bevor der erste Blitz Schatten wirft
    nordlicht(b.polar, c, polarnah(c));
  },
  geht() { if (B) { for (const q of B.lagen) { q.E.weg(); q.el.remove(); } B.polar.remove(); B = null; } },
};
