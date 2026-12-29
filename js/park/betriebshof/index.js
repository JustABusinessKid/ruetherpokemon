// Paket betriebshof: Verwaltung mit Drohnen auf dem Dach, Kantine, Zentralwerkstatt, Sanitätsstation mit Feuerwehr, Anlieferung, Energiezentrale mit Wäscherei, Landeplatz, Toiletten (docs/park/betriebshof.md)
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import schichten from '../bild/betriebshof.js';
import { clean } from './stand.js';
import * as haus from './haus.js';
import * as arbeit from './arbeit.js';
import * as hof from './hof.js';
import * as wc from './wc.js';

export default {
  id: 'betriebshof', schichten, clean, wachen: hof.wachen, karten: arbeit.karten, dinge: arbeit.dinge, sammlungen: wc.sammlungen,
  figuren: [...haus.figuren, ...arbeit.figuren, ...hof.figuren], punkte: [...haus.punkte(ORTE), ...arbeit.punkte, ...hof.punkte, ...wc.punkte],
  aktivitaeten: { ...haus.aktivitaeten, ...arbeit.aktivitaeten, ...hof.aktivitaeten, ...wc.aktivitaeten },
};
