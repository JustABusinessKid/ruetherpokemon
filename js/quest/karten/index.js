// Zusatzkarten der Ibiza-Welt: Karten außerhalb von js/quest/ibiza.js (Ibiza-Stadt, Dach, Tunnel, Meer, einzelne Räume). Je Karte eine Datei
// js/quest/karten/<id>.gen.js (Missionsobjekt wie ein Eintrag in INTERIORS, dazu welt: { frei, massstab, name, hin, zurueck, tuer }) und hier genau
// eine Importzeile und eine Eintragszeile. Geschrieben von tools/ibiza/zusatz.py (docs/ibiza-welt.md „Zusatzkarten: so geht es“), nicht von Hand.

import k_stadt from './stadt.gen.js';
import k_stadt_club from './stadt-club.gen.js';
import k_stadt_kathedrale from './stadt-kathedrale.gen.js';
import k_stadt_laden from './stadt-laden.gen.js';
import k_stadt_lokal from './stadt-lokal.gen.js';
import k_stadt_museum from './stadt-museum.gen.js';
import k_stadt_yacht from './stadt-yacht.gen.js';
import k_dach from './dach.gen.js';
import k_hinterzimmer from './hinterzimmer.gen.js';
import k_meer from './meer.gen.js';
import k_tunnel from './tunnel.gen.js';
import k_park_pyramide from './park-pyramide.gen.js';
import k_park_pyramide_ug from './park-pyramide-ug.gen.js';
import k_park_inka_station from './park-inka-station.gen.js';
import k_park_familien_station from './park-familien-station.gen.js';
import k_park_schweber_station from './park-schweber-station.gen.js';
import k_park_dschungelcamp from './park-dschungelcamp.gen.js';
import k_park_expeditionscafe from './park-expeditionscafe.gen.js';
import k_park_info_ds from './park-info-ds.gen.js';
import k_park_medizin_2 from './park-medizin-2.gen.js';
export const KARTEN = {
  'stadt': k_stadt,
  'stadt-club': k_stadt_club,
  'stadt-kathedrale': k_stadt_kathedrale,
  'stadt-laden': k_stadt_laden,
  'stadt-lokal': k_stadt_lokal,
  'stadt-museum': k_stadt_museum,
  'stadt-yacht': k_stadt_yacht,
  'dach': k_dach,
  'hinterzimmer': k_hinterzimmer,
  'meer': k_meer,
  'tunnel': k_tunnel,
  'park-pyramide': k_park_pyramide,
  'park-pyramide-ug': k_park_pyramide_ug,
  'park-inka-station': k_park_inka_station,
  'park-familien-station': k_park_familien_station,
  'park-schweber-station': k_park_schweber_station,
  'park-dschungelcamp': k_park_dschungelcamp,
  'park-expeditionscafe': k_park_expeditionscafe,
  'park-info-ds': k_park_info_ds,
  'park-medizin-2': k_park_medizin_2,
};
