// Orte der Zusatzkarten (js/quest/karten/index.js): je Karte eine Datei js/ibiza/orte/<id>.gen.js (Orte wie in orte.gen.js, map = Kennung der Karte) und
// hier genau eine Importzeile und eine Eintragszeile. js/ibiza/orte.gen.js nimmt sie in ORTE auf. Geschrieben von tools/ibiza/zusatz.py, nicht von Hand.

import o_stadt from './stadt.gen.js';
import o_stadt_club from './stadt-club.gen.js';
import o_stadt_kathedrale from './stadt-kathedrale.gen.js';
import o_stadt_laden from './stadt-laden.gen.js';
import o_stadt_lokal from './stadt-lokal.gen.js';
import o_stadt_museum from './stadt-museum.gen.js';
import o_stadt_yacht from './stadt-yacht.gen.js';
import o_dach from './dach.gen.js';
import o_hinterzimmer from './hinterzimmer.gen.js';
import o_meer from './meer.gen.js';
import o_tunnel from './tunnel.gen.js';
import o_park_info_ha from './park-info-ha.gen.js';
import o_park_info_ha_og1 from './park-info-ha-og1.gen.js';
import o_park_eiskiosk from './park-eiskiosk.gen.js';
import o_park_rafting_station from './park-rafting-station.gen.js';
import o_park_kontorhaus from './park-kontorhaus.gen.js';
import o_park_schiffskammer from './park-schiffskammer.gen.js';
import o_park_hafenkneipe from './park-hafenkneipe.gen.js';
import o_park_markthalle from './park-markthalle.gen.js';
import o_park_kapitaenskajuete from './park-kapitaenskajuete.gen.js';
import o_park_kapitaenskajuete_og1 from './park-kapitaenskajuete-og1.gen.js';
import o_park_leuchtturm from './park-leuchtturm.gen.js';
import o_park_leuchtturm_gondel from './park-leuchtturm-gondel.gen.js';
import o_park_leuchtturm_og1 from './park-leuchtturm-og1.gen.js';
import o_park_schmugglergrotte from './park-schmugglergrotte.gen.js';
export const ZUSATZ_ORTE = {
  ...o_stadt,
  ...o_stadt_club,
  ...o_stadt_kathedrale,
  ...o_stadt_laden,
  ...o_stadt_lokal,
  ...o_stadt_museum,
  ...o_stadt_yacht,
  ...o_dach,
  ...o_hinterzimmer,
  ...o_meer,
  ...o_tunnel,
  ...o_park_info_ha,
  ...o_park_info_ha_og1,
  ...o_park_eiskiosk,
  ...o_park_rafting_station,
  ...o_park_kontorhaus,
  ...o_park_schiffskammer,
  ...o_park_hafenkneipe,
  ...o_park_markthalle,
  ...o_park_kapitaenskajuete,
  ...o_park_kapitaenskajuete_og1,
  ...o_park_leuchtturm,
  ...o_park_leuchtturm_gondel,
  ...o_park_leuchtturm_og1,
  ...o_park_schmugglergrotte,
};
