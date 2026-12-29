// Park-Welt, Paket „parkapp“: die Infokarte. Ein Tipp auf ein Gebäude der Außenkarte zeigt erst, was es ist: offen oder zu, Wartezeit, freie Plätze, was man tun kann.
// Hinein geht es mit einem zweiten Tipp („Hineingehen“) oder direkt an der Tür.
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { PARK } from '../daten.gen.js';
import { offen, dichte } from '../simwelt.js';
import { BAHNEN, LOKALE, haeuser, bahnLage, lokalLage, WELTEN, st, jetzt, uhr } from './daten.js';

const NICHT = new Set(['zone', 'park', 'gasse', 'gassenstueck', 'notausgang', 'sammelplatz', 'kulissentuer', 'serviceeingang', 'parken', 'themenplatz']); // die sind kein Haus
let liste = null; // Gebäude der Außenkarte, das kleinste zuerst (ORTE steht erst nach dem Laden)
const alle = () => (liste ||= Object.entries(ORTE).filter(([id, o]) => o.map === 'park' && id.startsWith('park.') && !NICHT.has(o.kind)).map(([id, o]) => ({ id, o, n: (o.rect[2] - o.rect[0]) * (o.rect[3] - o.rect[1]) })).sort((a, b) => a.n - b.n));
const WC = { satz: 'Toiletten. Warm, hell, kostenlos.' };
const drin = (o, x, y) => x >= o.rect[0] && x < o.rect[2] + 1 && y >= o.rect[1] && y < o.rect[3] + 1;
/** Welches Haus steht auf diesem Feld? Kennung aus dem Ortsverzeichnis oder null */
export function hausBei(x, y, enter) {
  const l = alle().filter(q => drin(q.o, x, y)), tuer = enter && ORTE[`park.${enter.split(':')[0].replace(/^park-/, '')}`] ? `park.${enter.split(':')[0].replace(/^park-/, '')}` : null;
  if (tuer && l.some(q => q.id === tuer)) return tuer;
  return l.find(q => /haus|attraktion|gastro|shop|wc|hotel|betrieb|info|medizin|eingang|kulisse/.test(`${q.o.kind} ${q.id}`))?.id ?? tuer;
}
/** Hat man die Karte gerade gesehen, geht der zweite Tipp hinein */
export const haken = (k, { x, y, karte, enter }) => { if (karte !== 'park') return null; const id = hausBei(x, y, enter); return id ? { blatt: { id: 'parkapp-haus', ort: id, tuer: enter ? enter.split(':')[0] : '' } } : null; };
export function baue(k, x) {
  const key = x.ort.replace(/^park\./, ''), P = PARK.orte[key], O = ORTE[x.ort], wc = key.startsWith('wc-'), innen = `park-${key}`, enter = ORTE[innen] ? innen : wc ? 'park-wc' : x.tuer, bahnen = BAHNEN.filter(b => b.haus.includes(key)), lokale = LOKALE.filter(l => haeuser(l) === key);
  const o = bahnen.length || lokale.length ? null : offen(k, x.ort), d = dichte(k, x.ort), welt = Object.entries(WELTEN).find(([, w]) => P?.bereich?.includes(w[0]))?.[0] || (/Hafen/.test(P?.bereich) ? 'hafen' : /Polar/.test(P?.bereich) ? 'polar' : /Dschungel/.test(P?.bereich) ? 'dschungel' : 'maschinen');
  const naht = lokale.map(l => ({ l, q: lokalLage(k, l) }));
  return {
    seite: x.ort, ort: x.ort, name: O?.name || P?.name || 'Gebäude', welt, bereich: P?.bereich || 'Park', satz: wc ? WC.satz : P?.info || 'Von hier aus sieht man nur die Fassade.', enter: enter || '', zu: O?.tags?.includes('nur-personal') || O?.kind === 'betrieb' ? 'Nur für Personal. Mit dem Generalschlüssel geht jede Tür auf.' : '',
    offen: o ? o.offen : null, grund: o?.grund || '', personen: d?.personen ?? null, hoehe: P?.hoehe > 12 ? P.hoehe : 0,
    bahnen: bahnen.map(b => ({ id: b.id, name: b.name, ...bahnLage(k, b), hat: st(k).fenster.find(f => f.bahn === b.id)?.um ?? null })), lokale: naht.map(({ l, q }) => ({ id: l.id, name: l.name, offen: q.offen, grund: q.grund, frei: q.frei, tisch: !!l.tisch })), um: uhr(jetzt(k)),
  };
}
