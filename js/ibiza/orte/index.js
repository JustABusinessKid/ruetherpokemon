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
import o_park_zentrale from './park-zentrale.gen.js';
import o_park_zentrale_og1 from './park-zentrale-og1.gen.js';
import o_park_zentrale_og2 from './park-zentrale-og2.gen.js';
import o_park_kantine from './park-kantine.gen.js';
import o_park_werkstatt from './park-werkstatt.gen.js';
import o_park_sanitaet from './park-sanitaet.gen.js';
import o_park_lager from './park-lager.gen.js';
import o_park_energie from './park-energie.gen.js';
import o_park_wc from './park-wc.gen.js';
import o_park_lounge from './park-lounge.gen.js';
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
  ...o_park_zentrale,
  ...o_park_zentrale_og1,
  ...o_park_zentrale_og2,
  ...o_park_kantine,
  ...o_park_werkstatt,
  ...o_park_sanitaet,
  ...o_park_lager,
  ...o_park_energie,
  ...o_park_wc,
  ...o_park_lounge,
};
