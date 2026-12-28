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
import o_park_arktisches_cafe from './park-arktisches-cafe.gen.js';
import o_park_arktisstation from './park-arktisstation.gen.js';
import o_park_polarimbiss from './park-polarimbiss.gen.js';
import o_park_info_po from './park-info-po.gen.js';
import o_park_forschungsstation from './park-forschungsstation.gen.js';
import o_park_forschungsstation_og1 from './park-forschungsstation-og1.gen.js';
import o_park_forschungsstation_og2 from './park-forschungsstation-og2.gen.js';
import o_park_polarhalle from './park-polarhalle.gen.js';
import o_park_forschungsstation_ug from './park-forschungsstation-ug.gen.js';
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
  ...o_park_arktisches_cafe,
  ...o_park_arktisstation,
  ...o_park_polarimbiss,
  ...o_park_info_po,
  ...o_park_forschungsstation,
  ...o_park_forschungsstation_og1,
  ...o_park_forschungsstation_og2,
  ...o_park_polarhalle,
  ...o_park_forschungsstation_ug,
};
