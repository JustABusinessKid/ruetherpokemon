// Park-Welt, Paket „lounge“: Bildschicht. Im Park steht der Shuttlebus am Straßenrand vor dem Haupteingang, in der Lounge zeigen vier Lämpchen auf dem Modell, wie voll die Welten gerade sind.
import { dichte, parkuhr } from '../simwelt.js';
import { schritt } from '../einzug/schritt.js';
const T = 32, BUS = [287.9, 420.4]; // Mitte und Radkante des Busses in Feldern
const LAMPEN = { hafen: [8.6, 6.1], maschinen: [9.3, 7.3], dschungel: [10.8, 6.2], polar: [12.4, 6.9] }, FARBE = { gruen: '#5BE07A', gelb: '#F2C94C', rot: '#E0634C' };
const Z = { um: -1e9, licht: {} };
const R = (g, f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); };
function bus(g, c) {
  const src = 'art/park/lounge/bus.png', im = c.v?.img?.(src); if (!im) return void c.v?.loadImg?.(src);
  const x = BUS[0] * T - im.width / 2, y = BUS[1] * T - im.height, w = Math.floor(c.echt / 140) % 2; // der Motor läuft
  g.globalAlpha = 0.28; R(g, '#101418', x + 6, y + im.height - 8, im.width - 8, 8); g.globalAlpha = 1;
  g.imageSmoothingEnabled = false; g.drawImage(im, Math.round(x), Math.round(y) + w, im.width, im.height);
  for (let i = 0; i < 4; i++) { const q = (c.echt / 1600 + i / 4) % 1; g.globalAlpha = (1 - q) * 0.4; R(g, '#E8E8E8', x - 2 - q * 26, y + im.height - 16 - q * 12, 4 + q * 9, 4 + q * 9); }
  g.globalAlpha = 1;
}
const da = c => c.s?.flags?.['eigentuemer-lounge'] !== 'zu' /* Lounge zu: Der Bus steht in der Halle (index.js) */ && c.view.x1 > BUS[0] - 4 && c.view.x0 < BUS[0] + 4 && c.view.y1 > BUS[1] - 4 && c.view.y0 < BUS[1] + 1;
const davor = c => (c.u?.y ?? 1e9) >= BUS[1] - 0.2; // steht die Gruppe vor dem Bus, liegt er unter ihr, sonst verdeckt er sie
export default {
  id: 'lounge-bild', karten: ['park', 'park-lounge'],
  takt(c) {
    if (c.karte !== 'park-lounge' || (c.echt - Z.um < 1000 && c.echt >= Z.um)) return;
    Z.um = c.echt; const k = c.kx?.(), auf = k && !schritt(k) && parkuhr(k)?.offen; for (const w of Object.keys(LAMPEN)) Z.licht[w] = auf ? FARBE[dichte(k, w)?.ampel] || FARBE.gruen : null;
  },
  boden(g, c) {
    if (c.karte === 'park') { if (da(c) && davor(c)) bus(g, c); return; }
    for (const [i, [w, [x, y]]] of Object.entries(LAMPEN).entries()) { const f = Z.licht[w], X = x * T, Y = y * T; R(g, '#1A2A24', X - 3, Y - 3, 6, 6); if (!f) { R(g, '#7C8894', X - 2, Y - 2, 4, 4); continue; } g.globalAlpha = 0.22 + 0.16 * Math.sin(c.echt / 420 + i * 1.6); R(g, f, X - 9, Y - 9, 18, 18); g.globalAlpha = 1; R(g, f, X - 3, Y - 3, 6, 6); R(g, '#FFFFFF', X - 2, Y - 2, 2, 2); }
  },
  kronen(g, c) { if (c.karte === 'park' && da(c) && !davor(c)) bus(g, c); },
  licht: c => (c.karte === 'park' && da(c) ? [[BUS[0] + 3.6, BUS[1] - 0.6, 3, [1, 0.92, 0.7], 0.6]] : []),
};
