// Park-Welt, Paket „parkapp“: die Infokarte. Ein Tipp auf ein Gebäude der Außenkarte zeigt erst, was es ist: offen oder zu, Wartezeit, freie Plätze, was man tun kann.
// Hinein geht es mit einem zweiten Tipp („Hineingehen“) oder direkt an der Tür. Steht auf dem Feld nur Kulisse, sagt die Karte das und nennt die nächsten Häuser.
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { KARTEN } from '../karten/index.js';
import { PARK } from '../daten.gen.js';
import { offen, dichte } from '../simwelt.js';
import { BAHNEN, LOKALE, haeuser, bahnLage, lokalLage, WELTEN, st, jetzt, uhr } from './daten.js';

const F = PARK.karte.feld, KEIN = ['zone', 'platz', 'parken', 'wasser'], SCHLEIFE = ['sturmbucht', 'hafenrundfahrt']; // Bootsstrecken: In ihrer Schleife stehen fremde Häuser
const ZONEN = Object.keys(WELTEN).filter(w => PARK.orte[w]?.art === 'zone');
const drin = (key, x, y) => { const P = PARK.orte[key].umriss, X = x * F, Y = y * F; let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > Y) !== (e > Y) && X < (d - a) * (Y - b) / (e - b) + a) c = !c; } return c; };
const HAEUSER = Object.entries(PARK.orte).filter(([id, o]) => !KEIN.includes(o.art) && !SCHLEIFE.includes(id)).sort((a, b) => a[1].flaeche - b[1].flaeche).map(([id]) => id); // das kleinste zuerst
/** Welches Haus steht auf diesem Feld? Es zählt der gezeichnete Umriss, nicht das Rechteck darum. Kennung aus dem Ortsverzeichnis oder null */
export const hausBei = (x, y) => { const h = HAEUSER.find(id => drin(id, x, y)); return h ? `park.${h}` : null; };
const fern = (id, x, y) => { const r = ORTE[`park.${id}`].rect; return Math.hypot(Math.max(r[0] - x, 0, x - r[2] - 1), Math.max(r[1] - y, 0, y - r[3] - 1)); };
const istTuer = (x, y) => !!KARTEN.park.legend[KARTEN.park.layouts[0].map[Math.floor(y)]?.[Math.floor(x)]]?.enter;
/** Tipp auf die Karte: die Infokarte. Genau auf die Tür getippt (enter) geht es ohne sie hinein */
export function haken(k, { x, y, karte, enter }) {
  if (karte !== 'park' || (enter && istTuer(x, y))) return null;
  const ort = hausBei(x, y), welt = !ort && ZONEN.find(w => drin(w, x, y));
  return ort ? { blatt: { id: 'parkapp-haus', ort } } : welt ? { blatt: { id: 'parkapp-haus', kulisse: welt, nah: [...HAEUSER].sort((a, b) => fern(a, x, y) - fern(b, x, y)).slice(0, 2).map(id => `park.${id}`) } } : null;
}
const KULISSE = {
  maschinen: ['Häuserzeile im Maschinenreich', 'Backstein, Rohre, gelbe Fenster. Dahinter wohnt keiner, das Licht brennt trotzdem.'], hafen: ['Häuserzeile am Hafen', 'Giebel, Gardinen, Schornsteine. Alles nur von vorn, die Möwen wissen es auch.'],
  dschungel: ['Dickicht', 'Farn, Fels und alte Steine. Außen herum ist es kürzer als hindurch.'], polar: ['Eis und Tannen', 'Schnee, Tannen, ein paar Hüttenwände. Schön anzusehen, warm wird man hier nicht.'], betrieb: ['Betriebshof', 'Lager, Laster, Paletten. Hier wird gearbeitet, nicht besichtigt.'],
};
const kulisse = x => ({ seite: `kulisse-${x.kulisse}`, ort: '', name: KULISSE[x.kulisse][0], welt: x.kulisse, bereich: PARK.orte[x.kulisse].name, satz: KULISSE[x.kulisse][1], zu: 'Hinein geht es hier nicht.', offen: null, bahnen: [], lokale: [], nah: x.nah.map(id => ({ id, name: ORTE[id].name })) });
export function baue(k, x) {
  if (x.kulisse) return kulisse(x);
  const key = x.ort.replace(/^park\./, ''), P = PARK.orte[key], O = ORTE[x.ort], wc = key.startsWith('wc-'), innen = `park-${key}`, enter = ORTE[innen] ? innen : wc ? 'park-wc' : '', bahnen = BAHNEN.filter(b => b.haus.includes(key)), lokale = LOKALE.filter(l => haeuser(l) === key);
  const o = bahnen.length || lokale.length ? null : offen(k, x.ort), d = dichte(k, x.ort), welt = Object.entries(WELTEN).find(([, w]) => P?.bereich?.includes(w[0]))?.[0] || (/Hafen/.test(P?.bereich) ? 'hafen' : /Polar/.test(P?.bereich) ? 'polar' : /Dschungel/.test(P?.bereich) ? 'dschungel' : 'maschinen');
  const naht = lokale.map(l => ({ l, q: lokalLage(k, l) }));
  return {
    seite: x.ort, ort: x.ort, name: O?.name || P?.name || 'Gebäude', welt, bereich: P?.bereich || 'Park', satz: wc ? 'Toiletten. Warm, hell, kostenlos.' : P?.info || 'Von hier aus sieht man nur die Fassade.', enter, weg: ORTE[innen] ? innen : x.ort, zu: O?.tags?.includes('nur-personal') || O?.kind === 'betrieb' ? 'Nur für Personal. Mit dem Generalschlüssel geht jede Tür auf.' : '',
    offen: o ? o.offen : null, grund: o?.grund || '', personen: d?.personen ?? null, hoehe: P?.hoehe > 12 ? P.hoehe : 0,
    bahnen: bahnen.map(b => ({ id: b.id, name: b.name, ...bahnLage(k, b), hat: st(k).fenster.find(f => f.bahn === b.id)?.um ?? null })), lokale: naht.map(({ l, q }) => ({ id: l.id, name: l.name, offen: q.offen, grund: q.grund, frei: q.frei, tisch: !!l.tisch })), um: uhr(jetzt(k)),
  };
}
