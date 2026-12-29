// Park-Welt, Paket „hotels“: Hotels und versteckte Unterkünfte. Arbeitsanweisung: docs/park/welt.md, Übergabe: docs/park/hotels.md
import { clean, HAUS } from './gemein.js';
import * as N from './naechte.js';
import * as L from './leute.js';
import * as PO from './polar.js';
import bar from './bar.js';
import suite from './suite.js';
import bild from './bild.js';

const TEILE = [N.default, L.default, bar, suite, PO.default, bild];
const listen = key => TEILE.flatMap(t => t[key] || []), tabelle = key => Object.assign({}, ...TEILE.map(t => t[key]));
const orte = {}; // Regeln desselben Orts aus zwei Teilen hängen aneinander
for (const t of TEILE) for (const [o, R] of Object.entries(t.orte || {})) { const A = (orte[o] ||= {}); for (const [key, v] of Object.entries(R)) A[key] = Array.isArray(v) && A[key] ? [...A[key], ...v] : v; }
Object.assign(orte[`${HAUS}.terrasse`] ||= {}, { frei: true }); // unter freiem Himmel, obwohl sie auf der Karte des Erdgeschosses liegt

export default {
  id: 'hotels', clean, orte, auswege: (o, z, k) => [N, L, PO, bar].flatMap(t => t.auswege(o, z, k)),
  ...Object.fromEntries(['figuren', 'punkte', 'umwelt', 'sprueche', 'schichten', 'daten'].map(key => [key, listen(key)])),
  ...Object.fromEntries(['karten', 'dinge', 'sammlungen', 'zustaende', 'aktivitaeten', 'rufworte'].map(key => [key, tabelle(key)])),
  on: {
    tag: k => { N.morgen(k); for (const t of TEILE) t.tag?.(k); },
    ort: (k, o) => { N.betrete(k, o); for (const t of TEILE) t.betrete?.(k, o); },
    minute: k => { for (const t of TEILE) t.minute?.(k); },
  },
};
