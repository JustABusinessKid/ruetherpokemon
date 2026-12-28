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
import k_park_info_ha from './park-info-ha.gen.js';
import k_park_info_ha_og1 from './park-info-ha-og1.gen.js';
import k_park_eiskiosk from './park-eiskiosk.gen.js';
import k_park_rafting_station from './park-rafting-station.gen.js';
import k_park_kontorhaus from './park-kontorhaus.gen.js';
import k_park_schiffskammer from './park-schiffskammer.gen.js';
import k_park_hafenkneipe from './park-hafenkneipe.gen.js';
import k_park_markthalle from './park-markthalle.gen.js';
import k_park_kapitaenskajuete from './park-kapitaenskajuete.gen.js';
import k_park_kapitaenskajuete_og1 from './park-kapitaenskajuete-og1.gen.js';
import k_park_leuchtturm from './park-leuchtturm.gen.js';
import k_park_leuchtturm_gondel from './park-leuchtturm-gondel.gen.js';
import k_park_leuchtturm_og1 from './park-leuchtturm-og1.gen.js';
import k_park_schmugglergrotte from './park-schmugglergrotte.gen.js';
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
  'park-info-ha': k_park_info_ha,
  'park-info-ha-og1': k_park_info_ha_og1,
  'park-eiskiosk': k_park_eiskiosk,
  'park-rafting-station': k_park_rafting_station,
  'park-kontorhaus': k_park_kontorhaus,
  'park-schiffskammer': k_park_schiffskammer,
  'park-hafenkneipe': k_park_hafenkneipe,
  'park-markthalle': k_park_markthalle,
  'park-kapitaenskajuete': k_park_kapitaenskajuete,
  'park-kapitaenskajuete-og1': k_park_kapitaenskajuete_og1,
  'park-leuchtturm': k_park_leuchtturm,
  'park-leuchtturm-gondel': k_park_leuchtturm_gondel,
  'park-leuchtturm-og1': k_park_leuchtturm_og1,
  'park-schmugglergrotte': k_park_schmugglergrotte,
};
