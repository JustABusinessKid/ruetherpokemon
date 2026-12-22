// Ibiza-Welt, Paket „weltlauf“: gemeinsame Helfer der vier Teile (rhythmus, themen, ereignisse, flut). Ohne DOM.
import { REG, rnd, hashStr } from '../kern.js';
import { ereignisZeiten } from '../uhr.js';
import { ORTE } from '../orte.gen.js';

export const BILD = name => `ibiza-welt/weltlauf/${name}`;
// eigener Teil im Spielstand (k.s.pakete.weltlauf, siehe clean in index.js); fehlt er (fremder Kontext), gilt nichts davon
export const teil = k => k?.s?.pakete?.weltlauf || null;
// Bedingung: Dieses Ereignis oder dieser Themenabend lief heute bzw. gestern, während die Gruppe in der Welt war
export const lief = (id, wann = 'heute') => k => !!teil(k)?.[wann]?.includes(id);
// Steht das Ereignis für einen anderen Urlaubstag im Plan? (aus dem Seed, für beide Spieler gleich; das Wetter weiß noch keiner)
export const geplant = (id, tag) => { const E = REG.ereignisse.get(id); return !!E && ereignisZeiten(E, tag).length > 0; };
// Tagesablauf einer Figur, die es nur gibt, wenn etwas läuft: sonst ist sie nicht in der Welt. Bei gleicher Zeit gilt der erste Eintrag,
// dessen Bedingung stimmt: also die engste Bedingung (der Augenblick im Ereignis) zuerst nennen.
// Plätze (platz) nennt so ein Auftritt nur, wenn er sie braucht: Der Rahmen vergibt sie für den ganzen Tag, auch an Tagen ohne das Ereignis.
export const auftritt = (...e) => [{ von: '05:30', weg: true }, ...e.map(x => ({ von: '05:31', ...x }))];
export const orteDerArt = (...arten) => Object.keys(ORTE).filter(id => arten.includes(ORTE[id].kind));
export const orteMitTag = (...tags) => Object.keys(ORTE).filter(id => tags.some(t => ORTE[id].tags.includes(t)));
// Welche Stelle ein Punkt mit wechselt: true heute hat (dieselbe Rechnung wie in welt.js)
export const stelleHeute = (id, n, tag) => Math.floor(rnd(tag, hashStr(id)) * n);
// Auswahl je Urlaubstag (für beide Spieler gleich): heute dieser Grund, dieses Fundstück, diese Schlagzeile
export const jeTag = (liste, k, salz = '') => liste[Math.floor(rnd(k.l.tag, hashStr(salz)) * liste.length)];
export const zahlwort = n => ['keine', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'][n] ?? String(n);

// Töne als Daten (js/audio.js): Gong vor dem Essen, Dreiklang vor der Durchsage, Hupe des Busses, Klack des Stromausfalls
export const TON = {
  gong: [{ f: 196, f2: 185, type: 'sine', t: 0.9, g: 0.3 }, { f: 392, f2: 370, type: 'sine', t: 0.7, g: 0.12 }],
  durchsage: [{ f: 659, type: 'sine', t: 0.18, g: 0.18 }, { f: 523, type: 'sine', t: 0.18, g: 0.18 }, { f: 784, type: 'sine', t: 0.34, g: 0.18 }],
  hupe: [{ f: 233, type: 'sawtooth', t: 0.3, g: 0.2 }, { f: 233, type: 'sawtooth', t: 0.55, g: 0.2 }],
  klack: [{ f: 140, f2: 40, type: 'sawtooth', t: 0.5, g: 0.3 }],
  summen: [{ f: 60, f2: 120, type: 'sawtooth', t: 0.7, g: 0.2 }, { f: 523, type: 'sine', t: 0.2, g: 0.15 }],
  schnuppe: [{ f: 1900, f2: 500, type: 'sine', t: 0.6, g: 0.1 }],
  tusch: [{ f: 523, t: 0.1 }, { f: 659, t: 0.1 }, { f: 784, t: 0.1 }, { f: 1047, t: 0.4 }],
};

// Teile zu einem Paket zusammensetzen: Listen werden aneinandergehängt, Tabellen vereint, Orte je Schlüssel zusammengelegt
const LISTEN = ['figuren', 'punkte', 'umwelt', 'nacht', 'sprueche', 'ereignisse', 'ansagen', 'wachen', 'puls', 'wetterlage', 'post'];
const TABELLEN = ['karten', 'dinge', 'groessen', 'zustaende', 'aktivitaeten', 'themen', 'schlangen', 'fahrzeuge', 'ende'];
export function vereine(...teile) {
  const out = { orte: {}, sammlungen: {} };
  for (const key of LISTEN) out[key] = teile.flatMap(t => t[key] || []);
  for (const key of TABELLEN) { out[key] = {}; for (const t of teile) for (const [id, v] of Object.entries(t[key] || {})) { if (out[key][id]) throw new Error(`weltlauf: ${key} ${id} doppelt`); out[key][id] = v; } }
  for (const t of teile) for (const tab of [].concat(t.orte || [])) for (const [id, o] of Object.entries(tab)) {   // orte: eine Tabelle oder mehrere
    const a = out.orte[id] ||= { zugang: [], klang: [], wirkt: {} };
    a.zugang.push(...(o.zugang || [])); a.klang.push(...(o.klang || []));
    if (o.dicht) a.dicht = true;
    for (const [g, v] of Object.entries(o.wirkt || {})) a.wirkt[g] = (a.wirkt[g] || 0) + v;
  }
  for (const t of teile) for (const [id, S] of Object.entries(t.sammlungen || {})) { const a = out.sammlungen[id] ||= { ...S, eintraege: [] }; a.eintraege.push(...(S.eintraege || [])); for (const key of ['name', 'text', 'belohnung']) if (S[key]) a[key] = S[key]; }
  return out;
}
// Derselbe klang an vielen Orten (jeder Ort bekommt seine eigene Liste)
export const klangAn = (orte, klang) => Object.fromEntries(orte.map(o => [o, { klang }]));
export const zugangAn = (orte, zugang) => Object.fromEntries(orte.map(o => [o, { zugang }]));
// Ein großes Bild (Bus, Feuerwehrauto, Hochzeitsbogen) aus n × n Punkten: weltlauf.py schneidet es in Kacheln <bild>-<zeile><spalte>.
// Abstand = die Zeichenbreite eines Punkts: draußen 28 px mal 1,2, innen 28 px. So schließen die Kacheln aneinander an.
export const gross = (id, bild, n, [x, y], extra) => { const d = !extra?.karte || extra.karte === 'out' ? 1.03125 : 0.875; return Array.from({ length: n * n }, (_, i) => { const r = Math.floor(i / n), c = i % n; return { id: `${id}-${r}${c}`, passiv: true, bild: BILD(`${bild}-${r}${c}`), karte: 'out', at: [x + c * d, y + r * d], ...extra }; }); };
export const flaeche = id => (ORTE[id].rect[2] - ORTE[id].rect[0]) * (ORTE[id].rect[3] - ORTE[id].rect[1]);
// alle Innenkarten
export const INNEN = [...new Set(Object.values(ORTE).map(O => O.map))].filter(m => m !== 'out');
