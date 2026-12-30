// Paket sicherheit: zwei Drohnen. Sie fliegen Streife über den Plätzen und schauen nach, wo etwas los ist. Mehr nicht: Sie melden, entscheiden tut die Zentrale. Bei Gewitter, Schnee,
// Frostnebel, ohne Strom auf dem Dach und nach dem Schluss stehen sie dort in ihrer Station, wer oben ist, kommt noch heim. Über einem Störfall meldet jede einmal, was sie sieht (sieht).
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { PLAETZE, schauplatz, haltAn, stationVon } from './szene.js';
import { imBetrieb } from '../oeffnung.js';

const [x0, y0, x1, y1] = ORTE['park.zentrale'].rect, DACH = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - 2 }, TEMPO = 11; // Felder je Sekunde
const D = [1, 2].map(nr => ({ nr, x: DACH.x + nr * 3 - 4, y: DACH.y, ziel: null, i: nr * 2 - 2, wo: 'Station', oben: false }));
const RUNDE = [...PLAETZE.map((p, i) => ({ ...p, name: ['Kesselplatz', 'Hansaplatz', 'Tempelplatz', 'Dorfplatz'][i] }))];
export const fliegt = (l, strom = true) => strom && imBetrieb()({ l }) && !l.wetter?.gewitter && !(l.wetter?.nebel > 0.4) && !(l.wetter?.faellt > 0.5);
/** Was von oben mit dem Wärmebild zu sehen ist, ein Satz für den Funk. null: noch nichts. Gesichter erkennt sie nicht, und auf Kranke schaut sie nicht. */
export function sieht(f) {
  switch (f.art) {
    case 'kind': return f.d.fund && f.schritt !== 'meldung' ? `Eine kleine Gestalt, allein, steht still. ${f.d.fund.name}.` : null;
    case 'bahn': return haltAn(f.d.bahn, f.d.stelleNr) === stationVon(f.d.bahn) ? null /* von oben sieht man nur ein Dach */ : f.d.evakuiert ? 'Die Ersten gehen die Treppe hinunter. Keiner drängelt.' : f.d.anBord ? 'Der Zug steht. Alle sitzen, alle Bügel sind zu.' : 'Der Zug steht. Er ist leer.';
    case 'medizin': return 'Der Weg für den Wagen ist frei. Mehr schaut sie sich dort nicht an.';
    case 'gasse': return ['lenken', 'abfluss', 'aufheben'].includes(f.schritt) ? 'Es wird lichter. Der Umweg füllt sich.' : 'Vorn steht es, hinten kommen Leute nach. Der Umweg ist leer.';
    case 'raeumung': return f.d.geraeumt ? 'Alle gehen nach draußen. Keiner geht zurück.' : f.d.echt ? 'Rauch, und das Dach ist an einer Stelle heiß.' : 'Rauch, aber nirgends etwas Heißes.';
    default: return null;
  }
}
const gemeldet = new Set();
/** dt in echten ms, faelle: die laufenden Störfälle (lage.js), strom: auf dem Dach der Verwaltung. Der erste unter freiem Himmel bekommt Drohne 1, der zweite Drohne 2. → was sie jetzt melden: [Satz, …] */
export function takt(dt, l, faelle, t, strom = true) {
  const neu = []; for (const id of gemeldet) if (!faelle.some(f => f.id === id)) gemeldet.delete(id);
  const draussen = faelle.filter(f => f.ort.karte === 'park');
  for (const d of D) {
    const f = draussen[d.nr - 1], heim = !fliegt(l, strom) || faelle.some(q => q.art === 'gewitter') /* zwanzig Kilometer reichen */, p = RUNDE[d.i % 4], o = f && (f.art === 'medizin' ? f.ort : schauplatz(f)); // beim Notfall bleibt sie, wo es geschah: Über dem Landeplatz hat sie nichts verloren
    const z = heim ? { x: DACH.x + d.nr * 3 - 4, y: DACH.y } : f ? { x: o.x + Math.cos(t / 2600) * 4, y: o.y - 4 + Math.sin(t / 2600) * 2.5 } : { x: p.x + d.nr * 2, y: p.y - 3 };
    const w = Math.hypot(z.x - d.x, z.y - d.y), s = Math.min(w, Math.min(TEMPO, 1.2 + w * 0.9) * Math.min(dt, 2000) / 1000); if (w > 1e-3) { d.x += (z.x - d.x) / w * s; d.y += (z.y - d.y) / w * s; }
    d.oben = !heim || w > 0.5; d.da = w < 5; d.fall = f && !heim ? f.id : null; d.wo = heim ? (d.oben ? 'auf dem Heimweg' : 'Station') : f ? f.ort.name : p.name;
    const satz = d.fall && d.da && !gemeldet.has(f.id) && sieht(f); if (satz) { gemeldet.add(f.id); neu.push(`Drohne ${d.nr}, ${f.name}${f.art === 'kind' ? '' /* wo es steht, sagt der Satz */ : `, ${f.ort.name}`}: ${satz}`); }
    if (!heim && !f && w < 1) { d.pause = (d.pause ?? 0) + dt; if (d.pause > 9000) { d.pause = 0; d.i++; } }
  }
  return neu;
}
export const drohnen = { stand: D, sicht: c => (c.karte !== 'park' ? [] : D.filter(d => d.oben && d.x > c.view.x0 - 2 && d.x < c.view.x1 + 2 && d.y > c.view.y0 - 3 && d.y < c.view.y1 + 2)) };
