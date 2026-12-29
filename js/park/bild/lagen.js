// Park-Welt, Bildschicht „lagen“: Bildstücke, die über und unter der gebackenen Karte liegen, vom Browser gelegt wie die Karte selbst (js/quest/boden.js) und
// deshalb ohne Arbeit je Bild: das Umland neben der Karte, liegender Schnee am Boden und auf den Kronen, leuchtende Fenster und Lampen über der Nacht.
// Gebacken von tools/park/wetterkarte.py. Dazu das Polarlicht, eine kleine Zeichenfläche wie die Lichtkarte (js/ibiza/licht.js).
import { kartenEbene } from '../../quest/boden.js';
import { SCHNEE, UMLAND, NACHT, RAND } from './karten.gen.js';
import { nordlicht, polarnah } from './himmel.js';

const T = 32, [RX, RY] = RAND.map(v => v * T);
// id · bake · Ebene darin · vor welchem Element des Bilds es liegt · Felder über den Kartenrand · Deckkraft 0..1 aus dem Kontext der Schicht
const LAGEN = [
  { id: 'land', bake: UMLAND, ebene: 'land', vor: b => b.karten[0], rand: true, an: () => 1 },
  { id: 'land-schnee', bake: UMLAND, ebene: 'schnee', vor: b => b.karten[0], rand: true, an: c => c.L.wetter.decke || 0 },
  { id: 'schnee-unten', bake: SCHNEE, ebene: 'unten', vor: b => b.karten[0].nextSibling, an: c => c.L.wetter.decke || 0 },
  { id: 'schnee-oben', bake: SCHNEE, ebene: 'oben', vor: b => b.licht, an: c => c.L.wetter.decke || 0 },
  { id: 'fenster', bake: NACHT, ebene: 'fenster', vor: b => b.himmel, an: c => c.hell.fenster || 0 },
  { id: 'lampen', bake: NACHT, ebene: 'lampen', vor: b => b.himmel, an: c => c.hell.lampen || 0 },
];
let B = null; // das Bild, in dem die Lagen hängen: { el, karten, licht, himmel, lagen: [{ el, E, k }], polar }
function haenge(licht) {
  const el = licht.licht.parentNode; if (B?.el === el) return B;
  B = { el, karten: [...el.querySelectorAll('.q-karte')], licht: licht.licht, himmel: licht.himmel };
  const neu = (cls, vor) => { const d = document.createElement(cls === 'q-karte' ? 'div' : 'canvas'); d.className = cls; d.setAttribute('aria-hidden', 'true'); el.insertBefore(d, vor); return d; };
  B.lagen = LAGEN.map(l => { const d = neu('q-karte', l.vor(B)); d.dataset.lage = l.id; return { el: d, E: kartenEbene(d, l.ebene), k: 0 }; });
  B.polar = neu('q-himmel pk-polar', licht.himmel);
  el.style.background = '#1F4A2C'; // bis das Umland geladen ist: Wald statt Meer (view.js setzt die Farbe bei jeder Karte neu)
  return B;
}
const lage = /translate\((-?[\d.]+(?:e-?\d+)?)px, ?(-?[\d.]+(?:e-?\d+)?)px\)/;

export default {
  id: 'park-lagen', karten: ['park'],
  boden(g, c) { // läuft im selben Bild nach der Karte: Ihre Verschiebung gilt auch hier, sonst zittern die Lagen gegeneinander
    if (!c.v?.lichtEl?.licht?.parentNode) return;
    const b = haenge(c.v.lichtEl), [, tx, ty] = (lage.exec(b.karten[0].style.transform) || []).map(Number), zoom = c.v.zoom, w = c.v.st.w * T, h = c.v.st.h * T, v = c.view;
    if (!Number.isFinite(tx)) return;
    const s = { tx, ty, zoom, dpr: window.devicePixelRatio || 1, x0: v.x0 * T, y0: v.y0 * T, x1: v.x1 * T, y1: v.y1 * T }, frei = s.x0 < 0 || s.y0 < 0 || s.x1 > w || s.y1 > h;
    LAGEN.forEach((l, i) => {
      const q = b.lagen[i], k = l.rand && !frei ? 0 : Math.round(Math.max(0, Math.min(1, l.an(c))) * 50) / 50;
      if (k !== q.k) { q.el.style.opacity = k; if (!k) { q.E.weg(); } q.k = k; }
      if (!k) return;
      q.E.zeige(l.bake, l.rand ? { w: w + 2 * RX, h: h + 2 * RY } : { w, h }, l.rand ? { ...s, tx: tx - RX * zoom, ty: ty - RY * zoom, x0: s.x0 + RX, y0: s.y0 + RY, x1: s.x1 + RX, y1: s.y1 + RY } : s);
    });
    nordlicht(b.polar, c, polarnah(c));
  },
  geht() { if (B) { for (const q of B.lagen) { q.E.weg(); q.el.remove(); } B.polar.remove(); B = null; } },
};
