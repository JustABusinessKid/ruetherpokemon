// Park-Welt: Wann leuchtet was. Die gebackenen Lichter (Lampen und Fenster, je eine Lichtkarte und eine Lage leuchtender Bildpunkte, ./lagen.js) bekommen hier
// ihre Stärke. js/ibiza/licht.js fragt über weltDef().licht.fest(karte, l) nach den Lichtkarten; die Zeiten stehen in ZEITEN.
import { NACHT, DACH } from './karten.gen.js';
import { REG } from '../../ibiza/kern.js';
import { tageslicht } from '../../ibiza/licht.js';
import { park } from '../simwelt.js';

const klemm = v => Math.max(0, Math.min(1, v)), rampe = (m, a, b) => klemm((m - a) / (b - a));
// Minuten des Urlaubstags (05:30 = 330 … 05:00 = 1740). Laternen und Feuerschalen gehen um 18 Uhr an. Nach Parkschluss um 20 Uhr laufen die Laternen auf niedriger Stufe, das Wasser liegt
// schwarz und still (ruhe), eine halbe Stunde später löscht das Personal die Feuer
export const ZEITEN = { fensterAn: [985, 1040], fensterAus: [1260, 1420], frueh: [385, 425], hell: [470, 500], laternen: [1080, 1083], niedrig: [1200, 1212], stufe: 0.5, laternenAus: [462, 468], feuer: [1080, 1083], feuerAus: [1230, 1236], ruhe: [1200, 1230], ruheAus: [420, 470] };
// → { fenster, lampen, feuer, ruhe } 0..1. dunkel: was das Wetter dem Tag an Licht nimmt (0..1): Dann schaltet der Dämmerungsschalter die Laternen, und in den Häusern geht Licht an
export function zeiten(m, dunkel = 0) {
  const Z = ZEITEN, abend = m > 780, trueb = rampe(dunkel, 0.45, 0.75);
  return {
    fenster: Math.max(abend ? rampe(m, ...Z.fensterAn) * (1 - rampe(m, ...Z.fensterAus)) : 0.55 * rampe(m, ...Z.frueh) * (1 - rampe(m, ...Z.hell)), m > 420 && m < 1300 ? trueb * 0.9 : 0),
    lampen: Math.max(abend ? rampe(m, ...Z.laternen) * (1 - (1 - Z.stufe) * rampe(m, ...Z.niedrig)) : Z.stufe * (1 - rampe(m, ...Z.laternenAus)), m > 460 && m < 1200 ? trueb : 0),
    feuer: abend ? rampe(m, ...Z.feuer) * (1 - rampe(m, ...Z.feuerAus)) : 0,
    ruhe: abend ? rampe(m, ...Z.ruhe) : 1 - rampe(m, ...Z.ruheAus),
  };
}
// ---------- Strom: Fällt er aus (Simulation: netze.strom, oder ein Ereignis der Welt mit ohneStrom), brennt draußen nur noch Feuer, drinnen das Notlicht ----------
let aus = false, geschaut = -1e9, gestellt = null;
export const probe = v => { gestellt = v; geschaut = -1e9; }; // Vorschau und Prüfung: Strom weg (true), da (false), nach der Simulation (null)
const ohneStrom = L => aus || L.ereignisse.some(id => REG.ereignisse.get(id)?.ohneStrom);
function takt(c) {
  if (c.echt - geschaut < 400 && c.echt >= geschaut) return;
  geschaut = c.echt; const k = c.kx?.(), S = k && park(k)?.lies('netze')?.strom; aus = gestellt ?? (!!S && (!!S.notlicht?.an || S.quelle === 'aus'));
}
export const FENSTERLOS = /^park-(gaenge|u-.*|.*-ug)$/; // ohne Fenster: Kunstlicht, Tag und Nacht gleich
const bedeckt = (c, k) => { const g = (c[0] + c[1] + c[2]) / 3; return c.map((v, i) => v + (g * [0.86, 0.92, 1.02][i] - v) * k); }; // Himmelsfarbe hinter Schneewolken
export function hell(l, L, karte) {
  if (!/^park(-|$)/.test(karte)) return l;
  const weg = ohneStrom(L), z = zeiten(L.min, l.grau || 0);
  if (karte === 'park' || karte in DACH) { // draußen, auch auf den beiden Dächern. Wo Schnee fällt, ist der Himmel zu: kein Mond, keine Sterne, kein Polarlicht (js/ibiza/licht.js: ab grau 0,5)
    const zu = klemm((L.wetter?.faellt || 0) * 1.3);
    return { ...l, ...(zu && { grau: Math.max(l.grau || 0, zu), oben: bedeckt(l.oben, zu), horizont: bedeckt(l.horizont, zu) }), dunkel: Math.max(l.dunkel || 0, z.lampen * 0.35 * (l.grau || 0)), lampen: weg ? 0 : z.lampen, fenster: weg ? 0 : z.fenster, feuer: z.feuer, ruhe: z.ruhe, ohneStrom: weg };
  }
  if (!weg) return FENSTERLOS.test(karte) ? { ...l, sonne: [1, 1, 1], schatten: [1, 1, 1], lampen: 0, dunkel: 0 } : l;
  const n = FENSTERLOS.test(karte) ? 1 : tageslicht(L.min).lampen, f = (tag, nacht) => tag.map((v, i) => v + (nacht[i] - v) * n); // durch die Fenster kommt am Tag noch Licht
  return { ...l, sonne: f([0.74, 0.78, 0.86], [0.20, 0.24, 0.38]), schatten: f([0.66, 0.70, 0.80], [0.15, 0.18, 0.30]), lampen: 0, dunkel: 0.35 + 0.65 * n, drin: true, ohneStrom: true };
}
// Notleuchten: über jedem siebten Feld des begehbaren Bodens eine, einmal je Karte gerechnet
const notlicht = new Map();
export function leuchten(karte, { tiles, w, h }) {
  if (!notlicht.has(karte)) {
    const l = [], frei = (x, y) => x > 0 && y > 0 && x < w && y < h && !'# '.includes(tiles[y * w + x] ?? '#');
    for (let y = 3; y < h; y += 7) for (let x = 3; x < w; x += 7) { const f = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, 2], [3, 0], [0, 3]].find(([a, b]) => frei(x + a, y + b)); if (f) l.push([x + f[0] + 0.5, y + f[1] + 0.5]); }
    notlicht.set(karte, l);
  }
  return notlicht.get(karte);
}
const da = c => (c.hell?.ohneStrom && c.karte !== 'park' && c.v?.st?.tiles ? leuchten(c.karte, c.v.st).filter(([x, y]) => x > c.view.x0 - 4 && x < c.view.x1 + 4 && y > c.view.y0 - 4 && y < c.view.y1 + 4).slice(0, 90) : []);
export default {
  id: 'park-licht', takt, hell,
  licht: c => da(c).map(([x, y]) => [x, y, 3.8, [0.66, 1, 0.78], 0.5]),
  kronen(g, c) { for (const [x, y] of da(c)) { const X = Math.round(x * 32), Y = Math.round(y * 32 - 34); g.fillStyle = '#0E3B26'; g.fillRect(X - 8, Y - 5, 16, 10); g.fillStyle = '#3BE08A'; g.fillRect(X - 7, Y - 4, 14, 8); g.fillStyle = '#EFFFF4'; g.fillRect(X - 4, Y - 1, 6, 2); g.fillRect(X + 1, Y - 3, 2, 6); } },
};

const bilder = new Map(); // Lichtkarte → Zeichenfläche, sobald sie geladen ist
function bild(name) {
  if (typeof Image === 'undefined') return null;
  if (!bilder.has(name)) { bilder.set(name, null); const im = new Image(); im.src = `${NACHT.dir}/schein-${name}.webp?v=${NACHT.v}`; im.decode().then(() => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0); bilder.set(name, c); }, () => setTimeout(() => bilder.delete(name), 3000)); }
  return bilder.get(name);
}
// Für js/ibiza/licht.js: null = diese Karte hat keine eigenen Lichtkarten (dann gelten die Orte), sonst [[Bild, Stärke], …]
export const fest = (karte, l) => (karte !== 'park' ? null : ['lampen', 'fenster', 'feuer'].map(n => [l && l[n] > 0.02 ? bild(n) : null, l?.[n] || 0]));
