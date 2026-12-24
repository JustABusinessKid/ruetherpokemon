// Ibiza-Welt: der Blick einer Figur, die gerade aufgehalten wird. Punkte auf dem Boden zeigen genau das Stück, das sie noch sieht (figuren.js imBlick);
// alles andere liegt hinter ihrem Rücken. Einmal je Gespräch gerechnet, je Bild nur ein paar kleine Rechtecke.
import { imBlick } from '../figuren.js';

export function maleBlick(g, fig, frei, TILE, t) {
  const l = fig.lokal, p = l?.p;
  if (!l?.zu) return;
  if (!l.feld) { l.feld = []; const v = Math.hypot(l.zu.x - p.x, l.zu.y - p.y) + 1; for (let y = -v; y <= v; y += 0.42) for (let x = -v; x <= v; x += 0.42) if (Math.hypot(x, y) > 0.6 && imBlick(fig, p, p.x + x, p.y + y) && frei(p.x + x, p.y + y)) l.feld.push([p.x + x, p.y + y]); }
  g.fillStyle = `rgba(224,99,76,${t % 1000 < 500 ? 0.55 : 0.4})`;
  for (const [x, y] of l.feld) g.fillRect(Math.round(x * TILE) - 2, Math.round(y * TILE) - 2, 4, 4);
}
