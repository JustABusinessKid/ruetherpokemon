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
import o_park_u_maschinenkammer from './park-u-maschinenkammer.gen.js';
import o_park_u_dschungelversteck from './park-u-dschungelversteck.gen.js';
import o_park_u_unterwasserkapsel from './park-u-unterwasserkapsel.gen.js';
import o_park_u_wasserfall from './park-u-wasserfall.gen.js';
import o_park_u_herz_der_pyramide from './park-u-herz-der-pyramide.gen.js';
import o_park_u_untergrundgrotte from './park-u-untergrundgrotte.gen.js';
import o_park_u_kanalgrotte from './park-u-kanalgrotte.gen.js';
import o_park_u_wurzelhoehle from './park-u-wurzelhoehle.gen.js';
import o_park_u_wasserfallgrotte from './park-u-wasserfallgrotte.gen.js';
import o_park_u_grabkammer from './park-u-grabkammer.gen.js';
import o_park_u_eishoehle from './park-u-eishoehle.gen.js';
import o_park_u_reserve_1 from './park-u-reserve-1.gen.js';
import o_park_u_reserve_2 from './park-u-reserve-2.gen.js';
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
  ...o_park_u_maschinenkammer,
  ...o_park_u_dschungelversteck,
  ...o_park_u_unterwasserkapsel,
  ...o_park_u_wasserfall,
  ...o_park_u_herz_der_pyramide,
  ...o_park_u_untergrundgrotte,
  ...o_park_u_kanalgrotte,
  ...o_park_u_wurzelhoehle,
  ...o_park_u_wasserfallgrotte,
  ...o_park_u_grabkammer,
  ...o_park_u_eishoehle,
  ...o_park_u_reserve_1,
  ...o_park_u_reserve_2,
};
