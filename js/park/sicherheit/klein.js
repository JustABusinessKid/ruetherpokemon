// Paket sicherheit: die kleinen Meldungen der Kameras (js/park/sim/sicherheit kleinFaellig), wie sie auf der Karte aussehen. Ein Rucksack ohne Besitzer steht wirklich da, bis eine
// Präventionskraft ihn mitnimmt; ein „Sturz“ ist ein Kind, das sich die Schuhe bindet. Entschieden hat jedes Mal ein Mensch am Kameraplatz.
import { PARK } from '../daten.gen.js';
import { FELD } from './lage.js';

const ALLEIN = 2, MIT = 7, SCHUHE = 5; // Parkminuten: bis jemand da ist · bis er den Rucksack nimmt · so lange dauert eine Schleife
const mitte = name => { const l = PARK.wege.find(w => w.name === name)?.linie; if (!l) return null; const [x, y] = l[l.length >> 1]; return { karte: 'park', x: x / FELD, y: y / FELD }; };
/** L: Lage des Moduls sicherheit, um: Parkminute → { leute, dinge } für die Bühne (buehne.js) */
export function klein(L, um) {
  const leute = [], dinge = [], letzte = art => L?.technik?.meldungen?.findLast(m => m.art === art), T = L?.teams?.find(t => t.id.startsWith('pr-') && t.aufgabe === 'Nachsehen'), g = T && letzte('gegenstand'), s = letzte('sturz'), t = g ? um - g.zeit : -1;
  if (t >= 0 && t < 12) { const o = { karte: 'park', x: T.ort.x / FELD, y: T.ort.y / FELD }, key = `koffer${g.zeit}`;
    if (t < MIT) dinge.push({ form: 'rucksack', key, ...o });
    leute.push({ rolle: 'neugier', key: `${key}:gast`, fall: key, ...o, x: o.x + 1.9, y: o.y + 0.5, tut: 'hält Abstand und zeigt hin', satz: t < MIT ? 'Der steht da seit zehn Minuten. Ich fasse nichts an. Ich fasse nie etwas an.' : 'War nur ein Rucksack. Ich habe ihn trotzdem zuerst gesehen.' });
    if (t >= ALLEIN) leute.push({ rolle: 'zivil', key: `${key}:pr`, fall: key, ...o, x: o.x - 1.1, y: o.y + 0.2, tut: t < MIT ? 'sieht einen Rucksack an' : 'bringt ihn ins Fundbüro', ...(t >= MIT && { als: { hand: 'tasche' } }), satz: t < MIT ? 'Herrenlos. Die Kamera hat ihn gemeldet, ein Mensch hat hingesehen, jetzt sehe ich hin. Bitte einen Schritt zurück.' : 'Ein halbes Brötchen, ein Fahrplan, eine Socke. Der kommt ins Fundbüro. Die Socke auch.' }); }
  if (s?.urteil === 'verworfen' && um - s.zeit >= 0 && um - s.zeit < SCHUHE) { const o = mitte(s.ort); if (o) leute.push({ rolle: 'kindzwei', key: `schuh${s.zeit}`, fall: `schuh${s.zeit}`, ...o, haltung: 'sitzt', tut: 'bindet sich die Schuhe', satz: 'Ich bin nicht hingefallen. Ich mache eine Schleife. Mit Hasenohren. Da oben guckt eine Kamera.' }); }
  return { leute, dinge };
}
const WAS = { gegenstand: ['Verlassener Gegenstand', 'Ein Rucksack. Einer in Zivil holt ihn ab.'], sturz: ['Sturz', { verworfen: 'Ein Kind bindet sich die Schuhe. Verworfen.', bestätigt: 'Die Sanitäter sind unterwegs.' }], gedraenge: ['Gedränge', 'Bestätigt. Wir lenken um.'] };
/** Die letzte Meldung als Satz für den Kameraplatz, oder '' */
export const letzteMeldung = L => { const m = L?.technik?.meldungen?.at(-1), w = m && WAS[m.art]; return w ? `Letzte Meldung: ${w[0]}, ${m.ort}. ${typeof w[1] === 'string' ? w[1] : w[1][m.urteil] ?? ''} ` : ''; };
