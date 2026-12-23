// Ibiza-Welt, Paket „missionen“: eine Mission auf einer echten gebackenen Karte der Welt spielen (derselbe Raum, dieselben Bilder).
//   buehne('la-sal', { id: 'iw-…', start: [x, y], setze: { A: [[x, y], …] }, zu: 'xK', variants: […], …übrige Missionsfelder })
// start = linke obere Ecke des Startfelds (2 × 2, muss begehbar sein). setze legt Objekte der eigenen legend auf Felder. Die Türen der
// Welt sind in der Mission Wände, sonst liefe man mitten im Spiel hinaus. karte 'out' = die Außenkarte. lesen = der Schlusstext bleibt
// stehen, bis man ihn gelesen hat (es gibt danach keinen Ergebnis-Screen). Briefing (intro, hint) und Regeln (tipps) stehen in briefing.js.
import { BRIEFING } from './briefing.js';
import OUT, { INTERIORS } from '../../quest/ibiza.js';

export function buehne(karte, { start, setze = {}, variants, layoutId = 'ort', legend = {}, layout = {}, ...mission }) {
  const m = karte === 'out' ? OUT : INTERIORS[karte];
  if (!m) throw new Error(`Karte ${karte} gibt es nicht`);
  const L = m.layouts[0], tuer = new Set(Object.keys(m.legend));
  const rows = L.map.map(r => [...r].map(ch => (tuer.has(ch) ? '#' : ch === 'P' ? '.' : ch)));
  const frei = (x, y, was) => { if (!rows[y]?.[x] || rows[y][x] === '#') throw new Error(`${mission.id}: ${was} [${x}, ${y}] liegt auf ${karte} in der Wand`); };
  for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { frei(start[0] + dx, start[1] + dy, 'Startfeld'); rows[start[1] + dy][start[0] + dx] = 'P'; }
  for (const [ch, liste] of Object.entries(setze)) for (const [x, y] of liste) {
    if (!rows[y]?.[x]) throw new Error(`${mission.id}: Objekt ${ch} [${x}, ${y}] liegt außerhalb von ${karte}`);
    if (rows[y][x] === 'P') throw new Error(`${mission.id}: Objekt ${ch} [${x}, ${y}] liegt auf dem Startfeld`);
    rows[y][x] = ch;
  }
  return { theme: m.theme, place: 'Playa Rüther', zoom: m.zoom, unitScale: m.unitScale, bake: m.bake, mirror: false, lesen: true, ...mission, ...BRIEFING[mission.id], legend,
    layouts: [{ id: layoutId, name: m.name.replace(' (Vorschau)', ''), ...layout, gate: start, map: rows.map(r => r.join('')), variants }] };
}
