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
import o_park_pyramide from './park-pyramide.gen.js';
import o_park_pyramide_ug from './park-pyramide-ug.gen.js';
import o_park_inka_station from './park-inka-station.gen.js';
import o_park_familien_station from './park-familien-station.gen.js';
import o_park_schweber_station from './park-schweber-station.gen.js';
import o_park_dschungelcamp from './park-dschungelcamp.gen.js';
import o_park_expeditionscafe from './park-expeditionscafe.gen.js';
import o_park_info_ds from './park-info-ds.gen.js';
import o_park_medizin_2 from './park-medizin-2.gen.js';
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
  ...o_park_pyramide,
  ...o_park_pyramide_ug,
  ...o_park_inka_station,
  ...o_park_familien_station,
  ...o_park_schweber_station,
  ...o_park_dschungelcamp,
  ...o_park_expeditionscafe,
  ...o_park_info_ds,
  ...o_park_medizin_2,
};
