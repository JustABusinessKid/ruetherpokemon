// Schicht: Färben billige Goldbändchen ab, ist das Wasser im Pool Palace golden (Ereignis markt-goldpool, js/ibiza/markt/gold.js).
// Ein einziges Bild über der gebackenen Wasserfläche (art/ibiza-welt/markt/goldpool.py), nur solange das Ereignis läuft und der Pool im Ausschnitt liegt.
const X = 40, Y = 88, B = 26, H = 28, SRC = 'art/ibiza-welt/markt/goldpool.png';
export default { id: 'goldpool', karten: ['out'], boden(g, { L, v, view, TILE }) {
  if (!L.ereignisse.includes('markt-goldpool') || view.x1 < X || view.x0 > X + B || view.y1 < Y || view.y0 > Y + H) return;
  const im = v.img?.(SRC); if (im) g.drawImage(im, X * TILE, Y * TILE, B * TILE, H * TILE); else v.loadImg?.(SRC);
} };
