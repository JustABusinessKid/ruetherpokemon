// Park-Welt, Paket „parkapp“: Essen, Tische und Zettel in der App. Den Bestand führt die Küche (js/park/kueche/vor.js, zettel.js); hier steht nur, was die Familie dazu schreibt.
import { bestelle as aufgeben, abholzeiten, speisen } from '../kueche/vor.js';
import { LOKALE, lokal, sag } from './daten.js';
import { schreibt } from './chat.js';

export const TISCHE = LOKALE.filter(l => l.tisch);
export function bestelle(k, id, korb, um) { const b = aufgeben(k, lokal(id), korb, um); if (b.ok) schreibt(k, 'bestellt', { was: b.was }); return b; }
// Hildegard hat etwas bestellt (Familienchat): dasselbe Fenster, dieselbe Figur, nur steht es nicht auf dem Zettel
export function spendiere(k, gast) { const l = lokal('kesselhaus'), t = abholzeiten(k, l)[0], p = speisen(k, l).find(q => !q.aus); sag(k, t && p ? aufgeben(k, l, { [p.id]: Math.max(1, k.alle.length) }, t, gast).text : 'Die Küche ist gerade ausverkauft. Hildegard ist empört.'); }
/** Kalt geworden oder stehen gelassen: Das merkt sich die Familie, einmal am Tag */
export function takt(k) { const e = k.s.einmal; if (e['kueche-kalt'] === k.l.tag && e['parkapp-kalt'] !== k.l.tag) { e['parkapp-kalt'] = k.l.tag; schreibt(k, 'kalt'); } }
