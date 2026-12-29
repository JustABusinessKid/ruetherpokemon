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
import o_park from './park.gen.js';
import o_park_gaenge from './park-gaenge.gen.js';
import o_park_kassen from './park-kassen.gen.js';
import o_park_medizin_1 from './park-medizin-1.gen.js';
import o_park_info_ma from './park-info-ma.gen.js';
import o_park_premium_lounge from './park-premium-lounge.gen.js';
import o_park_mechanikerladen from './park-mechanikerladen.gen.js';
import o_park_schornstein_lounge from './park-schornstein-lounge.gen.js';
import o_park_dampfkessel from './park-dampfkessel.gen.js';
import o_park_kesselhaus from './park-kesselhaus.gen.js';
import o_park_kesselhaus_og1 from './park-kesselhaus-og1.gen.js';
import o_park_warte_mlc from './park-warte-mlc.gen.js';
import o_park_warte_dive from './park-warte-dive.gen.js';
import o_park_giesshalle from './park-giesshalle.gen.js';
import o_park_turbinenhalle from './park-turbinenhalle.gen.js';
import o_park_schornstein_lounge_og1 from './park-schornstein-lounge-og1.gen.js';
import o_park_warte_dive_og1 from './park-warte-dive-og1.gen.js';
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
  ...o_park,
  ...o_park_gaenge,
  ...o_park_kassen,
  ...o_park_medizin_1,
  ...o_park_info_ma,
  ...o_park_premium_lounge,
  ...o_park_mechanikerladen,
  ...o_park_schornstein_lounge,
  ...o_park_dampfkessel,
  ...o_park_kesselhaus,
  ...o_park_kesselhaus_og1,
  ...o_park_warte_mlc,
  ...o_park_warte_dive,
  ...o_park_giesshalle,
  ...o_park_turbinenhalle,
  ...o_park_schornstein_lounge_og1,
  ...o_park_warte_dive_og1,
};
