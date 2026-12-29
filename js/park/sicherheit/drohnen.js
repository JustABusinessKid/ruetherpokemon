// Paket sicherheit: zwei Drohnen. Sie fliegen Streife über den Plätzen und schauen nach, wo etwas los ist. Mehr nicht: Sie melden, entscheiden tut die Zentrale. Bei Gewitter, Schnee,
// Frostnebel und nach 20 Uhr stehen sie auf dem Dach der Verwaltung. Ohne Netz (kein Strom) fliegen sie auch nicht los, wer oben ist, kommt noch heim.
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { PLAETZE } from './szene.js';

const [x0, y0, x1, y1] = ORTE['park.zentrale'].rect, DACH = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - 2 }, TEMPO = 11; // Felder je Sekunde
const D = [1, 2].map(nr => ({ nr, x: DACH.x + nr * 3 - 4, y: DACH.y, ziel: null, i: nr * 2 - 2, wo: 'Station', oben: false }));
const RUNDE = [...PLAETZE.map((p, i) => ({ ...p, name: ['Kesselplatz', 'Hansaplatz', 'Tempelplatz', 'Dorfplatz'][i] }))];
export const fliegt = l => l.min >= 540 && l.min < 1200 && !l.wetter?.gewitter && !(l.wetter?.nebel > 0.4) && !(l.wetter?.faellt > 0.5);
/** dt in echten ms, faelle: die laufenden Störfälle (lage.js). Der erste unter freiem Himmel bekommt Drohne 1, der zweite Drohne 2. */
export function takt(dt, l, faelle, t) {
  const draussen = faelle.filter(f => f.ort.karte === 'park');
  for (const d of D) {
    const f = draussen[d.nr - 1], heim = !fliegt(l), p = RUNDE[d.i % 4];
    const z = heim ? { x: DACH.x + d.nr * 3 - 4, y: DACH.y } : f ? { x: f.ort.x + Math.cos(t / 2600) * 4, y: f.ort.y - 4 + Math.sin(t / 2600) * 2.5 } : { x: p.x + d.nr * 2, y: p.y - 3 };
    const w = Math.hypot(z.x - d.x, z.y - d.y), s = Math.min(w, Math.min(TEMPO, 1.2 + w * 0.9) * Math.min(dt, 2000) / 1000); if (w > 1e-3) { d.x += (z.x - d.x) / w * s; d.y += (z.y - d.y) / w * s; }
    d.oben = !heim || w > 0.5; d.da = w < 5; d.fall = f && !heim ? f.id : null; d.wo = heim ? (d.oben ? 'auf dem Heimweg' : 'Station') : f ? f.ort.name : p.name;
    if (!heim && !f && w < 1) { d.pause = (d.pause ?? 0) + dt; if (d.pause > 9000) { d.pause = 0; d.i++; } }
  }
}
export const drohnen = { stand: D, sicht: c => (c.karte !== 'park' ? [] : D.filter(d => d.oben && d.x > c.view.x0 - 2 && d.x < c.view.x1 + 2 && d.y > c.view.y0 - 3 && d.y < c.view.y1 + 2)) };
