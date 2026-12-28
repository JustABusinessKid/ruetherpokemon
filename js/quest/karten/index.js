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
import k_park_hafenhotel from './park-hafenhotel.gen.js';
import k_park_hafenhotel_og1 from './park-hafenhotel-og1.gen.js';
import k_park_hafenhotel_og2 from './park-hafenhotel-og2.gen.js';
import k_park_hafenhotel_og3 from './park-hafenhotel-og3.gen.js';
import k_park_hafenhotel_og4 from './park-hafenhotel-og4.gen.js';
import k_park_hafenhotel_og5 from './park-hafenhotel-og5.gen.js';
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
  'park-hafenhotel': k_park_hafenhotel,
  'park-hafenhotel-og1': k_park_hafenhotel_og1,
  'park-hafenhotel-og2': k_park_hafenhotel_og2,
  'park-hafenhotel-og3': k_park_hafenhotel_og3,
  'park-hafenhotel-og4': k_park_hafenhotel_og4,
  'park-hafenhotel-og5': k_park_hafenhotel_og5,
};
