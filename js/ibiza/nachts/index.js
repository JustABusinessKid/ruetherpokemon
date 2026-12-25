// Ibiza-Welt, Paket „nachts“ (Punkt 10): von 00:30 bis 05:00 ist das Hotel begehbar. Übergabe: docs/ibiza/nachts.md.
import { fuege } from '../strand/hilfe.js';
import { N, gehoert } from './nacht.js';
import schicht from './schicht.js';
import wandler from './wandler.js';
import schmuggel from './schmuggel.js';
import party, { auswege } from './party.js';
import nurnachts from './nurnachts.js';
import geraedert from './geraedert.js';

const TEILE = [schicht, wandler, schmuggel, party, nurnachts, geraedert], p = fuege('nachts', ...TEILE);
const nur = p.sammlungen[N('nur')];
nur.eintraege.push(...schicht.eintraege.map(([id, name, text, hinweis]) => ({ id: N(`o-${id}`), name, text, hinweis })));
export default { ...p, daten: TEILE.flatMap(t => t.daten || []), auswege, gehoert: k => [...gehoert(k), ...schmuggel.gehoert(k)] };
