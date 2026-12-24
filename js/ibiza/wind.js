// Ibiza-Welt: der Wind. Nur aus Tagesnummer, Uhrzeit und Wetter gerechnet: Beide Spieler und jeder Neustart haben denselben.
// L.wind = { st: 0 still | 1 leicht | 2 windig | 3 stürmisch, kraft: 0..1, x, y: dorthin weht es (Länge 1), name, aus: 'Westen' }
import { rnd, hashStr } from './kern.js';

const H = hashStr('wind'), NAME = ['windstill', 'leichter Wind', 'windig', 'stürmisch'];
const AUS = ['Westen', 'Nordwesten', 'Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten'];
export function windVon(tag, min, wetter = {}) {
  const tagX = rnd(tag, H), grund = tagX < 0.25 ? 0.12 : tagX < 0.7 ? 0.32 : tagX < 0.92 ? 0.58 : 0.8; // ruhiger, normaler, windiger, stürmischer Tag
  const u = (min - 330) / 1140, tags = 0.75 + 0.45 * Math.sin(Math.PI * Math.max(0, Math.min(1, (u - 0.1) / 0.75))); // mittags bis nachmittags am stärksten, abends schläft er ein
  const boe = 0.06 * Math.sin(min / 7 + tag) + 0.05 * Math.sin(min / 2.3 + tag * 3);
  const kraft = Math.max(0, Math.min(1, grund * tags + boe + (wetter.gewitter ? 0.35 : wetter.regen ? 0.18 : 0)));
  const r = Math.floor(rnd(tag, H, 1) * 8), w = r * Math.PI / 4;
  const st = kraft < 0.18 ? 0 : kraft < 0.45 ? 1 : kraft < 0.75 ? 2 : 3;
  return { st, kraft, x: Math.cos(w), y: Math.sin(w), name: NAME[st], aus: AUS[r] };
}
